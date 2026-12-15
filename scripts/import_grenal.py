"""Folhas de caminhada do Dia de Gre-Nal (Vivi e Dorval de camisa do Grêmio).

Lê as folhas 4x4 desenhadas (reference/*_grenal_ref.png), tira o fundo,
reduz cada boneco para o quadro 24x48 do jogo e salva em
public/assets/sprites/<id>_grenal_walk.png.

Nas referências as linhas são: frente, direita, esquerda, costas. No jogo:
frente, esquerda, direita, costas (DIRECTION_ROW), então as linhas 2 e 3 trocam.
"""
import numpy as np
from PIL import Image
from scipy import ndimage

FRAME_W, FRAME_H = 24, 48
TARGET_H = 43  # altura do boneco no quadro (igual às folhas atuais)
ROW_ORDER = [0, 2, 1, 3]

SHEETS = {
    "dorval": ("reference/dorval_grenal_ref.png", "light"),
    "vivi": ("reference/vivi_grenal_ref.png", "alpha"),
}


def background_mask(rgb: np.ndarray, mode: str) -> np.ndarray:
    """Fundo = região ligada à borda.

    alpha: PNG já transparente (usa o canal alfa).
    light: xadrez falso de transparência (cinza claro sem cor).
    dark: fundo marrom/preto em degradê; cresce a partir da borda só por
    vizinhos de cor bem parecida, assim para no contorno preto do boneco.
    """
    f = rgb.astype(np.int16)
    if mode == "light":
        cand = (f.min(axis=2) > 200) & ((f.max(axis=2) - f.min(axis=2)) < 14)
        lab, _ = ndimage.label(cand)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        return np.isin(lab, list(border))
    h, w, _ = f.shape
    tol = 7
    # o fundo é sempre escuro: só cresce por pixels bem escuros (o cabelo é mais claro)
    dark = (f[..., 0] < 92) & (f[..., 1] < 52) & (f[..., 2] < 42)
    bg = np.zeros((h, w), bool)
    bg[0, :] = bg[-1, :] = bg[:, 0] = bg[:, -1] = True
    shifts = [(0, 1), (0, -1), (1, 0), (-1, 0)]
    # diferença de cor com cada vizinho (pré-calculada)
    diffs = {}
    for dy, dx in shifts:
        nb = np.roll(f, (dy, dx), axis=(0, 1))
        diffs[(dy, dx)] = (np.abs(f - nb).max(axis=2) <= tol) & dark
    while True:
        grown = bg.copy()
        for dy, dx in shifts:
            grown |= np.roll(bg, (dy, dx), axis=(0, 1)) & diffs[(dy, dx)]
        if (grown == bg).all():
            return bg
        bg = grown


def figures(fg: np.ndarray) -> list[tuple[int, int, int, int]]:
    """Caixas dos 16 bonecos (4 linhas x 4 colunas), em ordem de leitura."""
    def spans(proj: np.ndarray, n: int) -> list[tuple[int, int]]:
        on = proj > 0
        out, start = [], None
        for i, v in enumerate(on):
            if v and start is None:
                start = i
            if not v and start is not None:
                out.append((start, i))
                start = None
        if start is not None:
            out.append((start, len(on)))
        out = [s for s in out if s[1] - s[0] > 20]
        assert len(out) == n, out
        return out

    rows = spans(fg.sum(axis=1), 4)
    boxes = []
    for y0, y1 in rows:
        cols = spans(fg[y0:y1].sum(axis=0), 4)
        for x0, x1 in cols:
            sub = fg[y0:y1, x0:x1]
            ys, xs = np.nonzero(sub)
            boxes.append((x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1))
    return boxes


def shrink(rgb: np.ndarray, fg: np.ndarray, box, scale: float) -> Image.Image:
    """Reduz por blocos: cada pixel novo = mediana dos pixels do boneco no bloco."""
    x0, y0, x1, y1 = box
    w = max(1, round((x1 - x0) / scale))
    h = max(1, round((y1 - y0) / scale))
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            bx0 = x0 + int(i * scale)
            by0 = y0 + int(j * scale)
            bx1 = min(x1, x0 + int((i + 1) * scale))
            by1 = min(y1, y0 + int((j + 1) * scale))
            m = fg[by0:by1, bx0:bx1]
            if m.size == 0 or m.mean() < 0.45:
                continue
            px = rgb[by0:by1, bx0:bx1][m]
            out[j, i, :3] = np.median(px, axis=0)
            out[j, i, 3] = 255
    return Image.fromarray(out, "RGBA")


def outline(img: Image.Image, color=(24, 14, 12, 255)) -> Image.Image:
    """Contorno de 1 px onde o fundo encosta no boneco (o recorte pode comer o contorno preto)."""
    a = np.array(img)
    alpha = a[..., 3] > 0
    grown = ndimage.binary_dilation(alpha, structure=np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
    edge = grown & ~alpha
    a[edge] = color
    return Image.fromarray(a, "RGBA")


def build(name: str, path: str, mode: str) -> None:
    src = Image.open(path).convert("RGBA")
    rgb = np.array(src.convert("RGB"))
    if mode == "alpha":
        # PNG já transparente: o próprio canal alfa diz o que é boneco
        fg = np.array(src)[..., 3] > 128
    else:
        fg = ~background_mask(rgb, mode)
    fg = ndimage.binary_opening(fg, iterations=1)
    boxes = figures(fg)
    tallest = max(b[3] - b[1] for b in boxes)
    scale = tallest / TARGET_H
    sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (0, 0, 0, 0))
    for r_out, r_in in enumerate(ROW_ORDER):
        for c in range(4):
            box = boxes[r_in * 4 + c]
            spr = shrink(rgb, fg, box, scale)
            if mode == "dark":
                spr = outline(spr)
            if spr.width > FRAME_W:
                spr = spr.crop(((spr.width - FRAME_W) // 2, 0, (spr.width - FRAME_W) // 2 + FRAME_W, spr.height))
            x = c * FRAME_W + (FRAME_W - spr.width) // 2
            y = r_out * FRAME_H + FRAME_H - spr.height
            sheet.alpha_composite(spr, (x, max(r_out * FRAME_H, y)))
    out = f"public/assets/sprites/{name}_grenal_walk.png"
    sheet.save(out)
    print(name, "ok", out, "escala", round(scale, 2))


if __name__ == "__main__":
    for n, (p, m) in SHEETS.items():
        build(n, p, m)
