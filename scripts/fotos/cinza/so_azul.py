"""Deixa só o azul numa captura do app: as outras cores viram cinza.

  python scripts/fotos/cinza/so_azul.py entrada.webp saida.webp

Foi assim que saíram assets/apps/editor-*-cinza.webp e assets/fotos/4sw-tela-estendida.webp."""
import sys
import numpy as np
from PIL import Image

entra, sai = sys.argv[1:3]
foto = Image.open(entra).convert('RGB')
h = np.asarray(foto.convert('HSV')).astype(float).copy()
azul = np.clip(1 - (np.abs(h[..., 0] * 360 / 255 - 216) - 14) / 14, 0, 1)
h[..., 2] *= 1 - .35 * h[..., 1] / 255 * (1 - azul)
h[..., 1] *= azul
Image.fromarray(h.astype(np.uint8), 'HSV').convert('RGB').save(sai, quality=86, method=6)
