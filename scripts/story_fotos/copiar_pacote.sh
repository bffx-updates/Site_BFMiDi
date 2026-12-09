#!/bin/sh
# Copia o pacote gerado fora do site (SAIDA=... preparar.py) para Site/assets/story8sw,
# conferindo cada arquivo byte a byte e tentando de novo quando o OneDrive zera a cópia.
# Uso: sh scripts/story_fotos/copiar_pacote.sh <pasta gerada> [pasta em assets/, padrão story8sw]
ORIG="$1"; DEST="$(cd "$(dirname "$0")/../.." && pwd)/assets/${2:-story8sw}"
[ -d "$ORIG" ] || { echo "uso: $0 <pasta gerada>"; exit 1; }
falhas=0
cd "$ORIG" && find . -type f | while read -r f; do
  for i in 1 2 3 4 5; do
    mkdir -p "$DEST/$(dirname "$f")"
    cp "$f" "$DEST/$f.tmp$$" && mv -f "$DEST/$f.tmp$$" "$DEST/$f"
    sleep 0.3
    cmp -s "$f" "$DEST/$f" && break
    [ $i = 5 ] && echo "FALHOU $f"
  done
done
echo "copiado para $DEST"
