// How the streams look (lines.js says where they are). On land: what the wind carries, in torn wisps that hug the ground and pour over every rise, thickest right at the ground.
// At sea: a race of quicker water, smooth and dark down its middle with foam combed out along it. Never a shape in the air: every corner of it stands on the ground, or on the waves, under it.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { LN } from './lines.js';
import { height } from './terrain.js';
import { WORLDS } from './worlds.js';
const V4 = THREE.Vector4, NX = 12, NY = 150, SHELL = [0.55, 1.6, 3.4], SHOW = 5;
// uS0: from the floating origin, how long, off, half its width. uS1: the two phases of the path, how much it winds, its phase. uS2: how thick, how white, how much it glows, 1 at sea, under 0 for how fine it is: seeds and spores, not dust
const VS = `${S.HEAD}uniform vec4 uS0,uS1,uS2; uniform vec2 uS1w; varying vec3 vP; varying vec4 vQ; void main(){ float u=position.y*uS0.y, w=u+uS1w.y, x=uS0.z+92.*sin(w/830.+uS1.x)+38.*sin(w/337.+uS1.y)+uS1.z*sin(w/74.+uS1.w)*smoothstep(0.,1.,w/120.);
  vec2 p=vec2(x+position.x*uS0.w*1.15,uS0.x+u); float h=land(p).x, D=distance(vec3(p.x,h,-p.y),cameraPosition); vP=vec3(p.x,h+mix(position.z*uS1w.x,.22,max(uS2.w,0.))+D*.0045,-p.y); vQ=vec4(position.x,u,position.z,position.x*uS0.w); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS = `${S.HEAD}${S.GROUND}uniform sampler2D uHid; uniform vec4 uS0,uS1,uS2; uniform vec4 uS3; varying vec3 vP; varying vec4 vQ; void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec2 p=vec2(vP.x,-vP.z); float u=vQ.y,v=vQ.w,z=vQ.z;
  float ends=smoothstep(0.,70.,u)*smoothstep(uS0.y,uS0.y-90.,u); vec4 L=land(p); float sh=clamp(L.w,0.,1.)*cloudSh(vP), bk=pow(max(dot(-V,uSun),0.),4.);
  float wb=(tx(vec2(v*.006+z*.13,u*.0021)).b-.5); vec2 q1=vec2(v*.021+wb*.8+z*.21,u*.0039-uS3.x), q2=vec2(v*.063+wb*1.3+z*.37,u*.0117-uS3.y), q3=vec2(v*.21+wb*2.,u*.031-uS3.z);
  float n1=tx(q1).r, n2=tx(q2).g, n3=tx(q3).b; float e=1.-smoothstep(.45+.5*n1,1.,abs(vQ.x)+(n2-.5)*.25), a; vec3 c;
  if(uS2.w<.5){ float fi=max(-uS2.w,0.), n4=tx(vec2(v*.62+wb*4.+z*.5,u*.055-uS3.w)).a, w=mix(n1*.50+n2*.36+n3*.20,n1*.22+n3*.34+n4*.46,fi); a=smoothstep(mix(.47,.60,fi),mix(.80,.78,fi),w)*e*ends*(z<1.?.85:z<2.5?.42:.20)*uS2.x; a*=(1.-.72*smoothstep(.45,1.15,length(L.yz)))*smoothstep(3.,16.,D)*smoothstep(1500.,500.,D);
    vec3 al=mix(mix(uSandA,uSand2A,.25)*1.12+.05,vec3(.80,.84,.92),uS2.y); c=al*(uSunC*(.20+.50*sh)+uSunC*bk*sh*1.1+uAmb*.72)+uVeinA*uS2.z*smoothstep(.60,.90,w); }
  else { float n5=tx(vec2(v*.082+wb*1.6,u*.0085-uS3.w)).a, x=abs(vQ.x)+(n1-.5)*.42, nr=smoothstep(240.,30.,D); // long torn drifts of the same lace the waves wear, closer together where the race shears past the slower sea, and smooth dark water between
    vec2 wq=(tx(p*.021).rg-.5)*.55+(tx(p*.067+.4).gb-.5)*.22, w1=vec2(v*.062,u*.0425-uS3.w*5.)+wq; float la=smoothstep(.32,.02,texture2D(uHid,w1).r), lb=smoothstep(.36,.03,texture2D(uHid,vec2(v*.19,u*.119-uS3.w*14.)+wq*1.9+(n3-.5)*.25).r); la=mix(.45,la,smoothstep(500.,120.,D)); lb=mix(.45,lb,nr);
    float bs=smoothstep(.40,.78,n2*.30+n5*.70)*.75*e+exp(-pow((x-.78)*4.6,2.))*(.30+.70*smoothstep(.35,.70,n5*.6+n3*.4)); float fo=clamp(bs*(.20+.60*la+.34*lb),0.,1.), sl=.42*e*(1.-fo); a=(fo*.88+sl)*ends*uS2.x*smoothstep(1500.,300.,D);
    vec3 R=reflect(-V,normalize(vec3((n5-.5)*.22,1.,(n2-.5)*.3))); R.y=abs(R.y); float fr=.04+.96*pow(1.-max(V.y,0.),5.); vec3 wt=mix(uSand2A*(uSunC*.08+uAmb*.5),skyBase(R),fr*.8); c=mix(wt,(uSunC*(.20+.45*sh)+uAmb*1.1)*.84,clamp(fo*1.3,0.,1.)); }
  if(a<.004) discard; c=fogged(c,rp,vP.y+30.); gl_FragColor=vec4(c*a,a); }`;
// how thick it is, how white, how much of the light in the ground it has. Sand where nothing is said
const LOOK = { Amber: [1, 0.08, 0], Lull: [0.5, 0.85, 0.05, 0.85], Bloom: [0.85, 0.2, 0.6, 0.6], Cinder: [0.95, 0.22, 0.16], Crown: [0.95, 0.85, 0], Hush: [0.95, 0.9, 0], Shelf: [1, 0.12, 0.05], Horizon: [0.95, 0.16, 0.5], Tide: [0.9, 0, 0], Squall: [1, 0, 0] };
export class Streams {
  constructor(V, mat, put, pre) {
    this.V = V; const P = [], I = [], v = (x) => ({ value: x }); let b = 0;
    for (const z of [...SHELL].reverse()) { for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) P.push(x / NX * 2 - 1, y / NY, z); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = b + y * (NX + 1) + x; I.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1); } b += (NX + 1) * (NY + 1); }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.one = NX * NY * 6; // the last of the three sheets by itself, for the sea
    this.m = Array.from({ length: SHOW }, () => { const u = { uS0: v(new V4()), uS1: v(new V4()), uS2: v(new V4()), uS3: v(new V4()), uS1w: v(new THREE.Vector2(1, 0)) }, m = put(new THREE.Mesh(g, mat(VS, FS, { ...pre, side: THREE.DoubleSide }, u)), 10); m.visible = false; m.u = u; return m; });
    this.sea = new THREE.BufferGeometry(); this.sea.setAttribute('position', g.attributes.position); this.sea.setIndex(I.slice(this.one * 2));
  }
  update(st, dt = 0) {
    const V = this.V, w = WORLDS[V.to], c = st.cam.s, O = V.O, t = V.time; let n = 0; if (LN.S.length) for (const o of LN.S) { if (o.b < c - 40 || o.a > c + 1500) continue; if (n >= SHOW) break; const m = this.m[n++], u = m.u, sea = w.land[8] > 3 ? 1 : 0, k = LOOK[o.w0 || w.name] || [0.9, 0.1, 0], q = V.q === 0 ? 0.9 : 1;
      m.visible = true; m.geometry = sea ? this.sea : this.g; u.uS0.value.set(o.a - O, o.b - o.a, o.off, o.r); u.uS1.value.set(o.p1, o.p2, o.M, o.q); u.uS2.value.set(k[0] * q * (o.V > 140 ? 0.85 : 1), k[1], k[2], sea || -(k[3] || 0)); u.uS1w.value.set(o.V > 140 ? 2.2 : 1, o.u0); /* the quick ones on the high ground stream up off it like a banner, so you can see from far away that there is one */ const f = (x) => x - Math.floor(x), v = o.V * 0.62; u.uS3.value.set(f(t * v * 0.0039), f(t * v * 0.0117 * 1.12), f(t * v * 0.031 * 1.25), f(t * v * (sea ? 0.0085 * 1.1 : 0.055 * 1.3))); }
    // while one has you, what it carries runs along beside you, and the wind of it is in your ears (audio.js wind)
    const p = st.p, k = p.stream || 0; this.in = (this.in || 0) + (k - (this.in || 0)) * (1 - Math.exp(-dt * 5)); if (k > 0.2 && dt > 0 && w.land[8] <= 3) { const L = LOOK[w.name] || [1, 0.1, 0], A = V.U.uSandA.value, G = V.U.uVeinA.value, m = L[1], C = this.c || (this.c = new THREE.Vector3()); C.set(A.x * (1 - m) + 0.8 * m + G.x * L[2] * 0.4, A.y * (1 - m) + 0.84 * m + G.y * L[2] * 0.4, A.z * (1 - m) + 0.9 * m + G.z * L[2] * 0.4);
      V.sand.fan(k * 90 * dt, () => { const a = (Math.random() - 0.5) * 34, s = p.s + 20 + Math.random() * 70, x = p.x + a; V.sand.add(x, height(x, s) + 0.4 + Math.random() * 2.6, s, p.vx * 0.4 + (Math.random() - 0.5) * 6, 5 + Math.random() * 5, p.vs * (0.75 + Math.random() * 0.5), C, 0.05 + Math.random() * 0.05, 1.1); }); }
    for (; n < SHOW; n++) this.m[n].visible = false;
  }
}
