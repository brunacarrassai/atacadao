"""Importa uma folha "montada" de personagem (o formato da imagem de prévia):

    arte de corpo inteiro à esquerda | 4 retratos em cima | caminhada 4x4 embaixo

Serve para quando alguém redesenha o personagem por cima da prévia (ex.: o
Fulber com a camisa nova). A imagem pode ter sido redimensionada: as posições
são proporcionais ao tamanho original da prévia (822 x 1008).

Uso:
    python scripts/import_sheet.py fulber reference/fulber_sheet_ref.png

Gera public/assets/sprites/<nome>_walk.png, _portraits.png e _full.png.
Personagens importados assim ficam fora do extract_sprites.py (veja SHEET_IMPORTED lá).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "sprites"

# tamanho da prévia original e onde cada parte fica nela
BASE_W, BASE_H = 822, 1008
FULL_BOX = (24, 24, 24 + 126, 24 + 360)  # arte inteira ampliada 2x (63 x 180)
FULL_SIZE = (63, 180)
PORTRAIT_BOX = (174, 24, 174 + 624, 24 + 168)  # 4 retratos ampliados 4x (39 x 42)
PORTRAIT_SIZE = (39, 42)
WALK_BOX = (174, 216, 174 + 384, 216 + 768)  # 4x4 quadros ampliados 4x (24 x 48)
FRAME = (24, 48)

BG_TOL = 46


def downsample(src: np.ndarray, box, size, bg, transparent=True) -> Image.Image:
    """Reduz um pedaço da imagem para `size`, tirando o fundo (cor `bg`)."""
    x0, y0, x1, y1 = box
    w, h = size
    out = np.zeros((h, w, 4), dtype=np.uint8)
    for j in range(h):
        for i in range(w):
            ax = int(round(x0 + (x1 - x0) * i / w))
            bx = max(ax + 1, int(round(x0 + (x1 - x0) * (i + 1) / w)))
            ay = int(round(y0 + (y1 - y0) * j / h))
            by = max(ay + 1, int(round(y0 + (y1 - y0) * (j + 1) / h)))
            cell = src[ay:by, ax:bx].reshape(-1, 3).astype(int)
            if not transparent:
                out[j, i, :3] = np.median(cell, axis=0)
                out[j, i, 3] = 255
                continue
            fg = np.abs(cell - bg).sum(1) > BG_TOL
            if fg.mean() < 0.5:
                continue
            # cor do pixel: mediana só do que não é fundo (bordas ficam nítidas)
            out[j, i, :3] = np.median(cell[fg], axis=0)
            out[j, i, 3] = 255
    return Image.fromarray(out, "RGBA")


def main() -> None:
    name, file = sys.argv[1], sys.argv[2]
    img = Image.open(ROOT / file).convert("RGB")
    sx, sy = img.width / BASE_W, img.height / BASE_H
    src = np.array(img)
    bg = src[5, 5].astype(int)
    scale = lambda b: (b[0] * sx, b[1] * sy, b[2] * sx, b[3] * sy)

    full = downsample(src, scale(FULL_BOX), FULL_SIZE, bg)
    full.save(OUT / f"{name}_full.png")

    px0, py0, px1, py1 = PORTRAIT_BOX
    cw = (px1 - px0) / 4
    sheet = Image.new("RGBA", (PORTRAIT_SIZE[0] * 4, PORTRAIT_SIZE[1]))
    for k in range(4):
        cell = (px0 + k * cw, py0, px0 + (k + 1) * cw, py1)
        sheet.paste(downsample(src, scale(cell), PORTRAIT_SIZE, bg, transparent=False), (k * PORTRAIT_SIZE[0], 0))
    sheet.save(OUT / f"{name}_portraits.png")

    wx0, wy0, wx1, wy1 = WALK_BOX
    fw, fh = (wx1 - wx0) / 4, (wy1 - wy0) / 4
    walk = Image.new("RGBA", (FRAME[0] * 4, FRAME[1] * 4))
    for r in range(4):
        for c in range(4):
            cell = (wx0 + c * fw, wy0 + r * fh, wx0 + (c + 1) * fw, wy0 + (r + 1) * fh)
            walk.paste(downsample(src, scale(cell), FRAME, bg), (c * FRAME[0], r * FRAME[1]))
    walk.save(OUT / f"{name}_walk.png")
    print(f"{name}: full {full.size}, retratos {sheet.size}, caminhada {walk.size}")


if __name__ == "__main__":
    main()
