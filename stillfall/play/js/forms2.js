// The later shapes of the droplet, each earned a different way (medals.js FORMS). They fly as the droplet does, with the wing tip
// where the trail comes off (3.45, 0.29, 1.32), and are built from the same tools as the first ones (forms.js kit).
// Kinds on every corner, read by the looks below: 0 body, 1 wing, 2 and 3 tails, ribbons and horns (they wave on the shapes in wavy),
// 4 and up fins and sails (they flutter on the shapes in wavy).
import * as THREE from './three.module.js';
import { kit } from './forms.js';
const K = () => kit;
// a flat wing from an outline in x and z, fanned out from its first point, bent up toward the tip like the droplet's own blade
const fan = (o, y = (x) => 0.30 * (x / 3.5) ** 2, n = 5) => { const T = [], at = (A, B, C, u, v) => { const x = A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, z = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v; return [x, y(x), z]; };
  for (let i = 1; i < o.length - 1; i++) { const A = o[0], B = o[i], C = o[i + 1]; for (let a = 0; a < n; a++) for (let b = 0; b < n - a; b++) { const p = (u, v) => at(A, B, C, u / n, v / n); T.push(p(a, b), p(a + 1, b), p(a, b + 1)); if (b < n - a - 1) T.push(p(a + 1, b), p(a + 1, b + 1), p(a, b + 1)); } }
  return K().tris(T); }; // in small pieces, so it can bend when it flutters
const edges = (pts, r, k) => pts.map((a, i) => [K().tube(((b) => (t) => a.map((v, j) => v + (b[j] - v) * t))(pts[(i + 1) % pts.length]), () => r, 4, 5), k]);
const both = (g) => { const a = g.attributes.position.array, b = new Float32Array(a.length * 2); b.set(a); for (let i = 0; i < a.length; i += 9) { b.set(a.subarray(i, i + 3), a.length + i); b.set(a.subarray(i + 6, i + 9), a.length + i + 3); b.set(a.subarray(i + 3, i + 6), a.length + i + 6); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(b, 3)); h.computeVertexNormals(); return h; }; // seen from both sides
const ball = (r, x, y, z) => new THREE.SphereGeometry(r, 14, 10).translate(x, y, z);

const shapes = {
  moth: () => { const { join, lathe, dropPts, rough, tube, bez, tri, col } = K(); // the night moth: a soft body, four broad wings with eyes on them, feathered feelers
    const fore = fan([[0.05, -0.3], [1.4, -0.72], [2.9, -0.4], [3.5, 0.55], [3.45, 1.32], [2.4, 1.08], [1.2, 0.62], [0.05, 0.3]]);
    const hind = fan([[0.05, 0.3], [1.6, 0.92], [2.25, 1.75], [2.0, 2.6], [1.95, 3.55], [1.55, 2.7], [0.85, 1.95], [0.05, 0.95]], (x) => 0.18 * (x / 3.5) ** 2 - 0.04);
    const feel = (s) => [tube(bez([s * 0.14, 0.32, -0.88], [s * 0.55, 1.05, -1.55], [s * 0.95, 1.2, -1.9]), (t) => 0.035 * (1 - t) + 0.012, 12, 5), 2];
    return { body: join([[rough(lathe(dropPts(2.7, 0.8, 1.1, 40), 36), 0.05), 0], feel(1), feel(-1)]), wing: join([[fore, 4, 1], [hind, 5, 1]]), halo: tri(), core: col('#e8ffb0', 1.2), trail: 'soft', spark: { rate: 8, c: [0.9, 1.0, 0.75], size: 0.24, life: 0.9, grav: 1 } }; },
  swift: () => { const { join, lathe, dropPts, blade, tris, tri, col } = K(); // the swift: slim, long sickle wings and a forked tail
    const tail = tris([[0.08, 0, 1.7], [0.82, 0.02, 3.7], [0.3, 0, 2.2], [-0.08, 0, 1.7], [-0.3, 0, 2.2], [-0.82, 0.02, 3.7]]);
    const w = blade({ n: 24, th: 0.06, le: (t) => -0.42 + 1.74 * Math.pow(t, 1.7), ch: (t) => 0.66 * Math.pow(1 - t, 0.42) * (1 - 0.15 * t), y: (t) => 0.1 * t + 0.19 * t * t });
    return { body: join([[lathe(dropPts(3.9, 0.7, 2.3, 56), 48), 0], [tail, 2, 1]]), wing: join([[w, 1]]), halo: tri(), core: col('#a8d8ff', 1.4), trail: 'steel' }; },
  kite: () => { const { join, loft, tris, strip, tube, tri, col } = K(); // a silk kite: a diamond, two sails on spars, and long ribbons that stream behind
    const body = loft([0, 0, -1.35], [[[0, 0.26, 0], [0.56, 0, 0.05], [0, -0.26, 0], [-0.56, 0, 0.05]]], [0, 0, 1.95]);
    const rib = (s, k) => [strip((t) => [s * (0.16 + 0.25 * t), -0.04, 1.6 + 4.0 * t], (t) => 0.24 * (1 - 0.55 * t) + 0.02, 22, 0), k, 1];
    const sail = tris([[0.2, 0, -0.62], [2.25, 0.46, -0.12], [3.45, 0.29, 1.32], [0.2, 0, -0.62], [3.45, 0.29, 1.32], [0.2, 0, 1.15]]);
    const spar = (a, b) => [tube((t) => a.map((v, i) => v + (b[i] - v) * t), () => 0.035, 4, 5), 6];
    return { body: join([[body, 0, 1], rib(1, 2), rib(-1, 3)]), wing: join([[sail, 4, 1], spar([0.2, 0, -0.62], [3.45, 0.29, 1.32]), spar([0.2, 0, 1.15], [2.25, 0.46, -0.12])]), halo: tri(), core: col('#ffcf7a', 1.3), trail: 'paper' }; },
  calf: () => { const { V2, join, strip, tris, tri, col } = K(); // a sky whale's calf: round, grooved underneath, long knobbled fins and flukes that beat
    const pts = [[1e-4, -1.28], [0.42, -1.18], [0.72, -0.9], [0.9, -0.45], [0.92, 0.1], [0.8, 0.8], [0.55, 1.6], [0.26, 2.35], [0.1, 2.75], [1e-4, 2.9]].map(([r, z]) => new V2(r, z)); const b = new THREE.LatheGeometry(pts, 40); b.rotateX(Math.PI / 2); b.scale(1, 0.86, 1);
    const fl = tris([[0, 0.02, 2.6], [1.05, 0.1, 3.25], [0.55, 0.04, 3.45], [0, 0.02, 2.6], [0.55, 0.04, 3.45], [0, 0.02, 3.05], [0, 0.02, 2.6], [-0.55, 0.04, 3.45], [-1.05, 0.1, 3.25], [0, 0.02, 2.6], [0, 0.02, 3.05], [-0.55, 0.04, 3.45]]);
    const fin = strip((t) => [0.1 + 3.35 * t, 0.3 * t * t, -0.2 + 1.52 * Math.pow(t, 1.3)], (t) => (0.62 * (1 - t) + 0.1) * (1 + 0.12 * Math.sin(t * 26)), 26, 0.08);
    return { body: join([[b, 0], [fl, 2, 1]]), wing: join([[fin, 4, 1]]), halo: tri(), core: col('#bfe6ff', 1.2), trail: 'soft', spark: { rate: 5, c: [0.8, 0.95, 1.1], size: 0.3, life: 0.8, grav: 3 } }; },
  obsidian: () => { const { V2, join, shard, tri, col } = K(); // black glass from the blood moon's night: cut in big flakes, wings like knives
    const pts = [[1e-4, -1.3], [0.38, -1.05], [0.7, -0.55], [0.8, 0.0], [0.62, 0.7], [0.32, 1.6], [1e-4, 2.8]].map(([r, z]) => new V2(r, z)), b = new THREE.LatheGeometry(pts, 6); b.rotateX(Math.PI / 2); b.rotateZ(0.3);
    const w = [[[0.1, 0, -0.15], [3.45, 0.29, 1.32], 0.34, 0.35], [[0.2, 0.02, 0.3], [2.3, -0.05, 2.1], 0.22, 0.4], [[0.25, 0.03, -0.25], [1.9, 0.5, -0.3], 0.14, 0.5]].map(([a, c, s, th]) => [shard(a, c, s, th), 1, 1]);
    return { body: join([[b, 0, 1]]), wing: join(w), halo: tri(), core: col('#ff3020', 1.6), trail: 'steel' }; },
  orrery: () => { const { join, lathe, dropPts, blade, ring, col } = K(); // a little brass orrery: an enamelled ball with three rings turning round it, each with its own world on it
    const bead = (r, rr) => join([[ring(r, 0.03, 84), 2], [ball(rr, r, 0, 0), 2]]);
    const w = blade({ n: 20, th: 0.045, ch: (t) => 0.5 * Math.pow(1 - t, 0.7) + 0.06 });
    return { body: join([[lathe(dropPts(3.0, 0.9, 1.3, 48), 48), 0]]), wing: join([[w, 1]]), halo: ring(1, 0.02, 64), rings: [[bead(1.3, 0.1), 0.25], [bead(1.62, 0.13), 0.3], [bead(1.95, 0.08), 0.35]], core: col('#ffd58a', 1.5), trail: 'gold', spark: { rate: 4, c: [1.8, 1.3, 0.6], size: 0.2, life: 0.7 } }; },
  lantern: () => { const { join, lathe, dropPts, tube, bez, strip, tri, col } = K(); // from the bottom of Fathom: a dark round fish with lights down its sides and a lamp on a stalk in front of it
    const lure = [tube(bez([0, 0.66, -0.55], [0, 1.9, -1.1], [0, 1.25, -2.3]), (t) => 0.05 * (1 - t) + 0.02, 14, 6), 2], bulb = [ball(0.2, 0, 1.22, -2.38), 3];
    const fin = (c, w) => [strip((t) => [c[0] * t + 0.1, c[1] * t * t, -0.3 + (c[2] + 0.3) * t], (t) => w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)), 0.7) + 0.02, 16, 0.05), 4, 1];
    return { body: join([[lathe(dropPts(3.1, 1.0, 1.0, 48), 44), 0], lure, bulb]), wing: join([fin([3.35, 0.29, 1.32], 0.95), fin([2.2, 0.1, 1.9], 0.5)]), halo: tri(), core: col('#7ff0ff', 1.6), trail: 'soft', spark: { rate: 6, c: [0.4, 1.2, 1.5], size: 0.3, life: 1.2, grav: -1 } }; },
  blood: () => { const { join, lathe, dropPts, blade, strip, bez, col } = K(); // the droplet as the blood moon over Shelf, with a crescent for a halo
    let cres = strip(bez([-0.72, 0, -0.62], [-1.25, 0, 0.25], [-0.2, 0, 1.02]), (t) => 0.2 * Math.pow(Math.sin(Math.PI * t), 0.8) + 0.01, 30, 0); cres.rotateX(-Math.PI / 2); cres = both(cres);
    return { body: join([[lathe(dropPts(), 72), 0]]), wing: join([[blade(), 1]]), halo: cres, core: col('#ff3a22', 1.8), trail: 'blood', spark: { rate: 6, c: [1.6, 0.25, 0.12], size: 0.3, life: 0.9, grav: -1 } }; },
  hound: () => { const { join, lathe, dropPts, rough, blade, shard, tri, col } = K(); // the wolf of Cinder, put to sleep without a scratch: black fur, ears laid back, three eyes and fire underneath
    const ear = (s) => [shard([s * 0.3, 0.4, -0.66], [s * 0.7, 1.3, 0.12], 0.24, 0.45), 2, 1];
    const w = blade({ n: 26, th: 0.09, ch: (t, i) => 0.95 * Math.pow(1 - t, 0.62) * (1 - 0.12 * t) * (i % 2 ? 0.7 : 1), le: (t, i) => -0.55 + 1.9 * Math.pow(t, 1.25) + (i % 2 ? 0.06 : 0) });
    return { body: join([[rough(lathe(dropPts(3.6, 0.9, 1.6, 48), 44), 0.05), 0], ear(1), ear(-1)]), wing: join([[w, 1]]), halo: tri(), core: col('#ff5a1a', 2.0), trail: 'fire', spark: { rate: 22, c: [2.4, 0.6, 0.12], size: 0.34, life: 0.6, grav: -4 } }; },
  cipher: () => { const { V2, join, tris, tri, col } = K(); // every cipher found: a three-sided crystal, and wings that are the ciphers' own triangles
    const pts = [[1e-4, -1.25], [0.55, -0.85], [0.82, -0.2], [0.7, 0.6], [0.36, 1.6], [1e-4, 2.7]].map(([r, z]) => new V2(r, z)), b = new THREE.LatheGeometry(pts, 3); b.rotateX(Math.PI / 2); b.rotateZ(Math.PI / 6);
    const A = [0.15, 0, -0.5], B = [3.45, 0.29, 1.32], C = [0.15, 0, 1.0], m = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3], sh = (p, k) => p.map((v, i) => m[i] + (v - m[i]) * k);
    return { body: join([[b, 0, 1]]), wing: join([[tris([A, B, C]), 1, 1], ...edges([A, B, C], 0.035, 3), ...edges([A, B, C].map((p) => sh(p, 0.45)), 0.022, 3)]), halo: tri(), core: col('#bfe0ff', 1.5), trail: 'glyph' }; }
};

const look = {
  moth: `void main(){ START
  float fz=tx(vO.xz*2.6).r*.5+tx(vO.xz*7.).g*.5; vec3 c=mix(vec3(.36,.62,.34),vec3(.58,.78,.46),fz)*(.85+.3*fz); if(vK<.5) c=vec3(.72,.70,.58)*(.8+.4*fz);
  if(vK>3.5){ vec2 q=vO.xz; float e=min(length(q-vec2(2.1,.2)),length(q-vec2(1.35,1.75)));
    c=mix(c,vec3(.36,.28,.20),smoothstep(.38,.32,e)); c=mix(c,vec3(.98,.80,.46),smoothstep(.28,.23,e)); c=mix(c,vec3(.05,.04,.07),smoothstep(.15,.11,e));
    float vn=1.-smoothstep(.02,.06,abs(sin(atan(q.y-.3,q.x)*7.))); c*=1.-.18*vn*(1.-smoothstep(.0,.4,.4-e)); c*=1.-.3*smoothstep(2.7,3.4,length(q-vec2(0.,.3))); c=mix(c,vec3(.32,.16,.20),smoothstep(-.35,-.6,q.y-.12*q.x)*step(vK,4.5)); }
  if(vK>1.5&&vK<2.5) c=vec3(.5,.45,.36);
  vec3 L=c*(SUNC()*(max(ndl,0.)*.75+max(-ndl,0.)*.4)+AMB()*1.3+.05)+c*fr*AMB()*1.4;
  L+=uCore*(vK<.5?.22:.06)*(.4+uCharge*2.); L+=burn(ed); OUT(L,1.); }`,
  swift: `void main(){ START
  float th=step(vK,.5)*smoothstep(-.12,-.34,vO.y)*smoothstep(.9,.1,vO.z); vec3 al=mix(vec3(.08,.09,.14),vec3(.86,.84,.80),th);
  vec3 c=al*(SUNC()*max(ndl,0.)*.9+AMB()*1.1)+env(vP,R)*mix(vec3(.10,.12,.2),vec3(.5,.62,.9),fr)*(1.-th*.7)+SUNC()*pow(spc,90.)*.9;
  if(vK>.5&&vK<1.5) c+=vec3(.25,.35,.6)*.2*(.5+.5*sin(vO.x*5.+vO.z*3.))*fr;
  c+=uCore*seam()*(1.+uCharge*4.); c+=burn(ed); OUT(c,1.); }`,
  kite: `void main(){ START
  vec3 sk; if(vK<.5) sk=vec3(.9,.86,.78); else if(vK<3.5) sk=mix(vec3(.95,.18,.16),vec3(1.,.82,.3),step(.5,fract(vO.z*1.3)));
  else if(vK<5.5){ sk=mix(vec3(.92,.20,.18),vec3(.14,.20,.55),step(.5,fract((vO.x-vO.z*.6)*.8))); sk=mix(sk,vec3(.95,.92,.84),1.-smoothstep(.04,.07,abs(fract(vO.x*.8+.25)-.5))); } else sk=vec3(.22,.15,.10);
  vec3 c=sk*(.9+.1*tx(vO.xz*4.).r)*(SUNC()*(max(ndl,0.)*.8+max(-ndl,0.)*.45)+AMB()*1.25+.04)+env(vP,R)*fr*.15;
  c+=uCore*(1.-smoothstep(0.,.04,abs(vO.x)))*step(vK,.5)*(.4+uCharge*3.); c+=burn(ed); OUT(c,1.); }`,
  calf: `void main(){ START
  float bel=smoothstep(-.18,-.5,vO.y)*step(vK,3.5); vec3 al=mix(vec3(.15,.22,.33)*(.75+.5*tx(vO.xz*1.5+vO.y).r),vec3(.84,.86,.84),bel);
  if(vK<.5){ al*=1.-.35*bel*smoothstep(.32,.48,abs(fract(vO.x*7.)-.5))*smoothstep(1.6,.2,vO.z); al=mix(al,vec3(.92,.9,.85),step(.84,tx(vO.xz*3.1+vO.y*2.).g)*smoothstep(-.2,.4,vO.y)*.8);
    al=mix(al,vec3(.03),smoothstep(.1,.07,length(vec3(abs(vO.x)-.66,vO.y-.02,vO.z+.55)))); }
  if(vK>3.5) al=mix(al,vec3(.80,.82,.80),(1.-smoothstep(.0,.25,abs(fract(vO.x*1.7)-.5)-.25))*.25+smoothstep(2.7,3.4,vO.x)*.5);
  if(vK>1.5&&vK<2.5) al*=.7;
  vec3 c=al*(SUNC()*max(ndl,0.)*.85+AMB()*1.2)+env(vP,R)*fr*.35+SUNC()*pow(spc,60.)*.3;
  c+=uCore*seam()*(.8+uCharge*4.); c+=burn(ed); OUT(c,1.); }`,
  obsidian: `void main(){ START
  float h=hsh(floor(N*4.+.5)), rp=.5+.5*sin(length(vO-vec3(.3,.2,-.6))*22.+h*6.); vec3 e=env(vP,R);
  vec3 c=e*(.05+.95*fr)*vec3(.9,.85,.95)+SUNC()*pow(spc,400.)*(4.+3.*h);
  c+=vec3(.6,.06,.04)*pow(1.-max(dot(N,V),0.),2.5)*.32*(.7+.3*rp)+vec3(.25,.02,.02)*rp*.06;
  c+=uCore*(vK<.5?(1.-smoothstep(0.,.5,length(vO.xy))):.15)*(.15+uCharge*1.3); c+=burn(ed); OUT(c,1.); }`,
  orrery: `void main(){ START
  vec3 br=vec3(1.,.72,.36), e=env(vP,R), c;
  if(vK<.5){ float la=abs(fract(vO.z*2.5)-.5), lo=abs(fract(atan(vO.y,vO.x)*1.909)-.5), ln=max(smoothstep(.45,.49,la),smoothstep(.45,.49,lo));
    vec3 en=vec3(.05,.12,.38)*(SUNC()*max(ndl,0.)*.6+AMB()*1.2)+e*fr*.6+SUNC()*pow(spc,120.)*.8; c=mix(en,e*br*.9+SUNC()*br*pow(spc,60.),ln);
    c+=vec3(1.,.95,.8)*step(.93,hsh(floor(vO*9.)))*(1.-ln)*.6; }
  else c=e*mix(br*.85,vec3(1.,.93,.78),fr)*(.75+.25*N.y)+SUNC()*br*pow(spc,120.)*2.;
  c+=uCore*seam()*(1.+uCharge*4.); c+=burn(ed); OUT(c,1.); }`,
  lantern: `void main(){ START
  vec3 c=vec3(.03,.05,.10)*(.8+.4*tx(vO.xz*2.+vO.y).r)*(SUNC()*max(ndl,0.)*.7+AMB()*1.1)+env(vP,R)*fr*.25+SUNC()*pow(spc,80.)*.35;
  if(vK<.5){ vec2 g=vec2(vO.z*4.,atan(vO.y,abs(vO.x))*3.), f=fract(g)-.5; float pd=(1.-smoothstep(.12,.2,length(f)))*step(.45,hsh(vec3(floor(g),1.)))*smoothstep(.55,-.1,abs(vO.y));
    c+=vec3(.3,1.,1.4)*pd*(.8+.4*sin(uTime*2.+g.x)); c=mix(c,vec3(.01,0.,.01),smoothstep(.05,0.,abs(vO.y+.08+.08*vO.z))*smoothstep(-.35,-.85,vO.z)); }
  if(vK>1.5&&vK<2.5) c=vec3(.05,.06,.09)*AMB()+env(vP,R)*fr*.2;
  if(vK>2.5&&vK<3.5) c=vec3(.6,1.6,1.9)*(1.2+.3*sin(uTime*3.))*(1.+uCharge);
  if(vK>3.5) c=mix(c*.7,vec3(.15,.6,.85)*.6,smoothstep(.40,.47,abs(fract(atan(vO.z+.3,vO.x)*4.)-.5))*.7);
  c+=burn(ed); OUT(c,1.); }`,
  blood: `void main(){ START
  vec3 e=env(vP,R); float m=tx(vO.xz*.7+vO.y*.3).r*.6+tx(vO.zy*1.9).g*.4, mr=smoothstep(.45,.6,m);
  vec3 c=vec3(.55,.09,.05)*mix(1.,.55,mr)*(SUNC()*max(ndl,0.)*.8+AMB()*1.2+.08)+e*vec3(1.,.35,.3)*(.04+.6*fr)+SUNC()*pow(spc,200.)*1.5;
  c+=vec3(2.2,.35,.15)*pow(1.-max(dot(N,V),0.),3.)*.6; c+=uCore*seam()*(1.+uCharge*4.); c+=burn(ed); OUT(c,1.); }`,
  hound: `void main(){ START
  float f=tx(vO.xz*3.5+vO.y).r*.6+tx(vO.zy*8.).g*.4; vec3 c=vec3(.045,.038,.045)*(.7+.6*f)*(SUNC()*max(ndl,0.)+AMB()*1.2)+env(vP,R)*fr*.10+vec3(.5,.45,.45)*pow(spc,30.)*f*.15;
  c+=vec3(1.6,.32,.06)*smoothstep(.1,-.6,N.y)*.10*(.7+.6*f)+vec3(1.8,.45,.08)*pow(1.-max(dot(N,V),0.),4.)*.16;
  if(vK<.5) for(int i=0;i<3;i++){ float j=float(i-1); float d=length(vO.xy-vec2(j*.3,.26-abs(j)*.1)); c=mix(c,vec3(3.,1.1,.2)*(1.+uCharge),smoothstep(.12,.07,d)*smoothstep(-.35,-.75,vO.z)); }
  if(vK>.5&&vK<1.5) c+=vec3(2.,.4,.06)*smoothstep(2.6,3.5,vO.x)*.5;
  if(vK>1.5) c=c*.5+vec3(2.2,.5,.1)*smoothstep(.85,1.15,vO.y)*.6;
  c+=burn(ed); OUT(c,1.); }`,
  cipher: `void main(){ START
  vec3 e=env(vP,R), cy=vec3(.75,.9,1.5); vec3 c=vec3(.01,.012,.02)+e*vec3(.4,.5,.8)*(.02+fr*.12)+SUNC()*pow(spc,300.)*2.;
  if(vK<.5){ float a=fract(atan(vO.y,vO.x)/2.0944+.25), eg=1.-smoothstep(0.,.05,min(a,1.-a)); c+=cy*eg*(.8+uCharge*2.)+cy*.35*(1.-smoothstep(0.,.03,abs(fract(vO.z*1.2)-.5)-.45)); }
  if(vK>.5&&vK<1.5) c+=cy*(.06+.05*sin(vO.x*9.-uTime*2.));
  if(vK>2.5) c=cy*(1.4+uCharge*2.)*(.8+.2*sin(uTime*4.+vO.x*3.));
  c+=burn(ed); OUT(c,1.); }`
};
const trail = {
  blood: 'c=uCol*a*(e*e*.8+smoothstep(.8,1.,e)*.9);',
  glyph: 'c=uCol*a*(e*e*.5+smoothstep(.85,1.,e))*step(.4,fract(vT.x*24.-uTime*2.));'
};
// every look gets a smoothstep that also runs downhill (a above b), the same on every graphics card
const SS = 'float ss2(float a,float b,float x){ return a<b?smoothstep(a,b,x):1.-smoothstep(b,a,x); }\n';
for (const k in look) look[k] = SS + look[k].replace(/smoothstep\(/g, 'ss2(');
export const MORE = { shapes, look, trail, wavy: ['moth', 'kite', 'calf', 'lantern'] };
