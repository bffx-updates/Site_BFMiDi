"""Fotos do site no estúdio cinza (Blender).

  python scripts/fotos/cinza/fotos.py [filtro ...] [--prova]

Sem filtro faz todas; com filtro, só as que têm aquele pedaço no nome ("nano",
"capa"). --prova: 640 px, rápida, e não troca nada no site. Uma foto final leva
de 20 s a 2 min com a placa de vídeo. Precisa do Blender, do Node, do Chrome e do
Pillow, e dos modelos 3D em marketing/KIT_VIDEO/01_CONTROLADORA_3D/.

Uma cena é uma linha do cenas.json: quem aparece (`itens`), a claridade do papel,
as luzes e a câmera (`el` 90 = de cima). O nome da cena é o nome do arquivo em
assets/fotos/. As de "-topo" usam a mesma câmera para todos: é isso que as põe na
mesma escala. Modelo novo: os cinco nomes (-capa, -cel, -topo, -perto e
-traseira), o
arquivo dele em BLEND e um lugar na `linha`."""
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).resolve().parent
SITE = AQUI.parents[2]
RAIZ = next(p for p in SITE.parents if (p / 'marketing/KIT_VIDEO').exists())
KIT = RAIZ / 'marketing/KIT_VIDEO/01_CONTROLADORA_3D'
OBRA = Path(tempfile.gettempdir()) / 'bfmidi_fotos_cinza'
BLEND = {'8sw': 'BFMiDi-8SW-S3', '6sw': 'BFMiDi-6SW-S3', 'nano': 'BFMiDi-NANO-S3', 'micro': 'BFMiDi-MICRO-S3', '4sw': 'BFMiDi-4SW-START-S3', 'loop': 'BFX-MINI-LOOP'}
MENOR = {'-topo': 480, '-perto': 800, '-loops': 800, '-traseira': 800, '-preset': 800, '-live': 800}   # também sai em -sm, com esta largura


def blender():
    achados = sorted(Path('C:/Program Files/Blender Foundation').glob('Blender */blender.exe')) + [Path('/Applications/Blender.app/Contents/MacOS/Blender')]
    achados = [str(a) for a in achados if a.exists()] or [shutil.which('blender')]
    if not achados[-1]: sys.exit('Não achei o Blender.')
    return achados[-1]


def roda(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding='utf8', errors='replace')
    for l in r.stdout.splitlines():
        if l.startswith(('CENA', 'PRONTO')): print(l, flush=True)
    if r.returncode or 'Traceback' in r.stdout + r.stderr: sys.exit((r.stdout + r.stderr)[-3000:])


prova = '--prova' in sys.argv
filtro = [a for a in sys.argv[1:] if not a.startswith('-')]
C = json.loads((AQUI / 'cenas.json').read_text(encoding='utf8'))
nomes = [n for n in C if n != 'padrao' and (not filtro or any(f in n for f in filtro))]
if not nomes: sys.exit('Nenhuma foto com esse nome.')
(OBRA / 'prep').mkdir(parents=True, exist_ok=True)
B = blender()
if not (OBRA / 'tela4.png').exists(): roda('node', AQUI / 'lcd.mjs', RAIZ, OBRA)
for m in {i['m'] for n in nomes for i in C[n]['itens']}:
    de, para = KIT / 'blender' / (BLEND[m] + '.blend'), OBRA / 'prep' / (m + '.blend')
    if not para.exists() or para.stat().st_mtime < de.stat().st_mtime:
        roda(B, '-b', de, '--python-exit-code', '1', '--python', AQUI / 'prep.py', '--', m, KIT, para)
modo = 'prova' if prova else 'final'
for n in nomes:
    roda(B, '-b', '--factory-startup', '--python-exit-code', '1', '--python', AQUI / 'cena.py', '--', OBRA, KIT, modo, n)
if prova: sys.exit(print('Provas em', OBRA / 'prova'))
for n in nomes:
    foto = Image.open(OBRA / 'final' / (n + '.png')).convert('RGB')
    if n.endswith('-traseira') and n != 'loop-traseira': foto = Image.blend(foto.convert('L').convert('RGB'), foto, .4)   # o cobre dos conectores, mais discreto
    foto.save(SITE / 'assets/fotos' / (n + '.webp'), quality=84, method=6)
    for fim, w in MENOR.items():
        if n.endswith(fim): foto.resize((w, round(foto.height * w / foto.width)), Image.LANCZOS).save(SITE / 'assets/fotos' / (n + '-sm.webp'), quality=84, method=6)
    if n == '8sw-capa': foto.crop((480, 95, 1920, 851)).resize((1200, 630), Image.LANCZOS).save(SITE / 'assets/og-bfmidi.jpg', quality=88)
print(len(nomes), 'fotos em assets/fotos/.')
