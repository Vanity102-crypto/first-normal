import sys,re;sys.path.insert(0,'/fnw/tr');from rec import R;from PIL import Image,ImageDraw;import io
s=open('/fnw/fn/kemetropolis/play/index.html').read();L=sorted(set(re.findall(r'\.go\([^)]{0,24}?["\']([A-Z][A-Za-z]*)["\']',s)));print(len(L),L)
r=R('kemetropolis','kemetropolis/play/',w=640,h=400);N="n=>{window.KEMET_NOPAUSE=1;const G=KEMET.G;G.go(n);G.chap=null;G.cut=null;KEMET.step(8,1/30);for(let i=0;i<14&&G.scene.dialogue;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));KEMET.step(3);dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));KEMET.step(3)}G.chap=null;G.cut=null}"
o=Image.new('RGB',(8*240,((len(L)+7)//8)*150))
for i,n in enumerate(L):
    r.js(N,n);r.g.keyboard.down('d');r.skip(24);r.g.keyboard.up('d');im=Image.open(io.BytesIO(r.g.screenshot(type='jpeg'))).convert('RGB').resize((236,147));ImageDraw.Draw(im).text((4,2),n,fill='#fff',stroke_width=2,stroke_fill='#000');o.paste(im,(i%8*240,i//8*150))
o.save('/tmp/zz.png');r.end()
