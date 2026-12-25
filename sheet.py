from PIL import Image,ImageDraw,ImageFont;import json,random
S={k:f'ka/{k}.png' for k in['model-citizen','static-shift','fractal','dept-of-buttons','old-blood','extinction-run','flyting','flop-trot','terminus','the-draw','cartographers-table','one-line-world','slightly-off','spiral','school','novares']}
R='/fnw/fn/';S.update({'stillfall':R+'stillfall/img/icon.png','kemetropolis':R+'kemetropolis/img/icon.png','waterlogged':R+'waterlogged/img/icon.png','headgate':'dz/up/icon-headgate.png','perfect-crime':'dz/up/icon-perfect-crime.png','dayboat':'dz/up/icon-dayboat.png','paradollia':'dz/up/icon-paradollia.png','wedjat':'dz/up/icon-wedjat.png'})
if __name__=='__main__':
    import os;os.makedirs('vote',exist_ok=True)
    k=list(S);random.seed(4);random.shuffle(k);json.dump(k,open('vote/key.json','w'));f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
    im=Image.new('RGB',(1120,760),'#f2f2f2');d=ImageDraw.Draw(im)
    for i,x in enumerate(k):
        a=Image.open(S[x]).convert('RGB');X,Y=20+i%6*184,14+i//6*186;im.paste(a.resize((120,120),1),(X,Y));im.paste(a.resize((32,32),1),(X+126,Y+88));d.text((X,Y+126),str(i+1),fill='#111',font=f)
    im.save('vote/icons.png')
