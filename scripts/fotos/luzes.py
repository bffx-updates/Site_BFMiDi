"""AS LUZES DAS FOTOS DO SITE (23/12/2026). Fotografa a controladora iluminada por
uma luz de cada vez (lateral esquerda, lateral direita, rebatedor na frente e
contraluz), na mesma câmera das fotos que o site usa. Quem soma as quatro na
foto, na medida do site, é o estudio.mjs (a tabela CLARO).

    blender -b <kit>/blender/<modelo>.blend --python scripts/fotos/luzes.py -- \
        --kit <kit> --saida <pasta> [--conferir] "heroi,30,33,.375,0,.002,.03" ...

<kit> = marketing/KIT_VIDEO/01_CONTROLADORA_3D. A <pasta> precisa ter o <ângulo>.json
da foto (os centros dos anéis): câmera diferente da foto = ângulo pulado, com aviso.
Saem <ângulo>-luzes.png e <ângulo>-contra.png (o que já existe é pulado). Reusa o fotografar2.py e o
passes_palco.py do kit, sem o chão e o reflexo, que só os vídeos usam.
Na 4SW Start os anéis ficam em linha reta, e uma câmera errada passa nessa conferência:
olhe se os conectores não saem dobrados (traseira = 180,28,.46754,0,-.00752,.022).
No Mini Loop (fotografar_pedal.py) as vistas são "nome,az,el,dist,alvo_z,alvo_x,alvo_y".
"""
import sys
import time
from pathlib import Path

args = sys.argv[sys.argv.index("--") + 1:]
def tira(nome):
    i = args.index(nome); v = args[i + 1]; del args[i:i + 2]; return v
KIT, SAIDA = Path(tira("--kit")).resolve(), tira("--saida")
CONFERIR = "--conferir" in args
VISTAS = [a for a in args if not a.startswith("--")]
sys.path.insert(0, str(KIT / "scripts"))
import bpy
import numpy as np
import passes_palco as pp

def so_luzes(self, nome, w, h, az):
    if CONFERIR or (self.out / (nome + "-contra.png")).exists(): return
    self.fator, self.amostras = .5, 20      # luz é degradê: o detalhe vem da foto
    t0, (fw, fh), canal = time.time(), (round(w * self.fator), round(h * self.fator)), {}
    self.w, self.h = w, h
    self._por_luzes(az)
    rng = np.random.default_rng(7)
    oito = lambda x: np.clip(x * 255 + rng.random(x.shape), 0, 255).astype(np.uint8)
    for n in ("esquerda", "direita", "rebate", "contra"):
        self._cena(n)
        a = self._render(fw, fh, self.amostras)
        cob = np.clip(a[:, :, 3], 0, 1)
        lum = a[:, :, :3] @ np.array([.2126, .7152, .0722], np.float32)
        canal[n] = np.where(cob > .02, pp.codificar(lum / np.maximum(cob, .02)), 0)
    pp.gravar_png(self.out / (nome + "-luzes.png"), oito(np.dstack([canal["esquerda"], canal["direita"], canal["rebate"]])))
    pp.gravar_png(self.out / (nome + "-contra.png"), oito(canal["contra"]))
    print("LUZES", nome, "%.0f s" % (time.time() - t0), flush=True)
pp.Palco.fotografar = so_luzes

original = pp.conferir_camera
def conferir(*a):
    dif = original(*a)
    print("CAMERA", a[3], "sem json" if dif is None else "%.4f" % dif, flush=True)
    return dif if dif is not None and dif <= .002 else None
pp.conferir_camera = conferir

loop = "MINI" in bpy.context.scene.name.upper()
arq = KIT / "scripts" / ("fotografar_pedal.py" if loop else "fotografar2.py")
fonte = arq.read_text(encoding="utf8")
def troca(de, para):
    global fonte
    assert fonte.count(de) == 1, de
    fonte = fonte.replace(de, para)
if loop:
    sys.argv = ["", "--", "--saida", SAIDA, "--lado", "3000", "--vista", VISTAS[0]]
    troca('    for sufixo, baixo, aceso in (("", False', '    LUZES(nome, w, h, az); return\n    for sufixo, baixo, aceso in (("", False')
    troca("    c = VISTA.split(\",\"); VISTAS = [(c[0], *(float(v) for v in c[1:]))]", "    VISTAS = [(c[0], *(float(v) for v in c[1:])) for c in (t.split(',') for t in PEDIDAS)]")
    palco = []
    def fazer(nome, w, h, az):
        s = bpy.context.scene
        if not palco: palco.append(pp.Palco(s, s.camera, s.objects.get("Superfície do estúdio"), s.world, SAIDA))
        palco[0].fotografar(nome, w, h, az)
else:
    sys.argv = ["", "--", "--palco", "--saida", SAIDA, "--vista", VISTAS[0]]
    troca('    c = VISTA.split(",")\n    views = [(c[0]', '    views = [(c[0]')
    troca('len(c) > 7 and c[7] not in ("0",""))]', 'len(c) > 7 and c[7] not in ("0","")) for c in (t.split(",") for t in PEDIDAS)]')
    fazer = None
exec(compile(fonte, str(arq), "exec"), {"__name__": "__main__", "__file__": str(arq), "PEDIDAS": VISTAS, "LUZES": fazer})
