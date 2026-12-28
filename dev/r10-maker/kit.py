# packs the pictures kit.mjs took: python3 kit.py OUTDIR
import sys, glob, os; from PIL import Image
to = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../stillfall/play/pics/kit'); os.makedirs(to, exist_ok=True); n = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    p = os.path.join(to, os.path.basename(f)[:-4] + '.webp'); Image.open(f).convert('RGB').resize((240, 160), Image.LANCZOS).save(p, quality=78, method=6); n += os.path.getsize(p)
print(n // 1024, 'kB')
