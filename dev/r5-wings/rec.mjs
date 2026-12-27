// the wings against the ground, without a picture: a flight over every world with and without the real wing contact. Hits, time, speed, contacts.
// Also: every groove segment drawn and every grain thrown starts on a contact the steps computed
const J='/home/claude/r5-wings/stillfall/play/js/';
const THREE = await import(J+'three.module.js');
const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, pathX } = await import(J+'course.js'); const { amp, height, sea } = await import(J+'terrain.js');
const { newState, step, pilot, DT } = await import(J+'sim.js'); const { WingTouch } = await import(J+'wingtouch.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2;
function ship(){ // the same hull and blades view.js builds
  const s=new THREE.Group(); const wings=[]; const blade=()=>{ const n=18,P=[],I=[]; for(let i=0;i<=n;i++){ const t=i/n,x=t*3.5,le=-0.55+1.9*Math.pow(t,1.25),ch=0.95*Math.pow(1-t,0.62)*(1-0.12*t)+0.02,y=0.30*t*t,th=0.075*(1-t)+0.008; P.push(x,y,le,x,y+th,le+ch*0.4,x,y,le+ch,x,y-th,le+ch*0.4); if(i<n) for(let k=0;k<4;k++){ const a=i*4+k,b=i*4+(k+1)%4; I.push(a,b,a+4,b,b+4,a+4);} } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); return g; };
  for(const d of [1,-1]){ const w=new THREE.Group(), m=new THREE.Mesh(blade()); m.scale.x=d; w.add(m); w.position.set(d*0.55,0.02,-0.1); s.add(w); wings.push(w);} s.scale.setScalar(1.12); return {s,wings}; }
function pose(V,p,steer,dt){ // view.js poseShip, the parts that move the wings
  const s=V.ship, o=V.open=(V.open??1)+((!p.fall?1:0)-(V.open??1))*(1-Math.exp(-dt*(!p.fall?6:13)));
  s.position.set(p.x,p.y,-(p.s-V.O)); const pit=Math.atan2(p.vy,p.vs); V.pit=(V.pit??0)+(pit-(V.pit??0))*(1-Math.exp(-dt*9)); const bank=-(steer||0)*0.62-p.vx*0.0085, lead=(steer||0)*0.30, spin=p.roll>0?-p.rollD*TAU*(1-(p.roll*p.roll*(3-2*p.roll))):0; V.bank=(V.bank??0)+(bank-(V.bank??0))*(1-Math.exp(-dt*10)); V.yaw=(V.yaw??0)+(-Math.atan2(p.vx,p.vs)*0.9-lead-(V.yaw??0))*(1-Math.exp(-dt*11)); s.rotation.set(V.pit,V.yaw,V.bank+spin,'YXZ');
  V.wings.forEach((w,i)=>{ const d=i?-1:1; w.rotation.set(0,-d*(1-o)*1.22,d*(0.05+0.16*o-(1-o)*0.1)); w.scale.set(0.42+0.58*o,1,0.75+0.25*o); w.position.x=d*(0.18+0.34*o); }); s.rotation.z+=V.wtR||0; s.updateMatrixWorld(true); }
function fakeV(i){ const {s,wings}=ship(); const V={ship:s,wings,O:0,q:2,U:{uWet:{value:{x:WORLDS[i].wet>0.5?1:0,y:0}}},stamps:[],parts:[],grains:[]};
  V.stamp=(...a)=>V.stamps.push(a); V.part=(x,y,s)=>V.parts.push([x,y,s]); V.sandCol=()=>new THREE.Vector3(0.6,0.5,0.4); V.sand={fan:(N,f)=>{let n=Math.floor(N+Math.random()); while(n-->0) f();}, add:(x,y,s)=>V.grains.push([x,y,s])}; return V; }
function fly(i, on, D=5000, wave=0){
  sea.t=0; const s0=i*LEN; Object.assign(amp,{a:WORLDS[i].land,b:WORLDS[i].land,s0,w:900,sec:WORLDS[i].sec||null});
  const items=build(WORLDS[i], s0, 1000+i*77, false), cur={i:0}, V=fakeV(i), wt=new WingTouch(V,null); wt.on=on; wt.log=[];
  const p=newState(s0+600); p.x=pathX(p.s); p.y=height(p.x,p.s)+10; p.k={v:1,h:1,b:1,w:1,u:1,g:1,s:0,t:0};
  let hits=0, n=0, bad=0, frames=0; const E=(k)=>{ if(k==='hurt') hits++; }; const input={fall:false,steer:0,dash:0,aim:0};
  const start=p.t; let vsum=0, grounded=0;
  while(p.s<s0+600+D && n++<200000 && !p.dead){
    if(n%12===0){ input.fall=pilot(p)&&!p.lift; input.aim=0; input.steer=clamp((pathX(p.s+60)-p.x)/20,-1,1); if(wave) input.steer=Math.sin(p.t*wave)>0?1:-1; }
    if(n%2===1) pose(V,p,input.steer,2*DT);
    step(p,input,items,cur,E,{wet:WORLDS[i].wet>0.5}); wt.step(p,i,true,items,cur.i);
    vsum+=p.vs; if(p.grounded) grounded++;
    if(n%2===0){ // a frame: draw it, then check every groove and grain against the contacts the steps logged
      const L=wt.log.slice(-40); V.stamps.length=V.parts.length=V.grains.length=0; wt.fx(2*DT,p,i); frames++;
      const near=(x,s,r)=>L.some(c=>Math.hypot(c.x-x,c.s-s)<r);
      for(const st of V.stamps) if(!near(st[2],st[3],1e-6)) bad++; if(globalThis.REC){ for(const st of V.stamps) globalThis.REC.st.push(st.slice(0,5)); for(const g of V.grains) globalThis.REC.gr.push(g); for(const g of V.parts) globalThis.REC.pa.push(g); }
      for(const g of V.grains) if(!near(g[0],g[2],2.0)) bad++;
    }
  }
  globalThis.LOG=wt.log; return {i,name:WORLDS[i].name,on,time:(p.t-start).toFixed(2),hits,dead:p.dead,vs:(vsum/n).toFixed(1),contacts:wt.log.length,maxd:wt.log.length?Math.max(...wt.log.map(c=>c.d)).toFixed(2)+' p90 '+(wt.log.map(c=>c.d).sort((a,b)=>a-b)[Math.floor(wt.log.length*0.9)]||0).toFixed(2):0,kind:wt.log[0]?.kind, beast:wt.log.filter(c=>c.kind==='beast').length,bad,grounded:(grounded/n).toFixed(2)};
}

globalThis.REC={st:[],gr:[],pa:[]}; const r=fly(0,true,900,1.3); const pts=[]; 
import('fs').then(fs=>{ fs.writeFileSync('/tmp/r5-wings/rec.json', JSON.stringify({...globalThis.REC, c: globalThis.LOG.map(c=>[c.x,c.s,c.d,c.w,c.kind])})); console.log(JSON.stringify(r)); });
