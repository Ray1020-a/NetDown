"""把 jf open 粉圓縮成本站用到的字。用法：python tools/build_font.py <jf-openhuninn.ttf>（需要 fonttools、brotli）"""
import sys, glob
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root = Path(__file__).resolve().parent.parent/"docs"
text = "".join(open(f, encoding="utf8").read() for g in ("*.html", "js/*.js") for f in glob.glob(str(root/g)))
f = TTFont(sys.argv[1]); o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["kern"]; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]
s = subset.Subsetter(o); s.populate(text="".join(sorted(set(text)))+"0123456789"); s.subset(f)
for n in f["name"].names:  # OFL 保留字型名稱：改作版本必須更名
    if n.nameID in (1, 4): n.string = "ND Round"
    if n.nameID == 6: n.string = "NDRound"
subset.save_font(f, str(root/"font/nd-round.woff2"), o); print(len(f.getGlyphOrder()), "glyphs")
