// The air round the wolf of Cinder: what tells you he is a mountain and not a statue (warden.js draws him).
// Haze that thickens toward his feet, banks of smoke lying round his paws and drifting across his chest and necks, and small broken things standing on the ground near him.
// And the lumps of half cooled rock that come down in the lava when his chest opens, with the splash and the steam where it lands.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
import { K } from './wolf.js';
import { groundGlow } from './wardfx.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + (b - a) * Math.random(), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
// c seen through the air at vP. gy: the ground he stands on. Near the ground the smoke lies thick, up by his heads it is almost clear
export const AIR = `uniform float uGy; vec3 air(vec3 c, vec3 rp, float y, float lit){ float D=length(rp), h=max(y-uGy,0.); vec3 d=rp/D; float a=1.-exp(-D*(.000045+.00021*exp(-h/360.))); vec3 s=skyBase(normalize(vec3(d.x,max(d.y*.45,.015),d.z)))+vec3(.16,.022,.004)*exp(-h/260.); return mix(c,s,a*(1.-.45*clamp(lit,0.,1.))); }`;
// a bank of smoke: a wide sheet turned to face you. uA: where its middle stands and how wide, uB: how tall, how thick, its own seed, how far it has gathered
const SVS = `uniform vec4 uA,uB; varying vec2 vU; varying vec3 vP; void main(){ vec3 c=uA.xyz, f=c-cameraPosition; f.y=0.; f=normalize(f); vec3 r=vec3(-f.z,0.,f.x); vU=position.xy; vP=c+r*position.x*uA.w-f*(1.-position.x*position.x)*uA.w*.10+vec3(0.,(position.y*.5+.5)*uB.x,0.); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const SFS = `${HEAD}${AIR}uniform vec4 uA,uB; varying vec2 vU; varying vec3 vP; void main(){ float v=vU.y*.5+.5, u=vU.x; vec2 q=vec2(u*uA.w*.00021+uB.z,vP.y*.00052+uB.z*3.); float t=uTime*.006; vec2 w=vec2(tx(q*.7+vec2(t,0.)).r,tx(q*.7+vec2(.4,-t)).g)-.5;
  float n=tx(q+w*.22+vec2(t*1.4,-t*.5)).r*.60+tx(q*2.7+w*.3+vec2(t*2.6,-t*1.6)).g*.28+tx(q*6.3+vec2(t*4.,-t*4.)).b*.12; float pr=smoothstep(0.,.22,v)*smoothstep(1.,.35,v), ed=smoothstep(1.,.45,abs(u)); float a=smoothstep(.62-.42*pr*ed,.86-.30*pr*ed,n+.12)*pr*ed*uB.y*uB.w; vec3 rp=vP-cameraPosition; float D=length(rp); a*=smoothstep(180.,1000.,D); if(a<.004) discard;
  float lo=exp(-max(vP.y-uGy,0.)/300.), th=smoothstep(.45,.75,n); vec3 c=mix(vec3(.060,.013,.011),vec3(.020,.009,.011),th)+vec3(.75,.12,.016)*lo*(.25+1.1*(1.-th))+vec3(.10,.018,.006)*(1.-th); c=mix(c,skyBase(normalize(vec3(rp.x,D*.02,rp.z))),.22); gl_FragColor=vec4(c*a,a); }`;
// what stands near him: needles of black rock and gates long broken, none of them taller than his paw
const RVS = `varying vec3 vP,vN; varying float vH; void main(){ vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); vP=q.xyz; vN=normalize(mat3(instanceMatrix)*normal); vH=position.y; gl_Position=projectionMatrix*viewMatrix*q; }`;
const RFS = `${HEAD}${AIR}varying vec3 vP,vN; varying float vH; void main(){ vec3 rp=vP-cameraPosition, N=normalize(vN); if(dot(N,rp)>0.) N=-N; float n=tx(vP.xy*.011+vP.zx*.007).r; vec3 al=vec3(.030,.025,.027)*(.5+n); vec3 c=al*(vec3(1.1,1.,1.2)*max(dot(N,normalize(vec3(-.55,.72,.42))),0.)+.25)+vec3(.9,.14,.012)*exp(-vH*5.)*(.25+.5*n)+vec3(1.2,.24,.03)*pow(1.-abs(dot(N,normalize(rp))),4.)*.22; gl_FragColor=vec4(air(c,rp,vP.y,0.),0.); }`;
// a lump of rock in the lava: dark skin, split and white hot inside
const CVS = `varying vec3 vP,vN,vO; varying float vI; void main(){ vec3 p=position; p*=1.+.22*sin(p.x*3.1+p.y*4.7)*sin(p.z*3.7+p.y*2.3); vec4 q=modelMatrix*instanceMatrix*vec4(p,1.); vP=q.xyz; vN=normalize(mat3(instanceMatrix)*normal); vO=position; gl_Position=projectionMatrix*viewMatrix*q; }`;
const CFS = `${HEAD}${AIR}varying vec3 vP,vN,vO; void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); float n=tx(vO.xy*.31+vO.z*.17).r*.65+tx(vO.zy*.63+vO.x*.2).g*.35, ck=smoothstep(.09,.0,abs(n-.5)); vec3 c=vec3(.05,.012,.007)*(.4+n)+mix(vec3(1.3,.14,.008),vec3(2.4,.85,.12),ck)*(ck+.22*smoothstep(.55,.75,n))+vec3(1.6,.26,.02)*pow(1.-max(dot(N,V),0.),2.5)*.55; gl_FragColor=vec4(air(c,rp,vP.y,.8),0.); }`;
//           in front of him, how high it starts, how tall, half as wide, how thick, seed
const BANKS = [[1250, -160, 760, 3300, 0.92, 0.13], [60, -180, 820, 3000, 0.85, 0.47], [-1250, -200, 1500, 3900, 0.80, 0.71], [1500, 560, 420, 2100, 0.62, 0.29], [1450, 1080, 380, 2300, 0.55, 0.83]];

export class WolfAir {
  constructor(V, w, add) { this.V = V; this.w = w; const v = (value) => ({ value }), put = (m, o) => { m.frustumCulled = false; m.renderOrder = o; m.visible = false; V.scene.add(m); return m; }; this.gy = v(0); this.k = 0; this.o3 = new THREE.Object3D(); this.at = null;
    const pre = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, g = new THREE.PlaneGeometry(2, 2, 24, 1);
    this.banks = BANKS.map((b, i) => { const u = { uA: v(new THREE.Vector4()), uB: v(new THREE.Vector4(b[2], b[4], b[5], 0)), uGy: this.gy }, m = put(new THREE.Mesh(g, V.mat(SVS, SFS, pre, u)), 8 + [2, 1, 0, 3, 4][i] * 0.1); m.u = u; return m; });
    // needles and gates
    const nd = new THREE.CylinderGeometry(0.03, 0.17, 1, 4).translate(0, 0.5, 0), tg = new THREE.TorusGeometry(0.55, 0.05, 4, 3).rotateZ(Math.PI / 2).translate(0, 0.27, 0), M = V.mat(RVS, RFS, { side: THREE.DoubleSide }, { uGy: this.gy }); this.nd = put(new THREE.InstancedMesh(nd, M, 34), 1); this.tg = put(new THREE.InstancedMesh(tg, M, 16), 1);
    this.cl = put(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), V.mat(CVS, CFS, {}, { uGy: this.gy }), 44), 3); this.cs = Array.from({ length: 44 }, (_, i) => { const r = (n) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }; return { t: r(1), x: (r(2) - 0.5) * 2, z: r(3), r: 12 + 34 * r(4) ** 2, a: r(5) * 6, b: r(6) * 6, T: 2.1 + 0.7 * r(7) }; });
    { const G = groundGlow(V, add); this.gm = G.m; this.gu = G.u; } }
  hide() { for (const m of [...this.banks, this.nd, this.tg, this.cl, this.gm]) m.visible = false; }
  z(s) { return -(s - this.V.O); }
  // set them out round where he stands, clear of the way you fly
  plant(B) { let sd = 4111; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, o = this.o3; for (const [m, lo, hi] of [[this.nd, 70, 250], [this.tg, 90, 200]]) for (let i = 0; i < m.count; i++) { const sg = i % 2 ? 1 : -1, x = B.x + sg * (560 + 1500 * R() ** 1.3), s = B.s - 1500 + 2300 * R(), h = lo + (hi - lo) * R() ** 2; o.position.set(x, height(x, s) - h * 0.06, this.z(s)); o.rotation.set((R() - 0.5) * 0.35, R() * 6 * (m === this.nd ? 1 : 0.12), (R() - 0.5) * 0.45); o.scale.set(h, h, h); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    for (const m of [this.nd, this.tg]) m.instanceMatrix.needsUpdate = true; this.at = { x: B.x, s: B.s, O: this.V.O }; }
  update(dt, pour, lip) { const V = this.V, w = this.w, B = w.b; if (!B) return this.hide(); const up = B.air || w.hop; this.gy.value = B.g; this.k += ((up ? 0 : w.st === 'sleep' ? 0.9 : 1) - this.k) * (1 - Math.exp(-dt * (up ? 2.5 : 0.9))); if (dt > 1) this.k = 1; const cs = V.O - V.cam.position.z, dw = B.s - cs, far = clamp((dw + 1500) / 900, 0, 1);
    this.banks.forEach((m, i) => { const b = BANKS[i], k = this.k * far * (i > 2 ? 1 - (w.sink || 0) : 1) * (i === 3 && w.open ? 1 - 0.85 * w.open : 1); m.visible = k > 0.01; m.u.uA.value.set(B.x, B.g + b[1], this.z(B.s - b[0]), b[3]); m.u.uB.value.w = k; });
    if (!this.at || !up && Math.hypot(this.at.x - B.x, this.at.s - B.s) > 80 && this.k < 0.35) this.plant(B); if (this.at.O !== V.O) { const d = V.O - this.at.O; for (const m of [this.nd, this.tg]) m.position.z = d; } else this.nd.position.z = this.tg.position.z = 0; this.nd.visible = this.tg.visible = !w.done || far > 0.1;
    // the lumps coming down with the lava. lip: where it leaves his chest
    const T = V.time, o = this.o3; this.pt = pour > 0.01 ? (this.pt || 0) + dt : 0; this.cl.visible = this.pt > 0 && pour > 0.01; this.gm.visible = this.cl.visible; const gs = B.s - 98 * K, gy = lip ? lip.g : B.g;
    if (this.cl.visible) { this.cs.forEach((c, i) => { const q = this.pt / c.T - c.t, u = q < 0 ? -1 : q % 1, e = u * u, x = lip.x + c.x * (75 + 60 * u) + (B.x - lip.x) * u, y = lip.y + (gy - lip.y) * (e * 0.86 + u * 0.14), z = lip.z + (this.z(gs) - lip.z) * (1 - (1 - u) * (1 - u)) + (30 + 90 * c.z) * u; const r = u < 0 || q > (w.act ? 99 : 99) ? 0.001 : c.r * Math.min(1, u * 8) * (0.4 + 0.6 * pour); o.position.set(x, y, z); o.rotation.set(c.a + T * (0.6 + c.z), c.b + T * 0.8, 0); o.scale.set(r, r * 1.25, r); o.updateMatrix(); this.cl.setMatrixAt(i, o.matrix);
        if (dt > 0 && u > 0.05 && i % 3 === 0) V.part(x, y + r, V.O - z, rnd(-12, 12), rnd(10, 60), rnd(-12, 12), new V3(1.9, 0.4, 0.04), 0, rnd(8, 20), rnd(0.5, 1.1), 30); }); this.cl.instanceMatrix.needsUpdate = true;
      const hit = ease((this.pt - 1.5) / 0.5) * pour; this.gu.uG.value.set(B.x, this.z(gs - 60), 1500, (0.12 + 0.5 * hit) * pour); this.gu.uC.value.set(1.7, 0.34, 0.03);
      // the splash, and steam rolling up off it
      if (dt > 0 && hit > 0.05) { for (let i = 0; i < 18; i++) { const a = rnd(0, Math.PI * 2), v = rnd(0.3, 1); V.part(B.x + Math.cos(a) * rnd(40, 170), gy + 8, gs + Math.sin(a) * rnd(20, 110), Math.cos(a) * 190 * v, rnd(110, 380) * (1.2 - v * 0.6), Math.sin(a) * 190 * v, new V3(2.1, 0.46, 0.05), 0, rnd(10, 26), rnd(1.4, 2.6), 170); }
        for (let i = 0; i < 4; i++) { const a = rnd(0, Math.PI * 2); V.part(B.x + Math.cos(a) * rnd(60, 260), gy + 30, gs + Math.sin(a) * rnd(40, 200), Math.cos(a) * 60, rnd(50, 130), Math.sin(a) * 60, Math.random() < 0.5 ? new V3(0.16, 0.05, 0.035) : new V3(0.05, 0.026, 0.026), 0.42, rnd(90, 170), rnd(2.4, 4), -8, 46); } } }
  }
}
