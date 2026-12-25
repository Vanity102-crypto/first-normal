// ---------- Chapter two: somebody bigger. Chapter three: everybody else ----------
// Shade that walks. Every body is a handful of tapered lines, looked at from the sun.
const S1D=sunDir, E1=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),S1D).normalize(), E2=new THREE.Vector3().crossVectors(S1D,E1).normalize();
const flatA=(x,y,z)=>x*E1.x+y*E1.y+z*E1.z, flatB=(x,y,z)=>x*E2.x+y*E2.y+z*E2.z;
const nearLine=(p,q,ax,ay,bx,by)=>{ const dx=bx-ax, dy=by-ay, k=Math.max(0,Math.min(1,((p-ax)*dx+(q-ay)*dy)/(dx*dx+dy*dy||1))); return Math.hypot(p-ax-dx*k,q-ay-dy*k); };
let chap=1, GT=0, fails=0;
const seeThrough = mat => { mat.onBeforeCompile=m=>{ m.uniforms.uYou=uYou; m.fragmentShader='uniform vec4 uYou;\n'+m.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
  if(uYou.w>.5){ vec3 p=-vViewPosition; float k=dot(p,uYou.xyz)/dot(uYou.xyz,uYou.xyz); float off=length(p-uYou.xyz*k); if(k<.98){ float hole=1.-smoothstep(1.4,3.4,off); vec2 c=floor(mod(gl_FragCoord.xy,4.)); float grid=fract((c.x*5.+c.y*9.+mod(c.x*c.y,3.)*4.)/16.); if(hole>grid+.03) discard; } }`); }; return mat; };

// Two. They walk in a line toward the sun, a long way apart, and none of them have ever looked down for long.
const BIG=8.5, BIGS=4, SPAN=176, BPACE=2.35, laneV=u=>4.6+2.3*Math.sin(u/15)+Math.max(0,u-106)*.8;
const bigs=[]; let gWalk=0, gLook=0, gStop=0, warnT=0;
const LIMBS=[['hips','chest',.125],['chest','neck',.115],['neck','head',.06],['legL','shinL',.075],['shinL','footL',.05],['legR','shinR',.075],['shinR','footR',.05],['armL','foreL',.05],['foreL','handL',.036],['armR','foreR',.05],['foreR','handR',.036]];
function makeBigs(){ if(bigs.length) return; const g=skins[3]??=buildSkin(0,.0155), m=seeThrough(std({color:'#fff',vertexColors:true,roughness:.85,emissive:'#fff',emissiveIntensity:.24}));
  for(let i=0;i<BIGS;i++){ const r=makeRig(g,m); r.mesh.scale.setScalar(BIG); r.mesh.receiveShadow=false; only(r.mesh,sun); r.mesh.visible=false; r.foot={L:0,R:0}; r.cap=[]; bigs.push(r); } }
const W3=new THREE.Vector3(), W4=new THREE.Vector3();
function moveBigs(dt){ GT+=dt; const cyc=17.5, q=GT%cyc, stop=GT>9&&q>13.6, k=stop?Math.min(1,(q-13.6)/.9):Math.min(1,q/1.2||1); const speed=BPACE*(stop?1-k:GT<cyc?1:k); gWalk+=speed*dt;
  if(stop&&!gStop){ gStop=1; if(chap===2&&mode==='play'){ sound.groan(); if(you.loose||!you.sawStop) say('They stopped. Do not move.',2.6); you.sawStop=1; } } if(!stop&&gStop){ gStop=0; if(mode==='play') sound.groan2(); }
  gLook+=((stop&&q>14.2?1:0)-gLook)*ease(4,dt);
  bigs.forEach((r,i)=>{ const u=((gWalk+i*SPAN/BIGS+2)%SPAN)-26, dv=(laneV(u+.5)-laneV(u-.5)), [x,z]=at2(u,laneV(u)), hx=DX-DZ*dv, hz=DZ+DX*dv, l=Math.hypot(hx,hz), ph=gWalk*Math.PI/7.4+i*1.7; const b=r.bones;
    r.dx=hx/l*speed*dt; r.dz=hz/l*speed*dt; r.u=u; strideOf(b,ph,.82*(speed/BPACE*.6+.4)); b.hips.rotation.y=Math.sin(ph)*.06; for(const [n,t] of [['chest',.12],['neck',.28],['neck2',.3],['neck3',.3],['head',.42]]) b[n].rotation.x=t*gLook+.02;
    for(const S of ['L','R']) b['fore'+S].rotation.x=-.12;
    r.mesh.position.set(x,0,z); r.mesh.rotation.y=Math.atan2(hx,hz); r.mesh.updateMatrixWorld(true);
    // only the ones near you need lines
    r.near=Math.hypot(x-you.x,z-you.z)<34; r.cap.length=0; if(!r.near) return;
    for(const [a,c,rad] of LIMBS){ b[a].getWorldPosition(W3); b[c].getWorldPosition(W4); r.cap.push([flatA(W3.x,W3.y,W3.z),flatB(W3.x,W3.y,W3.z),flatA(W4.x,W4.y,W4.z),flatB(W4.x,W4.y,W4.z),rad*BIG+.14]); }
    b.head.getWorldPosition(W3); W4.set(0,.11,0).applyQuaternion(b.head.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(BIG).add(W3); r.cap.push([flatA(W3.x,W3.y,W3.z),flatB(W3.x,W3.y,W3.z),flatA(W4.x,W4.y,W4.z),flatB(W4.x,W4.y,W4.z),.1*BIG+.14]);
    for(const S of ['L','R']){ b['foot'+S].getWorldPosition(W3); const down=W3.y<1.0; if(down&&!r.foot[S]&&speed>.4){ const d=Math.hypot(W3.x-you.x,W3.z-you.z); if(mode==='play') sound.boom(d); shake=Math.max(shake,Math.max(0,1-d/20)); }
      r.foot[S]=down?1:0; if(down&&you.loose&&you.snap<=0&&you.leap<=0&&chap===2&&Math.hypot(W3.x-you.x,W3.z-you.z)<1.25) caught('It stepped on you. It did not notice.'); } }); }
let shake=0;

// Three. A crossing. Everybody is on their way somewhere, and he is one of them.
const FOLK=1.28, FN=8, lanes=[]; { let i=0; for(const [a,b,step,sp] of [[13,36,5.3,1],[52.6,79,5,1.35],[92.4,112,4.6,1.7]]) for(let u=a;u<b;u+=step,i++) lanes.push({u,dir:i%2?1:-1,sp:sp*(.85+(i*37%10)/28),gap:3.3+(i*53%10)/9,off:i*1.9}); }
const FW=46; let folk=null; const heed=new Map();
function makeFolk(){ if(folk) return; const g=skins[4]??=buildSkin(0,.026), m=seeThrough(std({color:'#fff',vertexColors:true,roughness:.85,emissive:'#fff',emissiveIntensity:.24})), rig=makeRig(g,m), v=new THREE.Vector3(); rig.mesh.visible=false; folk=[];
  for(let f=0;f<FN+1;f++){ const b=rig.bones, bow=f===FN, ph=f/FN*Math.PI*2; strideOf(b,bow?0:ph,bow?0:.8); for(const [n,t] of [['chest',.1],['neck',.3],['neck2',.35],['neck3',.35],['head',.45]]) b[n].rotation.x=bow?t:.02; rig.mesh.updateMatrixWorld(true); rig.mesh.skeleton.update();
    const G2=g.clone(); G2.deleteAttribute('skinIndex'); G2.deleteAttribute('skinWeight'); const p=G2.attributes.position; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); rig.mesh.applyBoneTransform(i,v); p.setXYZ(i,v.x,v.y,v.z); } G2.computeVertexNormals();
    const I=new THREE.InstancedMesh(G2,m,150); I.castShadow=true; I.receiveShadow=false; I.frustumCulled=false; only(I,sun); I.visible=false; scene.add(I); folk.push(I); }
  scene.remove(rig.mesh); }
const M4=new THREE.Matrix4(), QQ=new THREE.Quaternion(), SV=new THREE.Vector3(FOLK,FOLK,FOLK), folkNow=[]; let folkT=0;
function moveFolk(dt){ folkT+=dt; const n=new Array(FN+1).fill(0); folkNow.length=0; const yu=(you.x*lowX+you.z*lowZ)/H;
  lanes.forEach((L,li)=>{ if(Math.abs(L.u-yu)>34) return; const c=Math.floor(FW/L.gap), W=c*L.gap, go=L.dir*L.sp*folkT, vx=-DZ*L.dir, vz=DX*L.dir, a=Math.atan2(vx,vz); QQ.setFromAxisAngle(Y,a);
    for(let i=0;i<c;i++){ const s=((i*L.gap+L.off+go)%W+W)%W, v=s-W/2, id=li*100+i, w=heed.get(id)||0, uu=L.u+.35*Math.sin(i*5.1), [x,z]=at2(uu,v), bow=w>1.5; const f=bow?FN:Math.floor(((folkT*L.sp*1.75+i*.37)%1+1)%1*FN); if(n[f]>=150) continue;
      // someone who has noticed turns their whole head to the ground at their feet
      M4.compose(W3.set(x,0,z),QQ,SV); folk[f].setMatrixAt(n[f]++,M4); folkNow.push({id,x,z,dx:vx*L.sp*dt,dz:vz*L.sp*dt}); } });
  folk.forEach((I,f)=>{ I.count=n[f]; I.visible=n[f]>0; I.instanceMatrix.needsUpdate=true; }); }
const PL=[[.05,.95,.1],[.95,1.5,.135],[1.5,1.78,.06],[1.78,1.9,.1]];
// who is keeping the light off this spot: a block, somebody huge, or somebody ordinary
function shadeBody2(x,z){ const p=flatA(x,.03,z), q=flatB(x,.03,z);
  if(chap===2){ for(const r of bigs) if(r.near) for(const c of r.cap) if(nearLine(p,q,c[0],c[1],c[2],c[3])<c[4]) return r; }
  if(chap===3) for(const o of folkNow){ if(Math.abs(o.x-x)>5||Math.abs(o.z-z)>5) continue; for(const [a,b,r] of PL) if(nearLine(p,q,flatA(o.x,a*FOLK,o.z),flatB(o.x,a*FOLK,o.z),flatA(o.x,b*FOLK,o.z),flatB(o.x,b*FOLK,o.z))<r*FOLK+.2) return o; }
  return null; }
function moreStep(dt){ if(chap===4&&story.stage==='yours') moveSun(dt); if(chap===2){ moveBigs(dt); if(shake>0) shake=Math.max(0,shake-dt*2.6);
    // they look for their own shadow too. if part of it moves by itself, that is you
    const on=you.loose&&you.hidden&&!shadeStone(you.x,you.z); if(on&&gLook>.55&&(you.leap>0||you.walk>.25)) warnT+=dt; else warnT=Math.max(0,warnT-dt); if(warnT>.3&&you.snap<=0){ warnT=0; caught('It saw its shadow move.'); } }
  if(chap===3){ moveFolk(dt); const o=you.loose&&you.leap<=0&&!shadeStone(you.x,you.z)?shadeBody2(you.x,you.z):null; for(const [k,v] of heed){ const w=o&&o.id===k?v:v-dt*.6; if(w<=0) heed.delete(k); else heed.set(k,w); }
    if(o){ const w=(heed.get(o.id)||0)+dt; heed.set(o.id,w); if(w>1.5&&!you.sawBow){ you.sawBow=1; say('They felt that. Get to another one.',3); sound.groan2(); } if(w>3.4&&you.snap<=0){ heed.clear(); caught('They looked down and there you were.'); } } } }

// Four. The sun gets up and looks for you. Every shadow in the place swings round together, like hands on a clock.
const SUN0=sunDir.clone(), SUNH=Math.atan2(-SUN0.x*-DZ+-SUN0.z*DX,-SUN0.x*DX+-SUN0.z*DZ); let sunA=0, sunV=0, sunT=0, sunSide=1;
function aimSun(a){ sunA=a; const c=Math.cos(a), n=Math.sin(a), X=SUN0.x, Z=SUN0.z; sunDir.set(X*c-Z*n,SUN0.y,X*n+Z*c); E1.crossVectors(new THREE.Vector3(0,1,0),sunDir).normalize(); E2.crossVectors(sunDir,E1).normalize(); }
function moveSun(dt){ sunT+=dt; const u=(you.x*lowX+you.z*lowZ)/H, late=u>62; if(late&&sunT>(sunSide>0?8:3.6)){ sunT=0; sunSide=-sunSide; if(mode==='play'){ sound.groan(); if(!you.sawSun){ you.sawSun=1; say('It turned around.',2.4); } } }
  sunV+=(sunSide*.6-sunV)*ease(1.6,dt); const da=sunV*dt; aimSun(sunA+da);
  // whatever is standing in the shade goes round with it
  const b=you.loose&&you.leap<=0&&you.snap<=0?shadeStone(you.x,you.z):null; if(b&&!b.move){ const c=Math.cos(da), n=Math.sin(da), x=you.x-b.x, z=you.z-b.z; slide(x*c-z*n-x,x*n+z*c-z); } }
const CHAPTERS=[null,{say:'You are his shadow now. He walks, and you follow.',name:'One. Loose'},{say:'Chapter two. Somebody bigger.',name:'Two. Somebody bigger'},{say:'Chapter three. Everybody else.',name:'Three. Everybody else'},{say:'Chapter four. The sun got up.',name:'Four. The sun got up'}];
const SPOTS=[null,CHECK1,[[7.6,0],[39.6,2.4],[75.8,-2.6],[107.6,2]],[[7.6,0],[47.4,0],[87.4,0]],SPOT4];
function useChapter(n){ chap=n; CHECK=SPOTS[n]; if(n===2){ makeBigs(); GT=0; gWalk=0; gLook=0; } if(n===3) makeFolk(); aimSun(0); sunV=0; sunT=0; sunSide=1; useMap(n); bigs.forEach(r=>r.mesh.visible=n===2); if(folk&&n!==3) folk.forEach(I=>I.visible=false); }
const reachCh=n=>{ try{ if((+localStorage['slightly-off-ch']||1)<n) localStorage['slightly-off-ch']=n; }catch{} };
const best=(n,t)=>{ let b=0; try{ b=+localStorage['slightly-off-t'+n]||0; if(!b||t<b) localStorage['slightly-off-t'+n]=t; }catch{} return b; };
