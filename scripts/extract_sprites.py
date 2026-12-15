"""
Extrai sprites e retratos das imagens de referência oficiais (reference/*.png)
e gera os arquivos usados pelo jogo em public/assets/sprites/.

Uso:  python3 scripts/extract_sprites.py
Requer: Pillow e numpy  (pip install pillow numpy)

As artes de referência foram desenhadas numa grade de "pixels grandes"
(~6.7 px na tira de caminhada, ~13 px na arte grande). Este script:
  1. remove o fundo pêssego e a sombra do chão (flood fill a partir da borda);
  2. reduz cada recorte para a resolução real de pixel art;
  3. monta spritesheets com tamanho de quadro fixo e pés alinhados.

Quando as artes definitivas (spritesheets feitos à mão) existirem, basta
substituir os PNGs gerados mantendo o mesmo layout de quadros descrito em
src/game/data/characters.ts.
"""
from __future__ import annotations

import os
import subprocess
from collections import deque

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, "reference")
OUT = os.path.join(ROOT, "public", "assets", "sprites")

# Tamanho fixo de cada quadro do spritesheet de caminhada (px do jogo)
FRAME_W, FRAME_H = 24, 48
WALK_SCALE = 6.7     # px da referência por px do jogo (tira de caminhada)
PORTRAIT_SCALE = 6.7
PORTRAIT_W, PORTRAIT_H = 39, 42
FULL_SCALE = 6.5     # arte grande (usada no menu)

# Células internas da moldura 2x2 de retratos (neutro, feliz, surpresa, carinho)
PORTRAIT_CELLS = [(584, 120, 846, 402), (896, 120, 1158, 402), (584, 440, 846, 722), (896, 440, 1158, 722)]

SHADOW_MATHEUS = (175, 118, 92)

# Folhas só de caminhada (sem retratos), usadas em situações específicas.
WALK_ONLY = {
    # Dorval quando ele é o jogador: folha 4x4 (baixo, direita, esquerda, cima) com fundo branco
    "dorval_player": {
        "file": "dorval_player_walk_ref.png",
        "walk_rows": [0, 2, 1, 3],
        "white_bg": True,
        "stable_head": [0, 0, 0, 0],
    },
}

CHARACTERS = {
    "vivi": {
        "file": "vivi_ref.png",
        # spritesheet de caminhada completo (4x4 sobre fundo verde), com passos reais
        "walk_sheet": "vivi_walk_sheet_ref.png",
        # folha 4x4 com fundo transparente: linhas baixo, direita, esquerda, cima;
        # colunas parado, passo, parado, passo
        "walk_rows": [0, 2, 1, 3],
        # cabeça fixa por direção (quadro de onde copiar: baixo, esquerda, direita, cima)
        "stable_head": [2, 0, 0, 0],
        # (x0, y0, x1, y1) de cada pose na tira inferior: frente, lado A, lado B, costas
        "walk": [(520, 880, 668, 1200), (690, 880, 840, 1200), (858, 880, 1010, 1200), (1032, 880, 1162, 1200)],
        "portraits": PORTRAIT_CELLS,
        "full": (60, 40, 500, 1290),
    },
    "anna": {
        "file": "anna_ref.png",
        "walk": [(532, 880, 676, 1200), (706, 880, 852, 1200), (872, 880, 1018, 1200), (1033, 880, 1168, 1200)],
        "portraits": PORTRAIT_CELLS,
        "full": (70, 40, 500, 1290),
    },
    "dorval": {
        "file": "dorval_ref.png",
        "walk": [(530, 880, 668, 1206), (690, 880, 850, 1206), (858, 880, 1024, 1206), (1030, 880, 1170, 1206)],
        "portraits": PORTRAIT_CELLS,
        "full": (60, 30, 480, 1290),
    },
    "ana": {
        "file": "ana_ref.png",
        "walk": [(520, 880, 664, 1200), (688, 880, 850, 1200), (860, 880, 1020, 1200), (1030, 880, 1166, 1200)],
        "portraits": PORTRAIT_CELLS,
        "full": (20, 30, 480, 1290),
    },
    "bruna": {
        "file": "bruna_ref.png",
        "walk": [(532, 880, 674, 1200), (702, 880, 857, 1200), (872, 880, 1023, 1200), (1032, 880, 1172, 1200)],
        "portraits": PORTRAIT_CELLS,
        "full": (40, 30, 500, 1290),
    },
    "keila": {
        "file": "keila_ref.png",
        "walk": [(516, 880, 667, 1200), (683, 880, 845, 1200), (856, 880, 1020, 1200), (1030, 880, 1167, 1200)],
        "portraits": PORTRAIT_CELLS,
        "full": (40, 30, 470, 1290),
    },
    "gio": {
        # referência em outro formato (1254x1254): coordenadas e escalas próprias
        "file": "gio_ref.png",
        "walk": [(490, 822, 654, 1168), (668, 822, 854, 1168), (858, 822, 1042, 1168), (1046, 822, 1216, 1168)],
        "walk_scale": 7.4,
        "portraits": [(586, 104, 866, 376), (904, 104, 1186, 376), (586, 404, 866, 692), (904, 404, 1186, 692)],
        "portrait_scale": 6.5,
        "full": (10, 5, 490, 1240),
    },
    "matheus": {
        "file": "matheus_ref.png",
        # referência 1127x1168, no mesmo traço dos demais
        "walk": [(434, 715, 560, 985), (586, 715, 734, 985), (743, 715, 889, 985), (906, 715, 1028, 985)],
        "walk_scale": 5.3,
        "portraits": [(460, 96, 724, 320), (750, 96, 1066, 320), (460, 342, 724, 564), (750, 342, 1066, 564)],
        "portrait_scale": 5.35,
        "shadow": SHADOW_MATHEUS,
        "full": (40, 20, 410, 1090),
    },
    "tito": {
        "file": "tito_ref.png",
        "walk": [(526, 870, 665, 1180), (688, 870, 854, 1180), (862, 870, 1023, 1180), (1027, 870, 1169, 1180)],
        "walk_scale": 6.1,
        "portraits": PORTRAIT_CELLS,
        "full": (60, 30, 470, 1260),
    },
    "alana": {
        "file": "alana_ref.png",
        "walk": [(504, 840, 658, 1160), (683, 840, 854, 1160), (866, 840, 1033, 1160), (1049, 840, 1206, 1160)],
        "walk_scale": 6.5,
        "portraits": [(564, 118, 858, 410), (894, 118, 1186, 410), (564, 442, 858, 742), (894, 442, 1186, 742)],
        "portrait_scale": 7.0,
        "full": (30, 20, 470, 1240),
    },
    "ruiva": {
        "file": "ruiva_ref.png",
        "walk": [(525, 880, 684, 1185), (698, 880, 852, 1185), (863, 880, 1015, 1185), (1027, 880, 1177, 1185)],
        "walk_scale": 6.2,
        "portraits": PORTRAIT_CELLS,
        "full": (30, 30, 480, 1260),
    },
    "babi": {
        "file": "babi_ref.png",
        "walk": [(537, 862, 697, 1180), (706, 862, 884, 1180), (888, 862, 1061, 1180), (1078, 862, 1228, 1180)],
        "walk_scale": 6.55,
        "portraits": [(584, 108, 882, 402), (910, 108, 1210, 402), (584, 434, 882, 738), (910, 434, 1210, 738)],
        "portrait_scale": 7.1,
        "full": (60, 30, 500, 1230),
    },
    "emi": {
        "file": "emi_ref.png",
        "walk": [(515, 820, 676, 1170), (691, 820, 878, 1170), (883, 820, 1057, 1170), (1068, 820, 1219, 1170)],
        "walk_scale": 7.0,
        "portraits": [(570, 104, 866, 372), (902, 104, 1196, 372), (570, 410, 866, 678), (902, 410, 1196, 678)],
        "portrait_scale": 6.4,
        "full": (70, 30, 490, 1245),
    },
    "fulber": {
        "file": "fulber_ref.png",
        "walk": [(545, 862, 694, 1180), (710, 862, 870, 1180), (884, 862, 1044, 1180), (1062, 862, 1206, 1180)],
        "walk_scale": 6.5,
        "portraits": [(582, 115, 878, 405), (906, 115, 1206, 405), (582, 430, 878, 716), (906, 430, 1206, 716)],
        "portrait_scale": 7.1,
        "full": (60, 40, 490, 1245),
    },
    "lui": {
        "file": "lui_ref.png",
        "walk": [(521, 862, 683, 1180), (695, 862, 865, 1180), (869, 862, 1039, 1180), (1049, 862, 1208, 1180)],
        "walk_scale": 6.5,
        "portraits": [(582, 120, 882, 410), (914, 120, 1212, 410), (582, 442, 882, 740), (914, 442, 1212, 740)],
        "portrait_scale": 7.1,
        "full": (25, 40, 505, 1245),
    },
    "thiago": {
        "file": "thiago_ref.png",
        "walk": [(524, 826, 673, 1170), (689, 826, 860, 1170), (876, 826, 1045, 1170), (1065, 826, 1222, 1170)],
        "walk_scale": 7.0,
        "portraits": [(580, 74, 878, 378), (906, 74, 1200, 378), (580, 404, 878, 718), (906, 404, 1200, 718)],
        "portrait_scale": 7.2,
        "full": (35, 15, 480, 1240),
    },
    "alano": {
        "file": "alano_ref.png",
        "walk": [(522, 812, 673, 1190), (692, 812, 870, 1190), (888, 812, 1059, 1190), (1078, 812, 1231, 1190)],
        "walk_scale": 7.0,
        "portraits": [(572, 86, 868, 390), (900, 86, 1196, 390), (572, 416, 868, 716), (900, 416, 1196, 716)],
        "portrait_scale": 7.1,
        "full": (40, 20, 490, 1240),
    },
    "evelyn": {
        "file": "evelyn_ref.png",
        "no_trapped": True,
        "walk": [(515, 820, 663, 1190), (690, 820, 865, 1190), (881, 820, 1049, 1190), (1068, 820, 1214, 1190)],
        "walk_scale": 7.0,
        "portraits": [(565, 87, 862, 371), (897, 87, 1189, 371), (565, 403, 862, 698), (897, 403, 1189, 698)],
        "portrait_scale": 6.7,
        "full": (45, 20, 490, 1240),
    },
    "luiz": {
        "file": "luiz_ref.png",
        "walk": [(507, 812, 667, 1190), (685, 812, 871, 1190), (882, 812, 1061, 1190), (1076, 812, 1228, 1190)],
        "walk_scale": 7.0,
        "portraits": [(571, 82, 868, 390), (891, 82, 1201, 390), (571, 421, 868, 720), (891, 421, 1201, 720)],
        "portrait_scale": 7.1,
        "full": (25, 10, 490, 1240),
    },
    "brayan": {
        "file": "brayan_ref.png",
        "walk": [(515, 815, 668, 1185), (695, 815, 868, 1185), (890, 815, 1058, 1185), (1085, 815, 1230, 1185)],
        "walk_scale": 7.0,
        "portraits": [(562, 72, 880, 392), (895, 72, 1210, 392), (562, 405, 880, 728), (895, 405, 1210, 728)],
        "portrait_scale": 7.2,
        "full": (30, 10, 470, 1225),
    },
    # Matheus Fantasias: uma fantasia por dia (src/game/data/costumes.ts)
    "fantasias_palhaco": {
        "file": "fantasias_palhaco_ref.png",
        "no_trapped": True,
        "walk": [(474, 795, 645, 1195), (683, 795, 879, 1195), (887, 795, 1071, 1195), (1082, 795, 1238, 1195)],
        "walk_scale": 7.0,
        "portraits": [(567, 92, 873, 388), (903, 92, 1197, 388), (567, 410, 873, 718), (903, 410, 1197, 718)],
        "portrait_scale": 7.0,
        "full": (40, 30, 545, 1215),
        # a arte grande encosta no primeiro boneco da caminhada: apaga ele só para a arte grande
        "full_blank": [(470, 780, 545, 1215)],
    },
    "fantasias_terno": {
        "file": "fantasias_terno_ref.png",
        "walk": [(471, 815, 636, 1200), (646, 815, 838, 1200), (850, 815, 1044, 1200), (1057, 815, 1226, 1200)],
        "walk_scale": 7.0,
        "portraits": [(558, 76, 864, 388), (883, 76, 1191, 388), (558, 414, 864, 733), (883, 414, 1191, 733)],
        "portrait_scale": 7.4,
        "full": (30, 15, 470, 1235),
    },
    "fantasias_listrado": {
        "file": "fantasias_listrado_ref.png",
        "no_trapped": True,
        "walk": [(474, 797, 643, 1195), (661, 797, 848, 1195), (859, 797, 1046, 1195), (1061, 797, 1222, 1195)],
        "walk_scale": 7.0,
        "portraits": [(563, 74, 868, 392), (885, 74, 1199, 392), (563, 411, 868, 729), (885, 411, 1199, 729)],
        "portrait_scale": 7.6,
        "full": (25, 10, 500, 1215),
        "full_blank": [(476, 790, 505, 1215)],
    },
    "fantasias_aranha": {
        # 5 bonecos na tira: frente, 3 de lado, costas (usa frente, 2 de lado e costas)
        "file": "fantasias_aranha_ref.png",
        "walk": [(474, 802, 615, 1195), (624, 802, 781, 1195), (780, 802, 937, 1195), (1088, 802, 1234, 1195)],
        "walk_scale": 7.0,
        "portraits": [(563, 80, 868, 372), (891, 80, 1194, 372), (563, 400, 868, 700), (891, 400, 1194, 700)],
        "portrait_scale": 7.0,
        "full": (35, 20, 455, 1215),
    },
    "calebe": {
        # cachorro: tira inferior = 4 poses de lado + 1 de costas
        "file": "calebe_ref.png",
        "quadruped": True,
        # pelo creme é parecido com o fundo pêssego: tolerância menor
        "bg_tol": 28,
        "walk": [(28, 990, 230, 1232), (262, 990, 476, 1232), (496, 990, 714, 1232), (752, 990, 960, 1232), (1028, 985, 1208, 1232)],
        "walk_scale": 8.1,
        "portraits": [(644, 106, 920, 386), (946, 106, 1212, 386), (644, 420, 920, 704), (946, 420, 1212, 704)],
        "portrait_scale": 6.7,
        "full": (15, 120, 600, 960),
    },
}


def is_bg(px: np.ndarray, bg: np.ndarray, tol: int = 70) -> np.ndarray:
    return np.abs(px - bg).sum(-1) < tol


DEFAULT_SHADOW = (155, 98, 83)


def is_shadow(px: np.ndarray, shadow: tuple[int, int, int] = DEFAULT_SHADOW) -> np.ndarray:
    return np.abs(px - np.array(shadow)).sum(-1) < 75


def big_components(mask: np.ndarray, min_size: int) -> np.ndarray:
    """Mantém só as regiões conectadas com pelo menos min_size pixels."""
    h, w = mask.shape
    seen = np.zeros_like(mask)
    keep = np.zeros_like(mask)
    for sy, sx in zip(*np.nonzero(mask)):
        if seen[sy, sx]:
            continue
        comp = []
        q = deque([(sy, sx)])
        seen[sy, sx] = True
        while q:
            y, x = q.popleft()
            comp.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(comp) >= min_size:
            ys, xs = zip(*comp)
            keep[list(ys), list(xs)] = True
    return keep


def cutout(
    img: np.ndarray, bg: np.ndarray, shadow: tuple[int, int, int] = DEFAULT_SHADOW, bg_tol: int = 70,
    no_trapped: bool = False,
) -> tuple[np.ndarray, np.ndarray]:
    """Máscaras (sem bolsões internos, com bolsões) via flood fill do fundo + sombra."""
    h, w, _ = img.shape
    passable = is_bg(img, bg, bg_tol) | is_shadow(img, shadow)
    # bolsões de fundo presos entre as pernas (metade inferior) também saem
    trapped = np.zeros((h, w), bool)
    trapped[int(h * 0.6):] = np.abs(img - bg).sum(-1)[int(h * 0.6):] < min(40, int(bg_tol * 0.6))
    trapped = big_components(trapped, 200)
    if no_trapped:
        # roupa clara quase da cor do fundo (calça da Evelyn): não abrir buracos internos
        trapped[:] = False
    outside = np.zeros((h, w), bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if passable[y, x]:
                outside[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if passable[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not outside[ny, nx] and passable[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    return ~(outside | trapped), ~outside


def downsample(rgb: np.ndarray, alpha: np.ndarray, scale: float) -> Image.Image:
    """Reduz amostrando o centro de cada célula da grade (mantém cores puras)."""
    h, w, _ = rgb.shape
    nw, nh = max(1, round(w / scale)), max(1, round(h / scale))
    out = np.zeros((nh, nw, 4), np.uint8)
    for j in range(nh):
        for i in range(nw):
            y0, y1 = int(j * scale), int(min(h, (j + 1) * scale))
            x0, x1 = int(i * scale), int(min(w, (i + 1) * scale))
            # usa o miolo da célula para fugir das bordas borradas
            my, mx = max(1, (y1 - y0) // 4), max(1, (x1 - x0) // 4)
            cell_a = alpha[y0 + my:y1 - my, x0 + mx:x1 - mx]
            cell = rgb[y0 + my:y1 - my, x0 + mx:x1 - mx]
            if cell_a.size == 0 or cell_a.mean() < 0.5:
                continue
            cols = cell[cell_a].reshape(-1, 3)
            out[j, i, :3] = np.median(cols, axis=0)
            out[j, i, 3] = 255
    return Image.fromarray(out, "RGBA")


def merge_small_holes(strict: Image.Image, loose: Image.Image, max_size: int = 6) -> Image.Image:
    """Buracos pequenos (brilho do tênis, cor igual ao fundo) voltam a ser opacos;
    vãos grandes (entre as pernas) continuam transparentes."""
    a, b = np.array(strict), np.array(loose)
    holes = (a[..., 3] == 0) & (b[..., 3] > 0)
    h, w = holes.shape
    seen = np.zeros_like(holes)
    for sy, sx in zip(*np.nonzero(holes)):
        if seen[sy, sx]:
            continue
        comp, q = [], deque([(sy, sx)])
        seen[sy, sx] = True
        while q:
            y, x = q.popleft()
            comp.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and holes[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(comp) <= max_size:
            for y, x in comp:
                a[y, x] = b[y, x]
    return Image.fromarray(a, "RGBA")


def despeckle(img: Image.Image) -> Image.Image:
    """Remove pixels soltos (restos de sombra) com menos de 2 vizinhos opacos."""
    a = np.array(img)
    op = a[..., 3] > 0
    pad = np.pad(op, 1)
    n = pad[:-2, 1:-1].astype(int) + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]
    a[op & (n < 2), 3] = 0
    return Image.fromarray(a, "RGBA")


def keep_largest(img: Image.Image) -> Image.Image:
    """Descarta ilhas soltas (restos de sombra), mantendo apenas a figura principal."""
    a = np.array(img)
    op = a[..., 3] > 0
    h, w = op.shape
    label = np.zeros((h, w), int)
    sizes = [0]
    for sy, sx in zip(*np.nonzero(op)):
        if label[sy, sx]:
            continue
        lid = len(sizes)
        q = deque([(sy, sx)])
        label[sy, sx] = lid
        n = 0
        while q:
            y, x = q.popleft()
            n += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and op[ny, nx] and not label[ny, nx]:
                        label[ny, nx] = lid
                        q.append((ny, nx))
        sizes.append(n)
    if len(sizes) > 2:
        best = int(np.argmax(sizes))
        a[(label != best) & op, 3] = 0
    return Image.fromarray(a, "RGBA")


def trim(img: Image.Image) -> Image.Image:
    bbox = img.getbbox()
    return img.crop(bbox) if bbox else img


def place(sprite: Image.Image, bob: int = 0) -> Image.Image:
    """Centraliza no quadro com os pés na linha de base."""
    frame = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    sw, sh = sprite.size
    if sw > FRAME_W or sh > FRAME_H - 1:
        ratio = min(FRAME_W / sw, (FRAME_H - 1) / sh)
        sprite = sprite.resize((max(1, int(sw * ratio)), max(1, int(sh * ratio))), Image.NEAREST)
        sw, sh = sprite.size
    x = (FRAME_W - sw) // 2
    y = FRAME_H - 1 - sh - bob
    frame.alpha_composite(sprite, (x, y))
    return frame


def walk_from_sheet(
    file: str,
    target_h: int = 43,
    cycle: list[list[int]] | None = None,
    row_order: list[int] | None = None,
    white_bg: bool = False,
) -> Image.Image:
    """Monta o spritesheet a partir de uma folha 4x4 (linhas: baixo, esquerda,
    direita, cima) desenhada sobre fundo de cor sólida.

    `cycle` reordena os quadros de cada linha (o primeiro vira a pose parada).
    Cada quadro é ancorado pela cabeça e pelos pés, para não tremer.
    """
    img = Image.open(os.path.join(REF, file))
    src = np.array(img.convert("RGB")).astype(int)
    if white_bg:
        # fundo branco/quadriculado "desenhado": remove só o claro ligado às bordas
        from scipy import ndimage

        light = (src.min(-1) > 225) & ((src.max(-1) - src.min(-1)) < 18)
        lab, _ = ndimage.label(light)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bgmask = np.isin(lab, list(border))
        # franja do quadriculado: pixels claros e sem cor encostados no fundo
        fringe = (src.min(-1) > 150) & ((src.max(-1) - src.min(-1)) < 30)
        for _ in range(4):
            grow = ndimage.binary_dilation(bgmask) & fringe & ~bgmask
            if not grow.any():
                break
            bgmask |= grow
        opaque = ~bgmask
    elif img.mode == "RGBA" and np.array(img)[5, 5, 3] == 0:
        # folha com fundo transparente
        opaque = np.array(img)[..., 3] > 127
    else:
        bg = src[5, 5]
        # fundo = perto da cor do fundo E com verde dominante (a saia jeans é escura, mas azulada)
        green_dominant = src[..., 1] - np.maximum(src[..., 0], src[..., 2]) > 12
        opaque = ~((np.abs(src - bg).sum(-1) < 90) & green_dominant)

    def runs(mask: np.ndarray) -> list[tuple[int, int]]:
        out, start = [], None
        for i, v in enumerate(mask):
            if v and start is None:
                start = i
            if not v and start is not None:
                out.append((start, i))
                start = None
        if start is not None:
            out.append((start, len(mask)))
        return [r for r in out if r[1] - r[0] > 20]

    cols = runs(opaque.any(0))
    rows = runs(opaque.any(1))
    assert len(cols) == 4 and len(rows) == 4, (cols, rows)
    scale = max(r[1] - r[0] for r in rows) / target_h
    # ordem das linhas na folha de origem -> baixo, esquerda, direita, cima
    rows = [rows[i] for i in (row_order or [0, 1, 2, 3])]

    sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (0, 0, 0, 0))
    for r, (y0, y1) in enumerate(rows):
        sprites = []
        for x0, x1 in cols:
            crop = src[y0:y1, x0:x1]
            sprites.append(trim(keep_largest(despeckle(downsample(crop, opaque[y0:y1, x0:x1], scale)))))
        order = cycle[r] if cycle else [0, 1, 2, 3]
        for c, idx in enumerate(order):
            sheet.alpha_composite(anchor_frame(sprites[idx]), (c * FRAME_W, r * FRAME_H))
    return sheet


def stable_heads(sheet: Image.Image, ref_cols: list[int], head_rows: int = 22) -> Image.Image:
    """Usa a mesma cabeça em todos os quadros de cada linha (copiada do quadro
    de referência). Assim só corpo e pernas se mexem e o rosto não "treme"
    de um quadro para o outro."""
    out = sheet.copy()
    for r, ref in enumerate(ref_cols):
        y = r * FRAME_H
        head = sheet.crop((ref * FRAME_W, y, ref * FRAME_W + FRAME_W, y + head_rows))
        for c in range(4):
            out.paste(head, (c * FRAME_W, y))
    return out


def _alpha(img: Image.Image) -> np.ndarray:
    return np.array(img)[..., 3] > 0


def head_center_x(img: Image.Image) -> float:
    """Centro horizontal da cabeça (terço de cima): âncora estável entre quadros."""
    a = _alpha(img)
    head = a[: max(1, a.shape[0] // 3)]
    xs = np.nonzero(head)[1]
    return float(xs.mean()) if xs.size else a.shape[1] / 2


def anchor_frame(sprite: Image.Image) -> Image.Image:
    """Pés na linha de base e cabeça sempre no mesmo x (sem tremedeira lateral)."""
    frame = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    sw, sh = sprite.size
    x = int(round(FRAME_W / 2 - head_center_x(sprite)))
    x = max(0, min(FRAME_W - sw, x))
    frame.alpha_composite(sprite, (x, FRAME_H - 1 - sh))
    return frame
    return sheet


def save_portraits_and_full(name: str, cfg: dict, src: np.ndarray, bg: np.ndarray) -> None:
    # Retratos (neutro, feliz, surpresa, carinho) lado a lado, mesmo tamanho
    portraits = []
    for box in cfg["portraits"]:
        x0, y0, x1, y1 = box
        crop = src[y0:y1, x0:x1]
        alpha = np.ones(crop.shape[:2], bool)
        portraits.append(downsample(crop, alpha, cfg.get("portrait_scale", PORTRAIT_SCALE)))
    # tamanho fixo do retrato (o jogo espera quadros de PORTRAIT_W x PORTRAIT_H)
    pw, ph = PORTRAIT_W, PORTRAIT_H
    strip = Image.new("RGBA", (pw * 4, ph), (0, 0, 0, 0))
    for i, p in enumerate(portraits):
        ox = max(0, (p.size[0] - pw) // 2)
        strip.alpha_composite(p.crop((ox, 0, ox + pw, ph)), (i * pw, 0))
    strip.save(os.path.join(OUT, f"{name}_portraits.png"))

    # Arte grande para o menu
    x0, y0, x1, y1 = cfg["full"]
    if cfg.get("full_blank"):
        src = src.copy()
        for bx0, by0, bx1, by1 in cfg["full_blank"]:
            src[by0:by1, bx0:bx1] = bg
    crop = src[y0:y1, x0:x1]
    strict, loose = cutout(crop, bg, no_trapped=cfg.get("no_trapped", False))
    full = trim(merge_small_holes(downsample(crop, strict, FULL_SCALE), downsample(crop, loose, FULL_SCALE), 12))
    full.save(os.path.join(OUT, f"{name}_full.png"))


def process(name: str, cfg: dict) -> None:
    src = np.array(Image.open(os.path.join(REF, cfg["file"])).convert("RGB")).astype(int)
    bg = src[5, 5]

    ws = cfg.get("walk_scale", WALK_SCALE)
    poses = []
    for box in cfg["walk"]:
        x0, y0, x1, y1 = box
        crop = src[y0:y1, x0:x1]
        strict, loose = cutout(crop, bg, tuple(cfg.get("shadow", DEFAULT_SHADOW)), cfg.get("bg_tol", 70), cfg.get("no_trapped", False))
        poses.append(trim(keep_largest(despeckle(merge_small_holes(
            downsample(crop, strict, ws), downsample(crop, loose, ws))))))
    if cfg.get("quadruped"):
        # Cachorro: 4 poses de lado (olhando para a direita) + 1 de costas.
        # Sem pose de frente: andando para baixo usa a caminhada de lado.
        s0, s1, s2, s3, back = poses
        right = [place(s0), place(s1), place(s2), place(s3)]
        left = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in right]
        rows = [right, left, right, [place(back), place(back, 1), place(back), place(back, 1)]]
        sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (0, 0, 0, 0))
        for r, frames in enumerate(rows):
            for c, f in enumerate(frames):
                sheet.alpha_composite(f, (c * FRAME_W, r * FRAME_H))
        sheet.save(os.path.join(OUT, f"{name}_walk.png"))
        save_portraits_and_full(name, cfg, src, bg)
        return

    front, side_a, side_b, back = poses

    # Layout do spritesheet (4 colunas x 4 linhas):
    #  linha 0: baixo   | linha 1: esquerda | linha 2: direita | linha 3: cima
    #  colunas: parado, passo 1, parado, passo 2
    def row_vertical(base: Image.Image) -> list[Image.Image]:
        return [place(base), place(base, 1), place(base), place(base, 1)]

    right = [place(side_a), place(side_b, 1), place(side_a), place(side_b)]
    left = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in right]
    rows = [row_vertical(front), left, right, row_vertical(back)]

    sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (0, 0, 0, 0))
    for r, frames in enumerate(rows):
        for c, f in enumerate(frames):
            sheet.alpha_composite(f, (c * FRAME_W, r * FRAME_H))
    if cfg.get("walk_sheet"):
        sheet = walk_from_sheet(cfg["walk_sheet"], cycle=cfg.get("walk_cycle"), row_order=cfg.get("walk_rows"))
        if cfg.get("stable_head"):
            sheet = stable_heads(sheet, cfg["stable_head"])
    sheet.save(os.path.join(OUT, f"{name}_walk.png"))

    save_portraits_and_full(name, cfg, src, bg)
    print(f"{name}: walk {sheet.size}")


# Personagens redesenhados por cima da prévia (formato montado): vêm de
# scripts/import_sheet.py com a referência abaixo, e não da referência antiga.
SHEET_IMPORTED = {
    "fulber": "reference/fulber_sheet_ref.png",
}


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    import sys
    only = set(sys.argv[1:])
    for n, c in WALK_ONLY.items():
        if not only or n in only:
            sheet = walk_from_sheet(c["file"], row_order=c.get("walk_rows"), white_bg=c.get("white_bg", False))
            if c.get("stable_head"):
                sheet = stable_heads(sheet, c["stable_head"])
            sheet.save(os.path.join(OUT, f"{n}_walk.png"))
            print(f"{n}: walk {sheet.size}")
    for n, c in CHARACTERS.items():
        if n in SHEET_IMPORTED:
            # arte nova importada com scripts/import_sheet.py: não sobrescrever
            if not only or n in only:
                subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "import_sheet.py"), n, SHEET_IMPORTED[n]], check=True)
            continue
        if not only or n in only:
            process(n, c)
