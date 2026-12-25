import sys;from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
BOT="""(ch,seed)=>{const g=game,L=(u,v)=>g.at2(u,v),[dx,dz]=[g.at2(1,0)[0],g.at2(1,0)[1]],U=(x,z)=>[x*dx+z*dz,-x*dz+z*dx];
g.setMode('play');g.begin();g.chap=ch;g.you.told=0;g.becomeShadow(0);g.view(Math.atan2(dx,dz)+Math.PI,.56);const Y=g.you;let t=0,deaths=0,was=0,log=[],why={};const spots=ch===2?[[7.6,0],[39.6,2.4],[75.8,-2.6],[107.6,2]]:[[7.6,0],[47.4,0],[87.4,0]];const end=[126,0];
const steer=(tu,tv,leap)=>{const[u,v]=U(Y.x,Y.z);let a=Math.atan2(tv-v,tu-u);const d=Math.hypot(tu-u,tv-v);const K=[];if(d>.25){const c=Math.cos(a),s=Math.sin(a);if(c>.38)K.push('KeyW');if(c<-.38)K.push('KeyS');if(s>.38)K.push('KeyD');if(s<-.38)K.push('KeyA')}for(const k of['KeyW','KeyA','KeyS','KeyD'])g.keys[k]=K.includes(k)?1:0;if(leap&&Y.ready&&Y.leap<=0)g.action();return d};
let wait=0,ride=null;while(t<200&&g.story.stage==='yours'){t+=1/60;g.view(Math.atan2(dx,dz)+Math.PI,.56);
 if(Y.snap>0){if(!was){deaths++;if(log.length)log.push('DEAD');const h=document.getElementById('hint').textContent;why[h]=(why[h]||0)+1}was=1;ride=null;g.step(1/60);continue}was=0;
 if(!Y.loose){steer(0,0);for(const k in g.keys)g.keys[k]=0;const[u,v]=U(Y.x,Y.z);let ok=0;if(ch===2){for(const r of g.bigs)for(const off of[11.6,12.6]){const tu=r.u+off,d=Math.hypot(tu-u,(r.u>92?g.laneV(r.u):g.laneV(tu))-v);if(tu>u-1&&d<8.5&&g.gLook<.1)ok=1}}else for(const o of g.folk){const[ou,ov]=U(o.x,o.z);if(ou>u&&Math.hypot(ou+1.7-u,ov-v)<8.4)ok=1}if((wait+=1/60)>.6&&ok){g.action();wait=0}g.step(1/60);continue}
 const[u,v]=U(Y.x,Y.z);const nxt=spots.concat([end]).find(s=>s[0]>u+1.5)||end;const dn=Math.hypot(nxt[0]-u,nxt[1]-v);
 const inS=Y.hidden,stop=ch===2&&g.gLook>.2;
 if(dn<(ch===3?14:nxt===end?12:9.5)&&!(stop&&inS)){steer(nxt[0],nxt[1],dn>3.2)}
 else if(ch===2){let b=null,bd=1e9;for(const r of g.bigs){for(const off of[11.6,12.6]){const tu=r.u+off,tv=r.u>92?g.laneV(r.u):g.laneV(tu);if(tu<u-1.5)continue;const d=Math.hypot(tu-u,tv-v);if(d<bd){bd=d;b=[tu,tv,r]}}}
  if(b&&(bd<9||(inS&&g.shadeBody2(Y.x,Y.z)))){if(stop&&inS)steer(u,v);else steer(b[0],b[1],bd>3.4&&!inS||bd>4)}else{const s=spots.filter(s=>s[0]<u+3).pop();s&&steer(s[0],s[1])}}
 else{const cur=g.shadeBody2(Y.x,Y.z);let b=null,bs=1e9;for(const o of g.folk){const[ou,ov]=U(o.x,o.z),tu=ou+1.7;const vv=(-o.dx*dz+o.dz*dx)*60;if(tu<u+1.5||tu>u+10)continue;const T=Math.max(0,(Math.hypot(tu-u,ov-v)-2)/7);const pv=ov+vv*T,d=Math.hypot(tu-u,pv-v);const s=d;if(s<bs){bs=s;b=[tu,pv]}}
  if(b&&bs<8.2)steer(b[0],b[1],bs>2.6);else if(cur){const[ou,ov]=U(cur.x,cur.z);steer(ou+1.7,ov)}else{const s=spots.filter(s=>s[0]<u+3).pop();s&&steer(s[0],s[1])}}
 if(log.length<200&&Math.floor(t*2)!==Math.floor((t-1/60)*2))log.push([+t.toFixed(1),+u.toFixed(1),+v.toFixed(1),inS?1:0,+Y.breath.toFixed(1),Y.loose?1:0,Object.keys(g.keys).filter(k=>g.keys[k]).join('')]);g.step(1/60)}
return [ch,g.story.stage,Math.round(t),deaths,g.check,why,log.filter((x,i)=>x==='DEAD'||log.slice(i,i+5).includes('DEAD')).slice(-24)]}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=op(b,300,200);g.set_default_timeout(110000)
    for ch in (2,): 
        for i in range(1): print(g.evaluate(f"({BOT})({ch},{i})"),flush=True)
