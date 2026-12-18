"""Retratos com camisa do time (Dia de Gre-Nal).

Lê reference/<id>_grenal_portraits_ref.png (4 retratos lado a lado sobre a
faixa bege; as faixas brancas de cima e de baixo são ignoradas) e gera
public/assets/sprites/<id>_grenal_portraits.png com 4 quadros de 39x42:
normal, feliz, surpreso, apaixonado.
"""
import numpy as np
from PIL import Image

IDS = ["dorval", "vivi", "alana", "anna", "babi", "brayan", "bruna", "emi", "evelyn", "luiz", "matheus"]
FW, FH = 39, 42


def strip_bounds(a: np.ndarray) -> tuple[int, int]:
    """Linhas da faixa bege (sem o branco de cima e de baixo)."""
    white = (a.min(axis=2) > 235).mean(axis=1) > 0.9
    rows = np.nonzero(~white)[0]
    y0, y1 = int(rows.min()), int(rows.max()) + 1
    # algumas imagens têm uma linha escura (moldura) no topo da faixa: pula
    while y0 < y1 and (a[y0].max(axis=1) < 150).mean() > 0.4:
        y0 += 1
    return y0, y1


def shrink(block: np.ndarray, w: int, h: int) -> np.ndarray:
    """Cada pixel novo = mediana do bloco (mantém o pixel art nítido)."""
    H, W, _ = block.shape
    out = np.zeros((h, w, 3), np.uint8)
    for j in range(h):
        for i in range(w):
            b = block[int(j * H / h) : int((j + 1) * H / h), int(i * W / w) : int((i + 1) * W / w)]
            out[j, i] = np.median(b.reshape(-1, 3), axis=0)
    return out


def build(name: str) -> None:
    src = f"reference/{name}_grenal_portraits_ref.png"
    out = f"public/assets/sprites/{name}_grenal_portraits.png"
    a = np.array(Image.open(src).convert("RGB"))
    y0, y1 = strip_bounds(a)
    strip = a[y0:y1]
    W = strip.shape[1]
    sheet = np.zeros((FH, FW * 4, 3), np.uint8)
    for k in range(4):
        cell = strip[:, round(k * W / 4) : round((k + 1) * W / 4)]
        # recorta na proporção do quadro (39:42), centralizado na horizontal
        ch = cell.shape[0]
        cw = round(ch * FW / FH)
        x0 = max(0, (cell.shape[1] - cw) // 2)
        cell = cell[:, x0 : x0 + cw]
        sheet[:, k * FW : (k + 1) * FW] = shrink(cell, FW, FH)
    Image.fromarray(sheet).convert("RGBA").save(out)
    print("ok", out)


if __name__ == "__main__":
    for n in IDS:
        build(n)
