import sys
from PIL import Image, ImageOps
d = Image.open(sys.argv[1]).convert('RGB'); r = Image.open(sys.argv[2]).convert('RGB')
# the drawing: crop to the figure, lift the grey paper a little
d = d.crop((560, 360, 1460, 1500)); d = ImageOps.autocontrast(d, cutoff=2)
H = 720; d = d.resize((int(d.width * H / d.height), H)); 
# the render: crop round the giant
w, h = r.size; cx = w // 2; r = r.crop((cx - int(h * 0.42), int(h * 0.04), cx + int(h * 0.42), int(h * 0.98))); r = r.resize((int(r.width * H / r.height), H))
o = Image.new('RGB', (d.width + r.width + 24, H), (12, 12, 16)); o.paste(d, (0, 0)); o.paste(r, (d.width + 24, 0)); o.save(sys.argv[3]); print(o.size)
