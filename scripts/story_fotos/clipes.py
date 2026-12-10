"""CLIPES DE PASSAGEM do palco da Visão geral (F5 do PLANO_LANDING_FOTOS_BLENDER.md, 09/dez/2026).

Pedido do dono: "quero que as controladoras mudem de posição naturalmente, dando zoom ou
rotacionando; hoje acontece um fade de imagem e entra outra". Cada clipe é a câmera do estúdio 2
VOANDO de um ângulo ao seguinte (órbita em volta da caixa, aproximação, mudança de alvo), com a
mesma luz, os mesmos materiais e a mesma lente das fotos. O site toca o clipe na troca de trecho
e entrega ao quadro composto (anéis, tela) no último quadro.

Reaproveita o estúdio do kit (fotografar2.py) sem alterá-lo: lê o script, troca o laço final e
executa (o mesmo truque do video_atualizar_bfmidi/fontes/blender_cabo.py). O .blend não muda.

  B=/Applications/Blender.app/Contents/MacOS/Blender
  $B -b <kit>/blender/BFMiDi-8SW-S3.blend --python clipes.py -- <pasta> [passagens] [opções]

  passagens: heroi-saidas saidas-geral geral-tela tela-traseira traseira-heroi (sem nada: todas)
  opções: --so-json · --quadros N (72) · --amostras N (40) · --fator K (1.0 = 1352×1124) · --teste (só o
          quadro do meio, para medir o tempo) · --refazer

Saída: <pasta>/<a>-<b>/NN.png (RGBA, fundo transparente, a sombra no alfa) e <pasta>/clipes.json
(as vistas usadas, para o site conferir).
"""
import bpy, sys, json, math, time
from pathlib import Path
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SAIDA = Path(argv[0]); SAIDA.mkdir(parents=True, exist_ok=True)
def opcao(nome, padrao):
    return type(padrao)(argv[argv.index(nome) + 1]) if nome in argv else padrao
QUADROS = opcao("--quadros", 72)
AMOSTRAS = opcao("--amostras", 40)
FATOR = opcao("--fator", 1.0)
TESTE = "--teste" in argv
SO_JSON = "--so-json" in argv   # só o clipes.json (onde a caixa cai em cada quadro), sem renderizar
REFAZER = "--refazer" in argv
pedidas, pular = [], False
for a in argv[1:]:
    if pular: pular = False; continue
    if a in ("--quadros", "--amostras", "--fator"): pular = True; continue
    if not a.startswith("--"): pedidas.append(a)

KIT = Path(bpy.data.filepath).resolve().parent.parent
fonte = (KIT / "scripts" / "fotografar2.py").read_text()
assert "for args in views: shoot(*args)" in fonte and "def preparar(passo, alfa):" in fonte, "fotografar2.py mudou"
fonte = fonte.replace("for args in views: shoot(*args)", "__depois__(globals())")

# As vistas das fotos do site (CONTINUAR_LANDING_NO_MAC.md): azimute, elevação, distância, alvo,
# luz das portas. A distância é a do --vista (o fotografar2 multiplica por 1,13 nos planos gerais).
VISTAS = {
    "8sw": {
        "heroi":    (30, 33, .375, (0, .002, .03), 0),
        "saidas":   (150, 30, .34, (0, .02, .03), 1.4),
        "geral":    (-16, 52, .375, (0, .002, .03), 0),
        "tela":     (0, 58, .30, (0, .012, .036), 0),
        "traseira": (168, 17, .27, (0, .03, .022), 1.4),
    },
    "nano": {
        "heroi":    (30, 33, .325, (0, .002, .03), 0),
        "saidas":   (150, 30, .31, (0, .015, .03), 1.4),
        "geral":    (-16, 52, .375, (0, .002, .03), 0),
        "tela":     (0, 58, .30, (0, 0, .036), 0),
        "traseira": (168, 17, .26, (0, .02, .022), 1.4),
    },
    # 6SW+ e MICRO S3: as vistas da fila_6sw_micro.sh (a Nano × 1,45 e × 0,8); o geral é o do
    # fotografar2 (.375 × DIST).
    "6sw": {
        "heroi":    (30, 33, .45, (0, .002, .03), 0),
        "saidas":   (150, 30, .45, (0, .015, .03), 1.4),
        "geral":    (-16, 52, .375 * 1.45, (0, .002, .03), 0),
        "tela":     (0, 58, .435, (0, 0, .036), 0),
        "traseira": (168, 17, .377, (0, .02, .022), 1.4),
    },
    "micro": {
        "heroi":    (30, 33, .276, (0, .002, .03), 0),
        "saidas":   (150, 30, .248, (0, .015, .03), 1.4),
        "geral":    (-16, 52, .375 * .8, (0, .002, .03), 0),
        "tela":     (0, 58, .24, (0, 0, .036), 0),
        "traseira": (168, 17, .208, (0, .02, .022), 1.4),
    },
}
ORDEM = ["heroi-saidas", "saidas-geral", "geral-tela", "tela-traseira", "traseira-heroi"]


def depois(g):
    scene, cam, preparar = g["scene"], g["cam"], g["preparar"]
    modelo = g["modelo"]
    if modelo not in VISTAS: raise SystemExit("clipes.py: sem vistas para o modelo " + modelo)
    V = VISTAS[modelo]
    # A luz das portas (a mesma do --luz-portas do fotografar2): aqui ela sempre existe e a força
    # anda junto com a câmera (0 nas vistas da frente, 1,4 em saidas e traseira).
    dados = bpy.data.lights.new("Portas • traseira", "AREA"); dados.shape = "RECTANGLE"
    dados.size, dados.size_y = .22, .08
    dados.color = (.92, .95, 1)
    portas = bpy.data.objects.new(dados.name, dados); scene.collection.objects.link(portas)
    portas.location = (-.06, .30, .075)
    portas.rotation_euler = (Vector((0, .075, .022)) - portas.location).to_track_quat("-Z", "Y").to_euler()

    g["AMOSTRAS"] = AMOSTRAS
    preparar("foto", True)                    # fundo transparente, piso apanhando a sombra
    scene.cycles.samples = AMOSTRAS
    scene.render.resolution_x = round(1352 * FATOR)
    scene.render.resolution_y = round(1124 * FATOR)
    cam.data.lens = 56 / g["MARGEM"]           # a lente das fotos dos planos gerais
    cam.data.dof.use_dof = False

    def por_camera(az, el, d, alvo):
        a, e = math.radians(az), math.radians(el)
        direcao = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        cam.location = Vector(alvo) + direcao * d * 1.13
        cam.rotation_euler = (-direcao).to_track_quat("-Z", "Y").to_euler()

    rings, screen, projection = g["rings"], g["screen"], g["projection"]
    def objeto():
        # o meio da controladora no quadro de referência (o miolo 80%): a caixa dos anéis e da
        # tela, a mesma conta do foco 'objeto' do palco do site (lerPontos)
        bpy.context.view_layer.update()
        ps = [projection((o.matrix_world.translation.x, o.matrix_world.translation.y, .048)) for o in rings if o]
        ps += [projection(screen.matrix_world @ Vector((x, y, .03878))) for x, y in [(-.03663, .06119), (.03681, .06119), (.03681, .01223), (-.03663, .01223)]]
        m = (1 - 1 / g["MARGEM"]) / 2
        q = [((x - m) / (1 - 2 * m), (y - m) / (1 - 2 * m)) for x, y in ps]
        xs, ys = [a for a, _ in q], [b for _, b in q]
        return [round((min(xs) + max(xs)) / 2, 5), round((min(ys) + max(ys)) / 2, 5)]

    feitas = {}
    for nome in (pedidas or ORDEM):
        a, b = nome.split("-")
        A, B = V[a], V[b]
        # Gira SEMPRE no mesmo sentido, como um prato giratório (pedido do dono: "tipo um 3D
        # girando e sempre indo pra posição de destaque"). Passagem que quase não gira (as duas
        # vistas de frente) ganha uma volta inteira, com mais quadros.
        daz = (B[0] - A[0]) % 360
        n = QUADROS
        if daz < 90: daz += 360; n = round(QUADROS * 4 / 3)
        pasta = SAIDA / nome; pasta.mkdir(exist_ok=True)
        centros = []
        for k in range(n):
            u = k / (n - 1)
            s = u * u * u * (u * (u * 6 - 15) + 10)     # sai e chega devagar (smootherstep)
            # na órbita a câmera recua um pouco no meio, para a caixa inteira caber girando
            recuo = 1 + .10 * math.sin(math.pi * s) * min(1, daz / 90)
            az = A[0] + daz * s
            el = A[1] + (B[1] - A[1]) * s
            d = (A[2] + (B[2] - A[2]) * s) * recuo
            alvo = [A[3][i] + (B[3][i] - A[3][i]) * s for i in range(3)]
            dados.energy = A[4] + (B[4] - A[4]) * s
            portas.hide_render = dados.energy <= 0
            por_camera(az, el, d, alvo)
            centros.append(objeto())
            if SO_JSON or (TESTE and k != n // 2): continue
            arq = pasta / ("%02d.png" % k)
            if arq.exists() and not REFAZER and not TESTE: continue
            scene.render.filepath = str(arq)
            t0 = time.time()
            bpy.ops.render.render(write_still=True)
            print("QUADRO", nome, k, "%.1fs" % (time.time() - t0), flush=True)
        feitas[nome] = {"de": a, "para": b, "quadros": n, "w": scene.render.resolution_x, "h": scene.render.resolution_y, "objeto": centros}
    arq = SAIDA / "clipes.json"
    velho = json.loads(arq.read_text()) if arq.exists() else {}
    velho.update(feitas); velho["_modelo"] = modelo
    arq.write_text(json.dumps(velho, indent=1))
    print("FIM", SAIDA, flush=True)


g = {"__file__": str(KIT / "scripts" / "fotografar2.py"), "__name__": "__main__", "__depois__": depois}
sys.argv = sys.argv[:sys.argv.index("--") + 1] + ["--so-foto", "--saida", str(SAIDA / "_lixo"), "--vista", "x,0,0,1,0,0,0"]
exec(compile(fonte, g["__file__"], "exec"), g)
