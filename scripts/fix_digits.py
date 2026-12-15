"""Redesenha o "5" (parecia um S) e o "2" (parecia um Z/S) da Pixelify Sans e
gera fontes só com esses caracteres. O CSS registra essas fontes como
"Pixelify Sans" com unicode-range U+0032, U+0035, então só eles mudam; o
resto da fonte é a original."""
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset
from shapely.geometry import box
from shapely.ops import unary_union
from shapely.geometry.polygon import orient

SRC = "node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-{w}-normal.woff2"
OUT = "src/assets/fonts/pixelify-digits-{w}.woff2"

# retângulos (x0, y0, x1, y1): barra de cima reta e quina viva, pra não virar S
FIVE = {
    "400": [
        (60, 540, 525, 631),   # barra de cima
        (60, 350, 151, 540),   # perna esquerda
        (60, 270, 433, 359),   # barra do meio
        (423, 78, 525, 280),   # barriga (direita)
        (151, -12, 433, 88),   # base
        (60, 78, 161, 179),    # pontinha de baixo
    ],
    "700": [
        (61, 513, 542, 638),
        (61, 331, 188, 513),
        (61, 246, 414, 381),
        (404, 74, 542, 256),
        (149, -11, 414, 125),
        (61, 74, 159, 211),
    ],
}

# 2: curva em cima, diagonal em degraus e base reta de ponta a ponta
TWO = {
    "400": [
        (151, 540, 433, 631),  # barra de cima
        (60, 440, 161, 550),   # pontinha esquerda de cima
        (423, 350, 525, 540),  # lado direito
        (333, 260, 433, 360),  # degraus da diagonal
        (242, 169, 343, 270),
        (151, 78, 252, 179),
        (60, -12, 525, 88),    # base
    ],
    "700": [
        (149, 513, 453, 638),
        (61, 416, 159, 523),
        (414, 331, 542, 552),
        (316, 236, 424, 341),
        (222, 140, 326, 246),
        (140, 100, 232, 150),
        (61, -11, 542, 110),
    ],
}

GLYPHS = {"5": FIVE, "2": TWO}

def draw(f, ch, rects):
    name = f.getBestCmap()[ord(ch)]
    shape = unary_union([box(*r) for r in rects])
    shape = orient(shape, sign=-1.0)  # TrueType: contorno externo no sentido horário
    pen = TTGlyphPen(None)
    polys = [shape] if shape.geom_type == "Polygon" else list(shape.geoms)
    for poly in polys:
        for ring in [poly.exterior, *poly.interiors]:
            pts = list(ring.coords)[:-1]
            pen.moveTo(tuple(map(round, pts[0])))
            for p in pts[1:]:
                pen.lineTo(tuple(map(round, p)))
            pen.closePath()
    f["glyf"][name] = pen.glyph()
    f["glyf"][name].recalcBounds(f["glyf"])


for w in ("400", "700"):
    f = TTFont(SRC.format(w=w))
    for ch, table in GLYPHS.items():
        draw(f, ch, table[w])
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = []
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=[ord(c) for c in GLYPHS])
    sub.subset(f)
    f.flavor = "woff2"
    f.save(OUT.format(w=w))
    print(w, "ok")
