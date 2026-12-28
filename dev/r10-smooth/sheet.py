# sheet.py OUT COLUMNS picture...: one picture of many
import sys; from PIL import Image, ImageDraw
o, c, f = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; I = [Image.open(x).convert('RGB') for x in f]; w, h = I[0].size; r = -(-len(I) // c); S = Image.new('RGB', (w * c, h * r))
for i, (p, n) in enumerate(zip(I, f)): S.paste(p.resize((w, h)), (i % c * w, i // c * h)); ImageDraw.Draw(S).text((i % c * w + 5, i // c * h + 4), n.split('/')[-1][:-4], fill=(255, 255, 0))
S.save(o)
