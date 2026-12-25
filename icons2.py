import math,random,os,subprocess,json
from playwright.sync_api import sync_playwright as P
def R(x,y,w,h,f,e=''): return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{f}" {e}/>'
def S(d,c,w,e=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
def C(x,y,r,f,e=''): return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" {e}/>'
def F(d,f,e=''): return f'<path d="{d}" fill="{f}" {e}/>'
O={}
# TERMINUS: an owl made out of three metro lines. The stations are its eyes.
O['terminus']=R(0,0,240,240,'#FFFFFF')+S('M46 84V166L82 202H158L194 166V84','#3A66B0',20)+S('M34 38L70 74H98L120 96L142 74H170L206 38','#D8432B',20)+S('M120 96V150','#D8432B',20)+C(82,112,29,'#fff','stroke="#15120F" stroke-width="13"')+C(158,112,29,'#fff','stroke="#15120F" stroke-width="13"')+C(82,112,8,'#15120F')+C(158,112,8,'#15120F')
# Old Blood: Karpi on glazed blue brick
O['old-blood']=R(0,0,240,240,'#1c4490')+''.join(R(0,y,240,3,'#163577') for y in(40,80,120,160,200))+'<g transform="translate(14 16) scale(.885)" stroke-linejoin="round" stroke-linecap="round">'+S('M88 44C52 34 44 76 66 92M152 44C188 34 196 76 174 92','#1a1208',26)+S('M88 44C52 34 44 76 66 92M152 44C188 34 196 76 174 92','#e2783a',10)+F('M92 30H148V62C184 76 204 106 200 146C196 186 164 210 120 210C76 210 44 186 40 146C36 106 56 76 92 62Z','#e2783a','stroke="#1a1208" stroke-width="10"')+F('M41 150L60 166L80 150L100 166L120 150L140 166L160 150L180 166L199 150C195 186 164 205 120 205C76 205 45 186 41 150Z','#a8471f')+S('M41 150L60 166L80 150L100 166L120 150L140 166L160 150L180 166L199 150','#fff6e0',7)+F('M74 16H166V35H74Z','#f0ad2e','stroke="#1a1208" stroke-width="10"')+''.join(F(f'M{x-27} 122Q{x} 92 {x+27} 122Q{x} 152 {x-27} 122Z','#fff6e0','stroke="#1a1208" stroke-width="8"')+C(x,123,11,'#1a1208') for x in(85,155))+'</g>'
# Static Shift: the one that isn't staff
O['static-shift']=R(0,0,240,240,'#D8402B')+R(97,170,46,80,'#e6d2b2')+'<ellipse cx="120" cy="112" rx="74" ry="92" fill="#e6d2b2"/>'+'<ellipse cx="92" cy="104" rx="15" ry="21" fill="#111"/><ellipse cx="148" cy="104" rx="15" ry="21" fill="#111"/>'+S('M80 146Q120 190 160 146','#D8402B',11,'stroke-linecap="butt"')+F('M54 224H186V240H54Z','#3a5fa0')
# Cartographer's Table: an island being painted one square at a time
M=['..........','...ggg....','..ggggy...','.ggmggyy..','.gmmmggy..','.gggmgggy.','..ygggggy.','...yyggy..','.....yy...','..........']
pal={'g':'#6FA05A','m':'#8A6B4A','y':'#F0D58C'}
O['cartographers-table']=R(0,0,240,240,'#4F97A3')+R(0,0,240,240,'none')+''.join(R(j*24,i*24,24.4,24.4,pal[c]) for i,r in enumerate(M) for j,c in enumerate(r) if c in pal)+R(168,72,24,24,'#C8412E')+R(192,48,24,24,'#2A241B')+R(216,24,24,24,'#2A241B')+R(24,192,24,24,'#6FB0BA')+R(48,192,24,24,'#6FB0BA')+R(24,24,24,24,'#6FB0BA')
# The Draw: a house built out of the map's own colours
P5=['#8A4A0C','#BD7E2C','#E0C07C','#F2EBD6','#A8D8CE','#48A39A','#0E6A66']
H=[(0,3,[4]),(1,2,[2,4,5]),(2,1,[1,2,4,5,6]),(3,1,[0,1,None,6,5]),(4,1,[1,0,None,5,6])]
o=R(0,0,240,240,'#F4F1E6');s=40
for r,c0,cs in H:
    for k,v in enumerate(cs):
        if v is None: continue
        x=20+(c0+k-1)*s;y=20+r*s
        o+=R(x+1.5,y+1.5,s-3,s-3,P5[v])
O['the-draw']=o.replace('#F4F1E6','#FFFFFF')
# Novares: his own sigil, without the name crammed under it
def sp(cx,cy,a0,r0,r1,t,n): return 'M'+'L'.join(f'{cx+(r0+(r1-r0)*i/n)*math.cos(a0-t*2*math.pi*i/n):.2f} {cy+(r0+(r1-r0)*i/n)*math.sin(a0-t*2*math.pi*i/n):.2f}' for i in range(n+1))
dx,dy=82-86,74-49
O['novares']=R(0,0,240,240,'#D0A672')+f'<g transform="translate(-10 -4) scale(2.02)" stroke-linecap="round" stroke-linejoin="round">'+S(sp(86,49,math.atan2(dy,dx),math.hypot(dx,dy),2.4,2.45,210)+'M22 74Q52 56 82 74M22 74Q52 90 82 74','#1b120d',4.6)+C(52,74,6.6,'#8c1c10')+'</g>'
# Extinction Run: a crayon creature with something bright coming for it
O['extinction-run']=R(0,0,240,240,'#FFFDF6')+''.join(R(0,y,240,2,'#C9DBF0') for y in range(34,240,28))+R(30,0,3,240,'#F0A5A5')+'<filter id="cr" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter><g filter="url(#cr)">'+F('M52 176C44 128 70 92 112 94C150 96 172 122 190 112C206 104 214 116 204 130C190 150 186 162 184 178C182 196 164 194 160 180C144 188 114 188 100 184C98 202 78 202 76 184C62 186 54 186 52 176Z','#46A85A')+S('M62 160L94 104M76 176L122 98M104 178L146 110M134 178L168 126M160 172L186 128','#2F8644',9)+S('M52 176C44 128 70 92 112 94C150 96 172 122 190 112C206 104 214 116 204 130C190 150 186 162 184 178C182 196 164 194 160 180C144 188 114 188 100 184C98 202 78 202 76 184C62 186 54 186 52 176Z','#24221F',7)+C(86,130,17,'#fff','stroke="#24221F" stroke-width="6"')+C(90,133,7,'#24221F')+S('M66 160Q80 168 96 158','#24221F',6)+S('M214 22L176 60M196 16L168 44M224 42L186 72','#F2B705',9)+C(160,70,17,'#E8502B','stroke="#24221F" stroke-width="6"')+'</g>'
os.makedirs('ic2',exist_ok=True)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512})
    g.set_content('<script>'+open('fly/faces.js').read()+'</script>');f=g.evaluate("Faces.face('1210200','shout')")
    O['flyting']=F('M0 0H146L94 240H0Z','#A3271F')+F('M146 0H240V240H94Z','#1F4A60')+f.replace('<svg ','<svg x="22" y="30" width="214" height="301" ',1)
    for k,v in O.items():
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">{v}</svg>';open(f'ic2/{k}.svg','w').write(s)
        g.set_content('<style>*{margin:0}body>svg{width:512px;height:512px;display:block}</style>'+s);g.wait_for_timeout(150);g.screenshot(path=f'ic2/{k}.png')
from PIL import Image
im=Image.new('RGB',(1640,270),'#777')
for i,k in enumerate(O): a=Image.open(f'ic2/{k}.png').convert('RGB');im.paste(a.resize((190,190),1),(i*204+8,8));im.paste(a.resize((44,44),1),(i*204+8,208))
im.save('ic2.png')
