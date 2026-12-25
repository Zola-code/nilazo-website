"""Makes src/fonts/nilazo-display-{300,400}.woff2 from Unbounded (SIL Open Font License).
A loses its crossbar, and B, D, P and R get a gap in the stem.
Usage: pip install fonttools skia-pathops brotli && python3 scripts/build-font.py
"""
import pathops
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont


def build(weight):
    font = TTFont(f"node_modules/@fontsource/unbounded/files/unbounded-latin-{weight}-normal.woff2")
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()

    def rect(x0, y0, x1, y1):
        path = pathops.Path()
        pen = path.getPen()
        pen.moveTo((x0, y0)); pen.lineTo((x1, y0)); pen.lineTo((x1, y1)); pen.lineTo((x0, y1)); pen.closePath()
        return path

    def replace(char, path):
        name = cmap[ord(char)]
        tt = TTGlyphPen(None)
        path.draw(Cu2QuPen(tt, 0.6))
        glyph = tt.glyph()
        glyph.recalcBounds(font["glyf"])
        font["glyf"][name] = glyph
        font["hmtx"][name] = (font["hmtx"][name][0], glyph.xMin)

    def outline(char):
        path = pathops.Path()
        glyphs[cmap[ord(char)]].draw(path.getPen(glyphSet=glyphs))
        path.simplify()
        return path

    # The crossbar is the first contour of A
    pen = DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord("A")]].draw(pen)
    end = next(i for i, (op, _) in enumerate(pen.value) if op == "closePath")
    a = pathops.Path()
    target = a.getPen()
    for op, args in pen.value[end + 1:]:
        getattr(target, op)(*args)
    a.simplify()
    cuts = {c: pathops.op(outline(c), rect(0, 498, 262, 540), pathops.PathOp.DIFFERENCE) for c in "BDPR"}
    replace("A", a)
    for c, p in cuts.items():
        replace(c, p)

    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = "NilazoDisplay" if record.nameID == 6 else "Nilazo Display"
    font.flavor = "woff2"
    font.save(f"src/fonts/nilazo-display-{weight}.woff2")


for weight in (300, 400):
    build(weight)
