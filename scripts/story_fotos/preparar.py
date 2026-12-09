"""F2 do PLANO_LANDING_FOTOS_BLENDER.md: o pacote web das fotos do estúdio 2.

Lê as fotos do kit de vídeo (marketing/KIT_VIDEO/01_CONTROLADORA_3D/estudio2/) e grava,
para cada ângulo da Visão geral e em duas larguras, o que o palco_foto.mjs precisa com
as opções { ext: '.webp', luzDiferenca: true, semPisada, pisadaRecortes: true }:

- foto: WebP q82, Lanczos, com o fundo transparente;
- mapas: WebP sem perda e vizinho mais próximo (os códigos de cada peça chegam exatos);
- luzes (-led, -baixo-led, -lcdluz): NÃO a foto acesa inteira, só o quanto a luz SOMA à
  foto, em luz linear, num canal (luminância), guardado como valor^(1/2,2): '-led-dif.webp'.
  A luz dos LEDs e a do LCD são brancas no estúdio, e o sombreador tinge;
- os JSON do ângulo, copiados como estão.

A foto pisada (só nos ângulos com pisada) vai em RECORTES: '-baixo-recortes.webp' + '.json'
(ver recortes()); o palco_foto a remonta com { pisadaRecortes: true }.

Uso: python preparar.py [angulo ...]   (padrão: todos de ANGULOS)
Saída: Site/assets/story8sw/<largura>/ + pacote.json (peso de cada arquivo)."""
import json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

AQUI = Path(__file__).resolve().parent
SITE = AQUI.parent.parent
# ESTUDIO=pasta no ambiente: outro estúdio (a NANO+ usa estudio2_nano/, e a saída vai em
# assets/storynano/ com SAIDA=...).
ESTUDIO = Path(__import__('os').environ['ESTUDIO']) if 'ESTUDIO' in __import__('os').environ else SITE.parent / 'marketing/KIT_VIDEO/01_CONTROLADORA_3D/estudio2'
# SAIDA=pasta no ambiente: gera fora do site (no Mac, o OneDrive às vezes zera um arquivo
# regravado no lugar; gere fora e copie com scripts/story_fotos/copiar_pacote.sh).
SAIDA = Path(__import__('os').environ['SAIDA']) if 'SAIDA' in __import__('os').environ else SITE / 'assets/story8sw'
LARGURAS = (1800, 1000)
# ângulo -> tem pisada (só o 'geral' mostra teclas descendo: presets e o BOOST)
ANGULOS = {'heroi': False, 'geral': True, 'saidas': False, 'tela': False, 'traseira': False}
QUALIDADE = 82
QUALIDADE_LUZ = 82
SUAVIZAR = float(__import__("os").environ.get("SUAVIZAR", "0.5"))  # desfoque (px) na luz somada: tira o ruído do render, que pesa e vira grão
PISO = 0.002
LADO = 32             # recortes da foto pisada: ladrilhos de 32 px, alinhados aos blocos do WebP
MUDA = 3              # um ladrilho entra se algum pixel muda mais que isso (0..255) da solta para a pisada          # luz somada abaixo disso (linear) vira 0: é ruído do render
LUM = np.array([0.2126, 0.7152, 0.0722], np.float32)


def abrir(nome, largura, mapa=False):
    im = Image.open(ESTUDIO / f'{nome}.png')
    h = round(im.height * largura / im.width)
    return im.resize((largura, h), Image.NEAREST if mapa else Image.LANCZOS)


def linear(im):
    a = np.asarray(im.convert('RGBA'), np.float32) / 255
    return a[..., :3] ** 2.2, a[..., 3]


def diferenca(luz, base):
    """Quanto 'luz' soma à 'base', em luz linear, num canal (já em 8 bits, gama 1/2,2)."""
    l, al = linear(luz)
    b, _ = linear(base)
    d = np.clip(l - b, 0, None) @ LUM
    d[(d < PISO) | (al < 0.004)] = 0
    im = Image.fromarray(np.round(np.clip(d, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8), 'L')
    return im.filter(ImageFilter.GaussianBlur(SUAVIZAR)) if SUAVIZAR > 0 else im


def recortes(base, baixo):
    """A foto pisada só muda em volta das teclas (~2% dos pixels). Guarda só os ladrilhos que
    mudam (com um de folga em volta), empilhados numa imagem, e a lista de onde vai cada um:
    o palco_foto monta a pisada no navegador, por cima da foto solta."""
    A = np.asarray(base.convert('RGBA'), np.int16)
    B = np.asarray(baixo.convert('RGBA'), np.int16)
    h, w = A.shape[:2]
    nx, ny = -(-w // LADO), -(-h // LADO)
    muda = np.zeros((ny, nx), bool)
    d = np.abs(A - B).max(-1) > MUDA
    for j in range(ny):
        for i in range(nx):
            muda[j, i] = d[j * LADO:(j + 1) * LADO, i * LADO:(i + 1) * LADO].any()
    folga = muda.copy()
    folga[1:] |= muda[:-1]; folga[:-1] |= muda[1:]
    folga[:, 1:] |= folga[:, :-1].copy(); folga[:, :-1] |= folga[:, 1:].copy()
    lista = [(i * LADO, j * LADO) for j in range(ny) for i in range(nx) if folga[j, i]]
    cols = 32
    atlas = Image.new('RGBA', (cols * LADO, -(-len(lista) // cols) * LADO), (0, 0, 0, 0))
    pos = []
    for k, (x, y) in enumerate(lista):
        ax, ay = (k % cols) * LADO, (k // cols) * LADO
        atlas.paste(baixo.crop((x, y, x + LADO, y + LADO)), (ax, ay))
        pos.append([ax, ay, x, y])
    return atlas, {'lado': LADO, 'w': w, 'h': h, 'ladrilhos': pos}


def salvar(im, dest, sem_perda=False, q=QUALIDADE):
    if sem_perda:
        im.save(dest, 'WEBP', lossless=True, method=6)
    else:
        im.save(dest, 'WEBP', quality=q, method=6)
    return dest.stat().st_size


def preparar(angulo, pisada, largura, pacote):
    out = SAIDA / str(largura)
    out.mkdir(parents=True, exist_ok=True)
    pesos = {}
    info = json.loads((ESTUDIO / f'{angulo}-info.json').read_text())
    foto = abrir(angulo, largura)
    pesos[''] = salvar(foto, out / f'{angulo}.webp')
    pesos['-mapa'] = salvar(abrir(f'{angulo}-mapa', largura, True), out / f'{angulo}-mapa.webp', True)
    pesos['-led-dif'] = salvar(diferenca(abrir(f'{angulo}-led', largura), foto), out / f'{angulo}-led-dif.webp', q=QUALIDADE_LUZ)
    if info.get('lcdluz'):
        pesos['-lcdluz-dif'] = salvar(diferenca(abrir(f'{angulo}-lcdluz', largura), foto), out / f'{angulo}-lcdluz-dif.webp', q=QUALIDADE_LUZ)
    if pisada:
        baixo = abrir(f'{angulo}-baixo', largura)
        atlas, rec = recortes(foto, baixo)
        pesos['-baixo-recortes'] = salvar(atlas, out / f'{angulo}-baixo-recortes.webp')
        (out / f'{angulo}-baixo-recortes.json').write_text(json.dumps(rec, separators=(',', ':')))
        pesos['-baixo-recortes.json'] = (out / f'{angulo}-baixo-recortes.json').stat().st_size
        (out / f'{angulo}-baixo.webp').unlink(missing_ok=True)
        pesos['-baixo-mapa'] = salvar(abrir(f'{angulo}-baixo-mapa', largura, True), out / f'{angulo}-baixo-mapa.webp', True)
        pesos['-baixo-led-dif'] = salvar(diferenca(abrir(f'{angulo}-baixo-led', largura), baixo), out / f'{angulo}-baixo-led-dif.webp', q=QUALIDADE_LUZ)
    for suf in ['.json', '-lcd.json', '-aneis.json', '-info.json']:
        shutil.copy(ESTUDIO / f'{angulo}{suf}', out / f'{angulo}{suf}')
        pesos[suf] = (out / f'{angulo}{suf}').stat().st_size
    total = sum(pesos.values())
    pacote.setdefault(str(largura), {})[angulo] = {'pisada': pisada, 'total': total, 'arquivos': pesos}
    print(f'{angulo:9} {largura}px  {total / 1024:7.0f} KB   ' +
          '  '.join(f'{k or "foto"}={v / 1024:.0f}' for k, v in pesos.items() if not k.endswith('.json')))


def main():
    pedidos = sys.argv[1:] or list(ANGULOS)
    arq = SAIDA / 'pacote.json'
    pacote = json.loads(arq.read_text()) if arq.exists() else {}
    for largura in LARGURAS:
        for a in pedidos:
            preparar(a, ANGULOS.get(a, False), largura, pacote)
    pacote['semPisada'] = [a for a, p in ANGULOS.items() if not p]
    SAIDA.mkdir(parents=True, exist_ok=True)
    arq.write_text(json.dumps(pacote, indent=1, ensure_ascii=False))
    for largura in LARGURAS:
        tot = sum(v['total'] for k, v in pacote.get(str(largura), {}).items())
        print(f'TOTAL {largura}px: {tot / 1024:.0f} KB')


if __name__ == '__main__':
    main()
