import sys;sys.path.insert(0,'/fnw/tr');from rec import R
# somebody who does the card right in the light and gets out just before the bar is full
J="""()=>{document.querySelector('#st').click();const L=[],rm=ROOMS[0],b=body(rm,12);let k=0,mv=[];for(let t=0;t<270;t++){let a=t%2?(k=(k+1)%8):k;mv.push(a);move(rm,b,a,t)}const D=lessons(rm,12,mv,1);for(let e=0;e<14;e++)S.net.learn(D.concat(workers(3,270,0)),.004);
window.lit=(n,c)=>{S.score=[0,340,780,1310][n];S.jobs=[0,4,1,0];S.pay=c;begin(n);for(let i=0;i<S.B.length;i++)if(S.B[i].src==='bot')S.B[i].style=i%5<3?1:0;const m=S.me,l=S.lights[0];m.x=m.px=820;m.y=m.py=400;l.wait=0;l.tx=m.x+20;l.ty=m.y+10;l.x=l.tx-150;l.y=l.ty-250;l.stay=0};lit(1,190);
let m={};window.R=setInterval(()=>{if(mode!=='play')return;const b=S.me,p=b.J.p,l=S.lights[0];if(b.lit&&b.meter<5.6){l.tx=b.x+20;l.ty=b.y+10}let a;if(b.lit&&p&&(b.cool=b.meter>5.6?1:b.meter<1?0:b.cool)){a=0;for(let i=1;i<9;i++)if(p[i]>p[a])a=i}else a=habit(S.job.k,S.rm,b,S.t,m);joy=a==8?null:{on:1,x:DX[a]*50,y:DY[a]*50,sx:-99,sy:-99}},160)}"""
r=R('model-citizen','model-citizen/play/',w=960,h=600);r.css('#tip,#ban{display:none!important}');r.js(J);r.live(700);r.open('a');r.go(130);r.close()
for i in range(1,4):
    r.js("i=>lit(i,200)",i);r.live(900);r.open(f'room{i}');r.go(64);r.close()
r.end()
