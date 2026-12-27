const J='/home/claude/r5-wings/stillfall/play/js/';
const THREE = await import(J+'three.module.js'); const { WORLDS } = await import(J+'worlds.js'); await import(J+'course.js'); const { amp, height } = await import(J+'terrain.js'); const { newState } = await import(J+'sim.js'); const { WingTouch } = await import(J+'wingtouch.js');
const src=(await import('fs')).readFileSync('/tmp/r5-wings/fair.mjs','utf8');
Object.assign(amp,{a:WORLDS[0].land,b:WORLDS[0].land,s0:0,w:900,sec:null});
const s=new THREE.Group(), wings=[]; const blade=()=>{ const n=18,P=[],I=[]; for(let i=0;i<=n;i++){ const t=i/n,x=t*3.5,le=-0.55+1.9*Math.pow(t,1.25),ch=0.95*Math.pow(1-t,0.62)*(1-0.12*t)+0.02,y=0.30*t*t,th=0.075*(1-t)+0.008; P.push(x,y,le,x,y+th,le+ch*0.4,x,y,le+ch,x,y-th,le+ch*0.4);} const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); return g; };
for(const d of [1,-1]){ const w=new THREE.Group(), m=new THREE.Mesh(blade()); m.scale.x=d; w.add(m); w.position.set(d*0.55,0.02,-0.1); s.add(w); wings.push(w);} s.scale.setScalar(1.12);
const V={ship:s,wings,O:0,U:{uWet:{value:{x:0}}}}; const wt=new WingTouch(V,null); const p=newState(1000); p.vs=120;
s.rotation.set(0,0,0.9,'YXZ'); let c=0; const t0=performance.now(); const N=20000; for(let i=0;i<N;i++){ p.s+=1; p.y=height(p.x,p.s)+1.5; s.position.set(p.x,p.y,-p.s); s.updateMatrixWorld(true); wt.step(p,0); c+=wt.c[0].n+wt.c[1].n; if(i%2) {wt.c=[wt.blank(),wt.blank()];} }
const t1=performance.now(); let q=0; const t2=performance.now(); for(let i=0;i<N;i++){ s.updateMatrixWorld(true);} const t3=performance.now();
console.log('wing step us', ((t1-t0-(t3-t2))/N*1000).toFixed(1), 'contacts', c, 'points', wt.prev.length);
