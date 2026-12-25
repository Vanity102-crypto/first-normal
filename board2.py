import json,sys,os
from newboards import N
from build import page
U=dict(zip(['ModelCitizen','Terminus','OldBlood','StaticShift','Novares','CartographersTable','TheDraw','Flyting','ExtinctionRun','OneLineWorld'],['80a99a7fae7fbd4d0f3fd81bfc0d8435','42bafb92fbc3408066adc823f8436eee','fdef4cf9f153fa48a496b4ae688a981d','6adcd08342809b76161136b8fd69cd8c','aba782cafcd201ad7b258c3c8e2e25f2','5b0a3b9b31cc2f540c0b65f48118f322','4cd28bf40a7ae4cbc10724aa4472d2c6','cf1b65b4eec2a23087ba985284e93dc0','4f4f3cff806e2ea61d9c68db8e19a5fb','f60dd82d214ecfeceff7d549f7d688e7']))
I=dict(zip(['model-citizen','terminus','old-blood','static-shift','novares','cartographers-table','the-draw','flyting','extinction-run','one-line-world','fractal','school','first-normal','paradollia','headgate','perfect-crime','dayboat','wedjat','stillfall','dept-of-buttons','kemetropolis','flop-trot','spiral','waterlogged'],'ced07dfb702e7b6097693314792db8be 2097d3369f405b021f3ad9c6d798b708 8842efd1206cff4c4dcfe088df77715b 4b65db34978f771cf586147aaa0d5e05 731e7484ef4a26ba5a2a45afe01165b1 9d20d85fca7cf8455e0a3c6b9da50c0d bd92022e7317b87c5e21e56005b2e310 3fc87cb1acae155d52c27212e3ea1f8b f988d5aae7ace861489a94fa4c60d992 f9b18fb15c976e3fe7dcf3b0b3e65810 1d922e35587baf08b80ca4ab3f5bf0e8 6b01db67ec5963015323e6380ef68117 da8e6fa8ba9fa3feb57487b43d008182 07dc4ab3303ef14178751eb6ccedbc12 0570379b73757635f00db1596b7fdcda d85a92d391f0a36838dcb7e1db88b165 069da62f41d7add98f18c6e4cf44a2bc 0e6b7c03c41fd4a85323c032115c1ab9 6bed3a873bf71b8b36f6d6e59eaa9be9 2266a5166809f74ceeb5207b7489e963 31314c469c973e5ecd24e2457aa9514a ca9b4364c1ae113c0c361aab7c5cad0c 8535adb2f15f45503db83ef8e081d04b c13672e4d011869872112c55f6b46099'.split()))
NM={k:n for k,_,n,*_ in N};NM.update({'fractal':'Fractal','school':'Forum','first-normal':'First Normal','paradollia':'Paradollia','headgate':'Headgate','perfect-crime':'The Perfect Crime','dayboat':'Dayboat','wedjat':'Wedjat','stillfall':'Stillfall','dept-of-buttons':'Dept. of Buttons','kemetropolis':'KEMETROPOLIS','flop-trot':'Flop Trot','spiral':'Spiral','waterlogged':'Waterlogged'})
im=lambda k,z,a='':f'<img src="/_blob/{I[k]}" alt="{a}" style="display: block; width: {z}px; height: {z}px; flex: none">'
os.makedirs('dz2/project',exist_ok=True)
def w(f,s): open('dz2/project/'+f+'.dc.html','w').write(s)
for k,f,n,v,why,cols,ty,al,ne in N:
    ch=''.join(f'<div style="display: flex; flex-direction: column; gap: 6px; width: 124px"><div style="height: 44px; background: {c}; border: 2px solid #1B1A17; box-sizing: border-box"></div><div style="font-size: 15px; line-height: 1.2">{m}<br>{c}</div></div>' for c,m in cols)
    lab=lambda t:f'<div style="font-size: 17px; font-weight: 600">{t}</div>'
    w(f,page(n,1200,880,f'''<div style="position: relative; width: 1200px; height: 880px; box-sizing: border-box; background: #FBF8F2; color: #1B1A17; font-family: Jost, Futura, sans-serif">
<img src="/_blob/{U[f]}" alt="{n}, logo and first screen" style="display: block; width: 1200px; height: 540px">
<div style="border-top: 4px solid #1B1A17; padding: 30px 40px 0; display: grid; grid-template-columns: 430px 300px 1fr; column-gap: 40px">
<div style="display: flex; flex-direction: column; gap: 10px">
<h1 style="margin: 0; font-family: 'Pixelify Sans', Jost, sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05">{n}</h1>
<div style="font-size: 18px; font-weight: 600; color: {"#A33A27" if "keep" not in v or "new" in v else "#5F594F"}">{v}</div>
<p style="margin: 0; font-size: 19px; line-height: 1.4">{why}</p>
</div>
<div style="display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: flex-end; gap: 16px">{im(k,128,n+' icon')}{im(k,56)}{im(k,28)}</div>
<div>{lab('Letters')}<div style="font-size: 18px; line-height: 1.35">{ty}</div></div>
</div>
<div style="display: flex; flex-direction: column; gap: 14px">
<div>{lab('Always')}<div style="font-size: 18px; line-height: 1.35">{al}</div></div>
<div>{lab('Never')}<div style="font-size: 18px; line-height: 1.35">{ne}</div></div>
</div>
</div>
<div style="padding: 16px 40px 0; display: flex; gap: 14px">{ch}</div>
</div>'''))
O=['first-normal','model-citizen','stillfall','static-shift','fractal','dept-of-buttons','old-blood','extinction-run','flyting','flop-trot','kemetropolis','terminus','school','the-draw','cartographers-table','novares','spiral','waterlogged','one-line-world','paradollia','headgate','perfect-crime','dayboat','wedjat']
cells=''.join(f'<div style="display: flex; flex-direction: column; gap: 12px; width: 180px">{im(k,180,NM[k]+" app icon")}<div style="display: flex; align-items: center; gap: 10px">{im(k,40)}<div style="font-size: 19px; line-height: 1.15">{NM[k]}</div></div></div>' for k in O)
w('AppIcons',page('App icons',1920,940,f'''<div style="width: 1920px; height: 940px; box-sizing: border-box; background: #1B1A17; color: #FBF8F2; font-family: Jost, Futura, sans-serif; padding: 48px 64px 0">
<h1 style="margin: 0; font-family: 'Pixelify Sans', Jost, sans-serif; font-weight: 700; font-size: 64px; line-height: 1">app icons</h1>
<div style="margin-top: 34px; display: grid; grid-template-columns: repeat(8, 180px); column-gap: 50px; row-gap: 26px">{cells}</div>
</div>'''))
