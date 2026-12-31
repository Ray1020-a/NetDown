"""把俐方體11號（Cubic 11）縮成本站用到的字。用法：python tools/build_font.py <Cubic_11.ttf>（需要 fonttools、brotli）"""
import sys, glob
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root = Path(__file__).resolve().parent.parent/"docs"
text = "".join(open(f, encoding="utf8").read() for g in ("*.html", "js/*.js") for f in glob.glob(str(root/g)))
f = TTFont(sys.argv[1]); o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["kern"]; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]
s = subset.Subsetter(o); s.populate(text="".join(sorted(set(text)))+"0123456789"); s.subset(f)
for n in f["name"].names:  # 改作版本更名，避免和原字型混淆
    if n.nameID in (1, 4): n.string = "ND Pixel"
    if n.nameID == 6: n.string = "NDPixel"
subset.save_font(f, str(root/"font/nd-pixel.woff2"), o); print(len(f.getGlyphOrder()), "glyphs")
