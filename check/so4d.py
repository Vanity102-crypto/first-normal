import sys,base64;from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
BOT="""(from)=>{const g=game,[dx,dz]=[g.at2(1,0)[0],g.at2(1,0)[1]],U=(x,z)=>[x*dx+z*dz,-x*dz+z*dx];const C=g.COURSE4.slice(0,14).map(c=>[c[0],c[1]]);C.push([126,0]);
g.setMode('play');g.begin();g.chap=4;g.you.told=0;g.becomeShadow(from);const Y=g.you;let t=0,deaths=0,was=0,why={},log=[],i=0,wait=0;
const steer=(tu,tv,leap)=>{const[u,v]=U(Y.x,Y.z);const a=Math.atan2(tv-v,tu-u),d=Math.hypot(tu-u,tv-v),K=[];g.view(Math.atan2(dx,dz)+Math.PI,.56);if(d>.3){const c=Math.cos(a),s=Math.sin(a);if(c>.38)K.push('KeyW');if(c<-.38)K.push('KeyS');if(s>.38)K.push('KeyD');if(s<-.38)K.push('KeyA')}for(const k of['KeyW','KeyA','KeyS','KeyD'])g.keys[k]=K.includes(k)?1:0;const ks=K.join();if(leap&&Y.ready&&Y.leap<=0&&ks===g.__k){g.__n=(g.__n||0)+1;if(g.__n>3)g.action()}else g.__n=0;g.__k=ks;return d};
while(t<240&&g.story.stage==='yours'){t+=1/60;if(Y.snap>0){if(!was){deaths++;const h=document.getElementById('hint').textContent;why[h+' '+i]=(why[h+' '+i]||0)+1}was=1;g.step(1/60);continue}was=0;
 if(!Y.loose){for(const k in g.keys)g.keys[k]=0;const c=g.SPOT4[g.check];let b=0,bd=99;C.forEach((p,j)=>{const d=Math.hypot(p[0]-c[0]+3,p[1]-c[1]);if(d<bd){bd=d;b=j}});i=b;const A=g.sunA,h=[C[i][0]+2.8*Math.cos(A),C[i][1]+2.8*Math.sin(A)];if((wait+=1/60)>.7&&Math.cos(A)>.7){g.action();wait=0}g.step(1/60);continue}
 const[u,v]=U(Y.x,Y.z),A=g.sunA,H=[Math.cos(A),Math.sin(A)];for(let j=i+1;j<C.length;j++){const p=C[j];const q=(u-p[0])*H[0]+(v-p[1])*H[1],w=Math.abs(-(u-p[0])*H[1]+(v-p[1])*H[0]);if(Y.hidden&&q>.2&&q<9&&w<1.2)i=j}
 const n=C[i+1];if(!n)break;const c=C[i],ph=Math.atan2(n[1]-c[1],n[0]-c[0]);let df=((A-ph+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const r=(u-c[0])*H[0]+(v-c[1])*H[1];
 if(!Y.hidden&&g.__go!==i&&r>5.4)g.__go=i;if(Y.hidden&&g.__go===i&&r<5)g.__go=-1;if(g.__go===i&&!Y.hidden){const q=(u-n[0])*H[0]+(v-n[1])*H[1];steer(n[0]+2.4*H[0],n[1]+2.4*H[1],Math.hypot(u-n[0],v-n[1])>3.4)}else if(i===13||df>-.55&&df<.35){if(r>5.4)steer(n[0]+(i===13?0:1.8*H[0]),n[1]+(i===13?0:1.8*H[1]),true);else steer(c[0]+6.2*H[0],c[1]+6.2*H[1])}else steer(c[0]+3.2*H[0],c[1]+3.2*H[1]);
 if(deaths<2&&Math.floor(t*4)!==Math.floor((t-1/60)*4))log.push([+t.toFixed(1),i,+A.toFixed(2),+u.toFixed(1),+v.toFixed(1),+r.toFixed(1),Y.hidden?1:0,+Y.breath.toFixed(1),+df.toFixed(2)].join(' '));
 g.step(1/60)}
return[log.slice(0,40).join(' | '),g.story.stage,Math.round(t),deaths,g.check,i,why,g.sunA]}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    if len(sys.argv)>1:
        g=op(b,1280,800);g.set_default_timeout(110000);g.evaluate("game.setMode('play');game.begin();game.chap=4;game.becomeShadow(0);__s(60)")
        from PIL import Image
        import io
        o=Image.new('RGB',(1290,810))
        for i in range(4):
            g.evaluate("(a)=>{const i=a*2+1,c=game.COURSE4[i];if(!game.you.loose)game.action();const A=game.sunA,p=game.at2(c[0]+3.4*Math.cos(A),c[1]+3.4*Math.sin(A));game.you.x=p[0];game.you.z=p[1];game.you.breath=1;__s(90)}",i);d=g.evaluate("()=>{game.draw();return document.getElementById('c').toDataURL('image/png')}");o.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((640,400)),(i%2*645,i//2*405))
        o.save('/tmp/so4.png')
    else:
        g=op(b,300,200);g.set_default_timeout(115000);print(g.evaluate(f"({BOT})(0)"))
