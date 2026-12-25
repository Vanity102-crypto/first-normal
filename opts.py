import json,sys,subprocess
sys.path.insert(0,'/fnw')
ob=json.load(open('/fnw/in/ob.json'));nv=json.load(open('/fnw/in/nv.json'))
import re
inner=lambda s:re.sub(r'^<svg[^>]*>|</svg>$','',s)
beast=lambda i,x,y,s,c,e:f'<g transform="translate({x} {y}) scale({s})" color="{c}"><style>.gx{{fill:{e}}}</style>'+re.sub(r'^<g transform="[^"]+">','<g>',re.sub(r'^<g class="gl">','',inner(ob[i]))).split('</g>')[0]+'</g></g>'
D=nv[0][nv[0].index('<defs>'):nv[0].index('</defs>')+7]
pere=lambda x,y,s,c='#2b45a0',w=2.3:D+f'<g transform="translate({x} {y}) scale({s})" color="{c}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{inner(nv[2])}</g>'
R=lambda x,y,w,h,c,q='':f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" {q}/>'
P=lambda d,c,q='':f'<path d="{d}" fill="{c}" {q}/>'
star=lambda x,y,r,c='#fff6e0':''.join(f'<ellipse cx="{x}" cy="{y-r*.62}" rx="{r*.2}" ry="{r*.4}" fill="{c}" transform="rotate({k*45} {x} {y})"/>' for k in range(8))+f'<circle cx="{x}" cy="{y}" r="{r*.24}" fill="#f0ab2a"/>'
arch=lambda x,y,w,h,c:P(f'M{x} {y+h}V{y+w/2}A{w/2} {w/2} 0 0 1 {x+w} {y+w/2}V{y+h}Z',c)
def dummy(x,y,s,c,legs=0,tag=1): # y = floor
    sk='#f3e6c3';o=f'<g transform="translate({x} {y}) scale({s})">'
    o+=(R(-10,-42,7.5,40,sk)+R(3,-42,7.5,40,sk)+P('M-14 0h12v-6h-8zM2 0h13v-1l-5-5H2z','#14211d')) if legs else ('<ellipse rx="17" ry="4" fill="#14211d"/>'+R(-2.5,-42,5,42,sk))
    o+=P('M-20-76h8v32h-8zM12-76h8v32h-8z',c)+R(-19,-46,6,10,sk)+R(13,-46,6,10,sk)+P('M-14-78H14L12-52 18-34H-18L-12-52Z',c)+P('M2-78H14L12-52 18-34H2Z','#0000','style="fill:rgba(0,0,0,.2)"')+R(-3.5,-86,7,10,sk)+f'<ellipse cy="-94" rx="8.500" ry="11" fill="{sk}"/>'
    if tag:o+=R(5,-68,9,11,'#fff8e4')+R(7,-64,5,1.8,'#14211d')
    return o+'</g>'
rings=''.join(f'<path d="M{58} {40+i*58}q-46-14-46 6t46 12" fill="none" stroke="#efe9dc" stroke-width="9" stroke-linecap="round"/><circle cx="66" cy="{52+i*58}" r="9" fill="#17110c"/>' for i in range(9))
frieze=lambda y:R(0,y,512,74,'#132f6e')+''.join(star(43+i*85,y+37,30) for i in range(6))
bricks=''.join(R(0,y,512,4,'#17397c')+''.join(R((x*128+(64 if (y//64)%2 else 0)),y,4,64,'#17397c') for x in range(5)) for y in range(0,512,64))
O={
'ob-a':('#1c4490',bricks+arch(76,56,360,470,'#f0ab2a')+arch(104,84,304,450,'#1f9a93')+beast(0,62,124,6.0,'#fff6e0','#14211d')),
'ob-b':('#1c4490',bricks+frieze(0)+R(108,110,296,402,'#f0ab2a')+''.join(R(108+i*66,84,34,30,'#f0ab2a') for i in range(5))+arch(176,200,160,320,'#120d08')),
'ob-c':('#f0ab2a',beast(0,40,40,7.2,'#1c4490','#f0ab2a')),
'ss-a':('#2f6b57',''.join(dummy(x,452,3.5,c) for x,c in((100,'#3a6fb5'),(412,'#e0a72c')))+dummy(256,470,4.2,'#d8402b',1,0)),
'ss-b':('#1d3a45',R(40,70,432,330,'#e8dcc0','rx="34"')+R(74,102,364,266,'#3d6a62','rx="26"')+dummy(170,356,2.1,'#e0a72c')+dummy(340,356,2.1,'#d8402b',1,0)+''.join(R(74,106+i*14,364,3,'#0000','style="fill:rgba(0,0,0,.18)"') for i in range(19))+R(150,400,212,34,'#c9bb98')),
'ss-c':('#2f6b57',R(126,62,260,390,'#163a31')+R(146,82,220,370,'#f2c25a')+P('M146 452H366L470 512H42Z','#b98435')+f'<g transform="translate(256 470) scale(3.35)">'+P('M-10 0v-42h7v42zM3 0v-42h7v42zM-20-76H20V-36h-7V-60L12-52 18-34H-18L-12-52-13-60V-36h-7z','#0c1614')+R(-3.5,-86,7,10,'#0c1614')+'<ellipse cy="-94" rx="8.5" ry="11" fill="#0c1614"/></g>'),
'nv-a':('#c99a62',R(0,0,92,512,'#b98850')+R(110,40,366,432,'#fffaf0')+rings+pere(138,70,3.45,w=3.1)),
'nv-b':('#fffaf0',''.join(R(0,y,512,4,'#d8c9a6') for y in(96,176,256,336,416))+pere(116,68,2.8,w=3.4)+P('M120 330H392V356H120ZM146 356H172L160 486H134ZM340 356H366L378 486H352Z','#8a6a1e')),
'nv-c':('#2b45a0',pere(34,26,4.5,'#ffffff',w=3.2)),
}
def svg(k,s=512):
    b,a=O[k];return f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="0 0 512 512"><rect width="512" height="512" fill="{b}"/>{a}</svg>'
if __name__=='__main__':
    from playwright.sync_api import sync_playwright as S
    from PIL import Image
    with S() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512})
        c=Image.new('RGB',(1560,1080),'#999')
        for n,k in enumerate(O):
            open(f'ka/{k}.svg','w').write(svg(k));g.set_content('<body style="margin:0">'+svg(k));g.screenshot(path=f'ka/{k}.png');a=Image.open(f'ka/{k}.png').convert('RGB');X,Y=(n%3)*520,(n//3)*360
            c.paste(a.resize((340,340),1),(X,Y))
            for s,y in((96,0),(48,110),(24,170)): c.paste(a.resize((s,s),1),(X+360,Y+y))
        c.save('/tmp/z.png')
