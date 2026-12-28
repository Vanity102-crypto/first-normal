# Packs the shots for the page. python3 pics.py OWN_DIR SET_DIR SET.json : OWN_DIR holds SHORE1.png and so on, SET_DIR the ones scenes.mjs asked for. Any shot that is missing from SET_DIR is left out, so delete the weak ones there.
import sys,os,json,glob
from PIL import Image
own,sett,lst=sys.argv[1:4];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../stillfall/play/');P=R+'pics/';os.makedirs(P+'set',exist_ok=True)
for f in glob.glob(P+'*.webp')+glob.glob(P+'set/*.webp'): os.remove(f)
def tone(im): return '#%02x%02x%02x'%im.resize((1,1),Image.BOX).getpixel((0,0))
O={};S=[]
for f in sorted(glob.glob(own+'/SHORE*.png')):
    im=Image.open(f).convert('RGB');k=os.path.basename(f)[:-4];O[k]=tone(im);im.resize((1600,900),Image.LANCZOS).save(P+k+'-l.webp',quality=80,method=6);im.resize((800,450),Image.LANCZOS).save(P+k+'.webp',quality=80,method=6)
for q in json.load(open(lst)):
    f=f"{sett}/{q['name']}.png"
    if not os.path.exists(f): continue
    im=Image.open(f).convert('RGB');im.resize((960,540),Image.LANCZOS).save(P+'set/'+q['name']+'.webp',quality=78,method=6);S.append([q['name'],q['look'],q['kind'],q['day'],q['tag'],tone(im)])
open(R+'js/farshots.js','w').write('// Made by dev/r8-shared/pics.py. Do not edit here. SET: file, world, kind of ground, time of day, biggest thing, colour to show while it loads\nexport const OWN = '+json.dumps(O)+';\nexport const SET = [\n'+''.join('  '+json.dumps(q)+',\n' for q in S)+'];\n')
print(len(O),len(S),sum(os.path.getsize(f) for f in glob.glob(P+'**/*.webp',recursive=True))//1024,'KB')
