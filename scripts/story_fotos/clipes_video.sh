#!/bin/sh
# Junta os quadros do clipes.py em vídeos para o site (F5 do PLANO_LANDING_FOTOS_BLENDER.md).
#
#   sh scripts/story_fotos/clipes_video.sh <pasta dos quadros> <saída>
#
# Para cada passagem (<a>-<b>/NN.png) sai, em <saída>/1800/ e <saída>/1000/:
#   <a>-<b>.mp4      a passagem
#   <a>-<b>-rev.mp4  a mesma, ao contrário (rolar a página para cima)
# e <saída>/clipes.json (o do clipes.py, com a proporção do quadro).
#
# O vídeo é H.264 (toca em todo navegador, inclusive no iPhone), que não tem canal alfa: a
# imagem vem empilhada, a COR em cima e a TRANSPARÊNCIA (em cinza) embaixo. O palco do site
# junta as duas (scripts/story3d/palco.mjs, criarClipes). Gere fora do OneDrive e copie com o
# copiar_pacote.sh, que confere byte a byte.
set -e
ORIG="$1"; DEST="$2"
[ -d "$ORIG" ] && [ -n "$DEST" ] || { echo "uso: $0 <quadros> <saída>"; exit 1; }
FPS=${FPS:-40}   # 72 quadros = 1,8 s de passagem
mkdir -p "$DEST/1800" "$DEST/1000"
for dir in "$ORIG"/*-*/; do
  nome=$(basename "$dir")
  [ -f "$dir/00.png" ] || continue
  for larg in 1800 1000; do
    w=$([ $larg = 1800 ] && echo 1352 || echo 760)
    crf=$([ $larg = 1800 ] && echo 23 || echo 25)
    for sentido in "" "-rev"; do
      inv=$([ -n "$sentido" ] && echo ",reverse" || echo "")
      ffmpeg -v error -y -framerate "$FPS" -i "$dir/%02d.png" \
        -filter_complex "[0]format=rgba,split[c][a];[c]format=rgb24[c2];[a]alphaextract,format=rgb24[a2];[c2][a2]vstack,scale=$w:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p$inv" \
        -c:v libx264 -preset slow -crf $crf -tune film -g 999 -bf 0 \
        -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
        -movflags +faststart -an "$DEST/$larg/$nome$sentido.mp4"
    done
  done
  ls -l "$DEST/1800/$nome.mp4" "$DEST/1000/$nome.mp4" | awk '{printf "%s %d KB\n", $NF, $5/1024}'
done
python3 - "$ORIG/clipes.json" "$DEST/clipes.json" <<'EOF'
import json, sys
m = json.load(open(sys.argv[1]))
w = next(v for k, v in m.items() if not k.startswith("_"))
m["_proporcao"] = w["w"] / w["h"]
json.dump(m, open(sys.argv[2], "w"), separators=(",", ":"))
EOF
echo "pronto: $DEST"
