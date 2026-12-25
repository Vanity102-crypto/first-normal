from playwright.sync_api import sync_playwright as S
J=open('/fnw/bl/creature.js').read()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1600,'height':1000});g.on('pageerror',lambda e:print('ERR',e))
    g.set_content('<body style="margin:0;background:#fbf6ea"><canvas id=c width=1600 height=1000></canvas><script>'+J+"""
const g=c.getContext('2d'),R=RNG(4);g.fillStyle='#fbf6ea';g.fillRect(0,0,1600,1000);let L=[];for(let i=0;i<10;i++){let a=born(R),b=born(R);for(let k=0;k<i;k++)a=breed(a,b,R);L.push(a)}
let x=30;L.forEach((q,i)=>{x+=RAD[i]*1.25;creature(g,x,230-RAD[i]*.2,RAD[i],q,{size:i,feet:1,look:[.3,.5]});x+=RAD[i]*1.25});
for(let j=0;j<3;j++)for(let i=0;i<9;i++){let a=born(R);if(j==2&&i>5)a.eyes=2;creature(g,95+i*175,460+j*185,58,a,{size:(i+j*4)%10,feet:1,look:[Math.cos(i),Math.sin(i)]})}
</script>""");g.wait_for_timeout(400);g.screenshot(path='/tmp/zz.png')
