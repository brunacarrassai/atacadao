"""Prévia do cenário novo: Javas (barzinho/adega), no estilo do jogo.

Layout em tiles de 24 px, seguindo o desenho da Bruna (U):
  - braço esquerdo: cadeiras de praia
  - meio (parte branca de cima): a adega
  - braço direito: mesas de restaurante
  - faixa de baixo: liga os dois lados, com a entrada pela calçada
"""
import math
import random

import numpy as np
from PIL import Image, ImageDraw

T = 24
COLS, ROWS = 27, 17
M = 2  # margem em volta (tiles)
W, H = (COLS + 2 * M) * T, (ROWS + 2 * M + 1) * T
SPR = "public/assets/sprites"

random.seed(4)
img = Image.new("RGBA", (W, H), "#24331f")
d = ImageDraw.Draw(img)
O = "#2a1a12"  # contorno


def rect(x, y, w, h, c):
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)


def box(x, y, w, h, fill, line=O):
    rect(x, y, w, h, line)
    rect(x + 1, y + 1, w - 2, h - 2, fill)


def tx(c):
    return (c + M) * T


def ty(r):
    return (r + M) * T


# ---------------------------------------------------------------- piso / layout
def in_layout(c, r):
    if 0 <= c <= 8:
        return 1 <= r <= 16
    if 9 <= c <= 16:
        return 11 <= r <= 16
    if 17 <= c <= 26:
        return 0 <= r <= 16
    return False


# grama de fora, com tufos
for y in range(0, H, 4):
    for x in range(0, W, 4):
        if random.random() < 0.06:
            rect(x, y, 2, 2, random.choice(["#2f4428", "#1c2a18", "#38522f"]))

# calçada e rua embaixo
street_y = ty(ROWS) + T // 2
rect(0, ty(ROWS), W, T // 2, "#9a9488")
for x in range(0, W, 12):
    rect(x, ty(ROWS), 1, T // 2, "#86806f")
rect(0, street_y, W, H - street_y, "#34343a")
rect(0, street_y, W, 2, "#6a6a70")
for x in range(8, W, 48):
    rect(x, street_y + 22, 24, 3, "#d8c060")

for r in range(ROWS):
    for c in range(COLS):
        if not in_layout(c, r):
            continue
        x, y = tx(c), ty(r)
        # lajotas brancas em todo o piso
        rect(x, y, T, T, "#efefea" if (r + c) % 2 else "#e7e7e1")
        rect(x, y, T, 1, "#c4c4bc")
        rect(x, y, 1, T, "#c4c4bc")
        if random.random() < 0.15:
            rect(x + random.randint(4, 18), y + random.randint(4, 18), 2, 1, "#d6d6ce")

# cerca de madeira em volta do layout (menos a entrada embaixo)
def fence_h(x0, x1, y):
    for x in range(x0, x1, 6):
        box(x, y - 14, 6, 16, "#8a5a32")
        rect(x + 2, y - 13, 2, 2, "#a8743e")
    rect(x0, y - 9, x1 - x0, 3, "#6a4426")


def fence_v(x, y0, y1):
    for y in range(y0, y1, 8):
        box(x - 3, y, 6, 9, "#8a5a32")
    rect(x - 1, y0, 2, y1 - y0, "#6a4426")


fence_v(tx(0) - 3, ty(1), ty(17))
fence_v(tx(27) + 2, ty(0), ty(17))
# degrau entre a frente do bar (mais baixa) e o lado das mesas (mais alto)
sx_, sy0, sy1 = tx(17), ty(11), ty(17)
rect(sx_ - 6, sy0, 6, sy1 - sy0, "#cfcfc6")   # sombra no piso de baixo
rect(sx_ - 3, sy0, 3, sy1 - sy0, "#a8a89e")   # face do degrau
rect(sx_ - 1, sy0, 1, sy1 - sy0, "#6e6e66")   # quina
rect(sx_, sy0, 2, sy1 - sy0, "#ffffff")        # borda clara do degrau
for yy in range(sy0 + 2, sy1, 12):
    rect(sx_ - 3, yy, 3, 1, "#8e8e86")          # juntas do degrau

# cantinho do karaokê (frente do bar, à esquerda): TV no pedestal, caixa de som e microfone
kx, ky = tx(9) + 4, ty(13) + 2
rect(kx + 10, ky + 20, 4, 14, "#2a2a30")            # pé da TV
rect(kx + 2, ky + 32, 20, 3, "#1a1a20")
box(kx - 2, ky, 28, 21, "#1a1a20")                  # TV
rect(kx, ky + 2, 24, 17, "#2a4a8a")
rect(kx + 3, ky + 6, 18, 2, "#ffd23a")              # letra na tela
rect(kx + 5, ky + 11, 14, 2, "#ffffff")
rect(kx + 1, ky + 3, 22, 1, "#4a7ad0")
box(kx + 30, ky + 6, 13, 26, "#1a1a20")             # caixa de som
d.ellipse([kx + 32, ky + 9, kx + 40, ky + 17], fill="#30303a", outline="#0a0a0c")
d.ellipse([kx + 31, ky + 18, kx + 41, ky + 28], fill="#30303a", outline="#0a0a0c")
rect(kx + 50, ky + 8, 2, 26, "#3a3a44")             # pedestal do microfone
rect(kx + 46, ky + 33, 10, 2, "#2a2a30")
d.ellipse([kx + 48, ky + 3, kx + 54, ky + 10], fill="#9a9aa8", outline="#2a2a30")

# vasos com plantas nos cantos
for (c, r) in [(0, 1), (26, 0), (8, 16), (18, 16)]:
    x, y = tx(c) + 4, ty(r) + 2
    box(x + 2, y + 10, 12, 10, "#b05a3a")
    for k in range(7):
        a = k / 7 * math.pi * 2
        rect(int(x + 8 + math.cos(a) * 6) - 2, int(y + 8 + math.sin(a) * 5) - 2, 5, 5, "#3a7a3a")
    rect(x + 6, y + 4, 4, 4, "#5aa04a")

# ---------------------------------------------------------------- a adega (meio)
ax0, ax1 = tx(9), tx(17)
roof_top, face_top, ground = ty(0) - 10, ty(7), ty(11)
# telhado de zinco (visto de cima)
rect(ax0 - 4, roof_top, ax1 - ax0 + 8, face_top - roof_top, O)
for x in range(ax0 - 3, ax1 + 3, 6):
    rect(x, roof_top + 1, 4, face_top - roof_top - 2, "#7f8e9a")
    rect(x + 4, roof_top + 1, 2, face_top - roof_top - 2, "#5f6d78")
rect(ax0 - 4, face_top - 6, ax1 - ax0 + 8, 6, "#4a5560")
# fachada pintada
rect(ax0, face_top, ax1 - ax0, ground - face_top, O)
rect(ax0 + 1, face_top + 1, ax1 - ax0 - 2, ground - face_top - 2, "#2f6a5a")
for y in range(face_top + 4, ground, 8):
    rect(ax0 + 1, y, ax1 - ax0 - 2, 1, "#285a4c")

# letreiro "JAVAS" + "ADEGA" em letras de pixel
FONT = {
    "J": ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "V": ["10001", "10001", "10001", "10001", "01010", "01010", "00100"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "D": ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    "G": ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
}


def word(text, x, y, s, color, shadow):
    for i, ch in enumerate(text):
        for j, row in enumerate(FONT[ch]):
            for k, bit in enumerate(row):
                if bit == "1":
                    rect(x + (i * 6 + k) * s + s // 2, y + j * s + s // 2, s, s, shadow)
                    rect(x + (i * 6 + k) * s, y + j * s, s, s, color)


# ---------------------------------------------------------------- paredes pretas com desenhos
WALL_H = 38


def black_wall(x0, x1, base):
    top = base - WALL_H
    rect(x0, top - 4, x1 - x0, 4, "#3a3a40")      # topo do muro
    rect(x0, top, x1 - x0, WALL_H, "#141418")
    rect(x0, base - 3, x1 - x0, 3, "#0a0a0c")       # rodapé
    for xx in range(x0, x1, 24):
        rect(xx, top, 1, WALL_H - 3, "#1c1c22")      # emendas sutis
    return top


def heart(x, y, c):
    for dy, row in enumerate(["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]):
        for dx, b in enumerate(row):
            if b == "1":
                rect(x + dx * 2, y + dy * 2, 2, 2, c)


def star(x, y, c):
    for dy, row in enumerate(["0001000", "0001000", "1111111", "0111110", "0011100", "0110110", "1100011"]):
        for dx, b in enumerate(row):
            if b == "1":
                rect(x + dx * 2, y + dy * 2, 2, 2, c)


def smile(x, y, c):
    d.ellipse([x, y, x + 18, y + 18], outline=c, width=2)
    rect(x + 5, y + 5, 2, 3, c)
    rect(x + 11, y + 5, 2, 3, c)
    d.arc([x + 4, y + 5, x + 14, y + 14], 20, 160, fill=c, width=2)


def mug(x, y):
    rect(x, y + 4, 10, 12, "#f0a820")
    rect(x + 10, y + 7, 3, 2, "#f0a820")
    rect(x + 12, y + 7, 2, 7, "#f0a820")
    rect(x + 10, y + 12, 3, 2, "#f0a820")
    rect(x - 1, y, 12, 5, "#ffffff")
    rect(x + 2, y + 7, 2, 6, "#ffd870")


def note(x, y, c):
    rect(x + 4, y, 2, 10, c)
    rect(x + 4, y, 6, 2, c)
    rect(x + 8, y, 2, 8, c)
    rect(x, y + 9, 6, 4, c)
    rect(x + 6, y + 7, 4, 3, c)


def bolt(x, y, c):
    for i, (dx, w) in enumerate([(6, 4), (4, 4), (2, 4), (0, 10), (4, 4), (2, 4), (0, 4)]):
        rect(x + dx, y + i * 3, w, 3, c)


def squiggle(x, y, w, c):
    for i in range(w):
        rect(x + i, y + int(math.sin(i / 3) * 2), 1, 2, c)


# muro da esquerda
lt = black_wall(tx(0) - 6, tx(9), ty(1))
note(tx(0) + 10, lt + 12, "#ff4fa8")
heart(tx(0) + 34, lt + 10, "#ff3a4a")
bolt(tx(0) + 60, lt + 10, "#4ad8ff")
mug(tx(0) + 84, lt + 12)
squiggle(tx(0) + 106, lt + 20, 22, "#4ad8ff")
star(tx(0) + 136, lt + 11, "#ffd23a")
heart(tx(0) + 162, lt + 10, "#ff4fa8")
smile(tx(0) + 188, lt + 9, "#7aff6a")

# muro da direita
rt = black_wall(tx(17), tx(27) + 6, ty(0))
note(tx(17) + 8, rt + 12, "#4ad8ff")
bolt(tx(17) + 26, rt + 10, "#ffd23a")
word("JAVAS", tx(17) + 46, rt + 10, 2, "#7aff6a", "#145a10")
heart(tx(17) + 112, rt + 10, "#ff4fa8")
squiggle(tx(17) + 132, rt + 14, 26, "#ff8a3a")
squiggle(tx(17) + 132, rt + 22, 26, "#ff8a3a")
mug(tx(17) + 166, rt + 12)
star(tx(17) + 188, rt + 11, "#ff3a4a")
smile(tx(17) + 210, rt + 9, "#4ad8ff")
note(tx(17) + 234, rt + 12, "#ffd23a")

# letreiro só com "JAVAS", maior
sign_w, sign_h = 5 * 6 * 4 + 12, 7 * 4 + 14
sx, sy = (ax0 + ax1) // 2 - sign_w // 2, face_top + 6
# placa com o logo do Java's Beer (imagem enviada pela Bruna), em pixel
logo = Image.open("reference/javas_logo_ref.png").convert("RGB")
LH = 100
LW = round(logo.width * LH / logo.height)
logo = logo.resize((LW, LH), Image.LANCZOS).quantize(colors=28, dither=Image.NONE).convert("RGBA")
lx = (ax0 + ax1) // 2 - LW // 2
ly = face_top + sign_h + 6 - LH
box(lx - 3, ly - 3, LW + 6, LH + 6, "#0e0a08")
rect(lx - 1, ly - 1, LW + 2, 1, "#c8a020")
rect(lx - 1, ly + LH, LW + 2, 1, "#c8a020")
rect(lx - 1, ly - 1, 1, LH + 2, "#c8a020")
rect(lx + LW, ly - 1, 1, LH + 2, "#c8a020")
img.paste(logo, (lx, ly))

# janelão do balcão com prateleiras de garrafas
wx0, wy0, wx1 = ax0 + 14, face_top + sign_h + 10, ax1 - 14
box(wx0, wy0, wx1 - wx0, ground - wy0 - 4, "#3a2a20")
bottle_cols = ["#3a7a3a", "#7a2a2a", "#c8a040", "#d8d8e8", "#2a4a7a", "#a85a20", "#5a2a5a"]
for shelf_y in (wy0 + 4, wy0 + 17):
    rect(wx0 + 2, shelf_y + 10, wx1 - wx0 - 4, 2, "#8a5a32")
    x = wx0 + 4
    while x < wx1 - 6:
        c = random.choice(bottle_cols)
        h = random.randint(7, 10)
        rect(x, shelf_y + 10 - h, 3, h, c)
        rect(x + 1, shelf_y + 10 - h - 2, 1, 2, c)
        rect(x, shelf_y + 10 - h + 2, 1, 2, "#ffffff")
        x += 5
# balcão
rect(ax0 + 8, ground - 12, ax1 - ax0 - 16, 12, O)
rect(ax0 + 9, ground - 11, ax1 - ax0 - 18, 4, "#c89a5a")
rect(ax0 + 9, ground - 7, ax1 - ax0 - 18, 6, "#8a5a32")
for x in range(ax0 + 16, ax1 - 16, 14):
    box(x, ground - 18, 5, 7, "#e8e0c8")  # copos/garrafas no balcão
# geladeiras de cerveja nas laterais da fachada
for fx in (ax0 + 1, ax1 - 13):
    box(fx, wy0 - 6, 12, ground - wy0 + 4, "#dfe6ea")
    rect(fx + 2, wy0 - 3, 8, ground - wy0 - 6, "#7ab0d0")
    for yy in range(wy0, ground - 6, 6):
        rect(fx + 3, yy, 6, 2, random.choice(["#c8a040", "#a85a20", "#3a7a3a"]))

# ---------------------------------------------------------------- lado esquerdo: cadeiras de praia
def emblem(cx, cy):
    """Selo de cerveja: caneca de chope com espuma."""
    # caneca (vidro âmbar)
    rect(cx - 4, cy - 2, 7, 7, "#5a3a08")
    rect(cx - 3, cy - 1, 5, 5, "#f0a820")
    rect(cx - 2, cy, 1, 3, "#ffd870")
    # alça
    rect(cx + 3, cy - 1, 2, 1, "#5a3a08")
    rect(cx + 4, cy, 1, 3, "#5a3a08")
    rect(cx + 3, cy + 3, 2, 1, "#5a3a08")
    # espuma transbordando
    rect(cx - 4, cy - 4, 7, 2, "#ffffff")
    rect(cx - 3, cy - 5, 2, 1, "#ffffff")
    rect(cx, cy - 5, 2, 1, "#ffffff")
    rect(cx - 4, cy - 2, 1, 2, "#ffffff")


def beach_chair(x, y, stripe, face):
    """Cadeira de praia de lona verde com o selo do Javas."""
    G, GD = "#1f9a3c", "#16732c"
    if face == "up":
        box(x, y, 18, 18, G)
        rect(x + 1, y + 1, 16, 2, GD)
        emblem(x + 9, y + 9)
        rect(x + 1, y + 18, 2, 6, "#707078")
        rect(x + 15, y + 18, 2, 6, "#707078")
        return
    box(x + 1, y, 16, 13, G)
    rect(x + 2, y + 1, 14, 2, GD)
    emblem(x + 9, y + 7)
    box(x, y + 12, 18, 7, G)
    rect(x + 1, y + 13, 16, 1, GD)
    rect(x - 1, y + 10, 3, 2, "#909098")
    rect(x + 16, y + 10, 3, 2, "#909098")
    rect(x + 1, y + 19, 2, 5, "#707078")
    rect(x + 15, y + 19, 2, 5, "#707078")


def umbrella(cx, cy, r, a, b):
    for k in range(12):
        ang0 = k / 12 * math.pi * 2
        ang1 = (k + 1) / 12 * math.pi * 2
        d.polygon([(cx, cy), (cx + math.cos(ang0) * r, cy + math.sin(ang0) * r), (cx + math.cos(ang1) * r, cy + math.sin(ang1) * r)], fill=a if k % 2 else b)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=O)
    rect(cx - 2, cy - 2, 4, 4, O)


def cooler(x, y):
    box(x, y, 18, 13, "#f2f2f2")
    rect(x + 1, y + 1, 16, 3, "#d8d8d8")
    rect(x + 6, y - 2, 6, 2, O)


# duas rodas de cadeiras, cada uma em volta de um isopor, com guarda-sol
def chair_circle(c, r, cols):
    cx, cy = tx(c), ty(r)
    beach_chair(cx - 30, cy - 30, cols[0], "down")
    beach_chair(cx + 12, cy - 30, cols[1], "down")
    beach_chair(cx - 40, cy + 6, cols[2], "down")
    beach_chair(cx + 22, cy + 6, cols[3], "down")
    beach_chair(cx - 9, cy + 22, cols[4], "up")
    cooler(cx - 9, cy)


chair_circle(4, 4, ["#2a7ad8", "#d8402a", "#e8b030", "#3aa04a", "#7a4ab0"])
chair_circle(4, 11, ["#d8402a", "#3aa04a", "#2a7ad8", "#e8b030", "#d8402a"])
# sem guarda-sol (pedido da Bruna)

# ---------------------------------------------------------------- lado direito: mesas de restaurante
def plastic_chair(x, y, back_up=True):
    """Cadeira de plástico vermelha de bar."""
    if back_up:
        box(x, y, 14, 8, "#c8302a")          # encosto
        rect(x + 2, y + 2, 10, 2, "#e85a4a")
        box(x - 1, y + 7, 16, 6, "#b02820")  # assento
    else:
        box(x - 1, y, 16, 6, "#b02820")
        box(x, y + 5, 14, 8, "#c8302a")
        rect(x + 2, y + 7, 10, 2, "#e85a4a")
    rect(x, y + 13, 2, 4, "#8a1a14")
    rect(x + 12, y + 13, 2, 4, "#8a1a14")


def table(cx, cy):
    plastic_chair(cx - 18, cy - 26)
    plastic_chair(cx + 4, cy - 26)
    box(cx - 22, cy - 10, 44, 20, "#e8c030")  # mesa de plástico amarela
    rect(cx - 21, cy - 9, 42, 4, "#f8e070")
    rect(cx - 20, cy + 10, 3, 6, "#a8801a")
    rect(cx + 17, cy + 10, 3, 6, "#a8801a")
    for (bx, by) in [(-14, -6), (-6, -8), (6, -6), (13, -4)]:
        rect(cx + bx, cy + by - 4, 4, 10, random.choice(["#7a4a20", "#3a7a3a", "#c8a040", "#d8d8e8"]))
        rect(cx + bx + 1, cy + by - 6, 2, 2, "#2a1a12")
        rect(cx + bx, cy + by - 3, 1, 3, "#ffffff")
    rect(cx - 2, cy - 2, 5, 6, "#f2f2f2")
    plastic_chair(cx - 18, cy + 14, back_up=False)
    plastic_chair(cx + 4, cy + 14, back_up=False)


for c, r in [(19, 2), (19, 7), (19, 12)]:
    table(tx(c) + 12, ty(r) + 12)

# mesa de sinuca no canto de baixo do lado direito
def pool_table(x, y, w=92, h=50):
    rect(x + 3, y + h, w - 6, 5, "#00000055")  # sombra
    box(x, y, w, h, "#6a3a1e")                 # madeira
    rect(x + 1, y + 1, w - 2, 3, "#8a5a32")
    box(x + 6, y + 6, w - 12, h - 12, "#1f7a4a")  # feltro verde
    rect(x + 7, y + 7, w - 14, 2, "#2a9a5c")
    for px, py in [(x + 5, y + 5), (x + w // 2 - 2, y + 4), (x + w - 9, y + 5),
                   (x + 5, y + h - 9), (x + w // 2 - 2, y + h - 8), (x + w - 9, y + h - 9)]:
        rect(px, py, 4, 4, "#120a06")          # caçapas
    # bolas no triângulo + bola branca
    cols = ["#e8c030", "#2a5ad8", "#d8402a", "#7a3aa0", "#e87a2a", "#2a8a4a", "#8a1a1a", "#1a1a1a", "#e8c030", "#2a5ad8"]
    k = 0
    for colx in range(4):
        for i in range(colx + 1):
            bx = x + w - 30 + colx * 4
            by = y + h // 2 - colx * 2 + i * 4 - 2
            rect(bx, by, 3, 3, cols[k % len(cols)])
            k += 1
    rect(x + 22, y + h // 2 - 1, 3, 3, "#f8f8f0")
    # taco em cima da mesa
    d.line([(x + 10, y + h // 2 + 8), (x + 21, y + h // 2 + 1)], fill="#c89a5a", width=2)
    for lx in (x + 4, x + w - 8):
        rect(lx, y + h, 4, 6, "#4a2a14")       # pés


pool_table(tx(22) + 2, ty(4) + 12)
pool_table(tx(22) + 2, ty(8) + 20)
# suporte de tacos encostado na cerca
for k in range(4):
    rect(tx(26) + 4 + k * 4, ty(13) + 6, 2, 30, "#c89a5a")
    rect(tx(26) + 4 + k * 4, ty(13) + 6, 2, 3, "#2a5ad8")
box(tx(26) + 2, ty(13) + 30, 18, 6, "#6a3a1e")


# ---------------------------------------------------------------- personagens pra dar escala
def sprite(name, c, r, frame=0, dx=0):
    sheet = Image.open(f"{SPR}/{name}_walk.png").convert("RGBA")
    fr = sheet.crop((frame * 24, 0, frame * 24 + 24, 48))
    x, y = tx(c) + dx, ty(r) + T - 48
    d.ellipse([x + 4, y + 43, x + 20, y + 49], fill="#00000055")
    img.alpha_composite(fr, (x, y))


import os
GAME = os.environ.get("MODE") == "game"
OUT = "public/assets/tilesets"
if GAME:
    img.save(f"{OUT}/javas_bg.png")
if not GAME:
  sprite("vivi", 12, 15)
  sprite("fulber", 6, 6, dx=4)
  sprite("tito", 1, 13, dx=-2)
  sprite("dorval", 19, 10, dx=4)
  sprite("bruna", 20, 10, dx=8)
  sprite("ana", 26, 7, dx=-2)
  sprite("keila", 21, 5, dx=6)
  sprite("alano", 15, 15)

# ---------------------------------------------------------------- noite de sexta: varal de lâmpadas e luz quente
arr = np.asarray(img).astype(np.float32)
arr[..., :3] *= np.array([0.5, 0.5, 0.66])  # noite
glow = np.zeros(arr.shape[:2], np.float32)
yy, xx = np.mgrid[0 : arr.shape[0], 0 : arr.shape[1]]
bulbs = []


def string_lights(x0, y0, x1, y1, n, sag=10):
    for i in range(n + 1):
        t = i / n
        bulbs.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + math.sin(t * math.pi) * sag))


string_lights(tx(0) + 4, ty(2), tx(9) - 4, ty(2), 7)
string_lights(tx(0) + 4, ty(9), tx(9) - 4, ty(9), 7)
string_lights(tx(17) + 4, ty(4) + 6, tx(27) - 4, ty(4) + 6, 8)
string_lights(tx(17) + 4, ty(12) + 6, tx(27) - 4, ty(12) + 6, 8)
string_lights(tx(9), ty(12) + 12, tx(17), ty(12) + 12, 6, 6)
for bx, by in bulbs:
    glow += 0.55 * np.exp(-((xx - bx) ** 2 + (yy - by) ** 2) / (2 * 30**2))
# letreiro e balcão também iluminam
glow += 0.9 * np.exp(-((xx - (ax0 + ax1) / 2) ** 2 + (yy - (face_top - 4)) ** 2) / (2 * 70**2))
glow += 0.7 * np.exp(-((xx - (ax0 + ax1) / 2) ** 2 + (yy - (ground + 20)) ** 2) / (2 * 55**2))
for gy in (ty(4) + 37, ty(8) + 45):
    glow += 0.7 * np.exp(-((xx - (tx(22) + 48)) ** 2 + (yy - gy) ** 2) / (2 * 40**2))
glow = np.clip(glow, 0, 1.0)
if GAME:
    gl = np.zeros(arr.shape, np.uint8)
    gl[..., :3] = np.clip(glow[..., None] * np.array([1.0, 0.78, 0.45]) * 95, 0, 255).astype(np.uint8)
    gl[..., 3] = 255
    Image.fromarray(gl, "RGBA").save(f"{OUT}/javas_glow.png")
    img = Image.new("RGBA", img.size, (0, 0, 0, 0))
warm = np.array([1.0, 0.78, 0.45])
arr[..., :3] = arr[..., :3] * (1 + glow[..., None] * 0.75) + glow[..., None] * warm * 16
arr = np.clip(arr, 0, 255).astype(np.uint8)
if not GAME:
    img = Image.fromarray(arr, "RGBA")
d = ImageDraw.Draw(img)
# fio e lâmpadas por cima da luz
prev = None
for i, (bx, by) in enumerate(bulbs):
    if prev and abs(prev[0] - bx) < 60:
        d.line([prev, (bx, by)], fill="#1a1410", width=1)
    prev = (bx, by)
for bx, by in bulbs:
    d.rectangle([bx - 1, by, bx + 1, by + 3], fill="#fff2a0")
    d.point((bx, by - 1), fill="#1a1410")

if GAME:
    img.save(f"{OUT}/javas_lights.png")
    raise SystemExit
img = img.resize((W * 2, H * 2), Image.NEAREST)
img.save("docs/javas.png")
print(img.size)
