// Real shadows. The world is drawn twice more from where the sun is, only as far as how deep things are: once close round you and fine, once far out and coarse.
// Anything with castShadow set to true goes in. Everything that asks cloudSh(P) how much sun gets to P (shaders.js) gets its answer from here as well,
// so a new creature needs nothing but that flag and that call.
import * as THREE from './three.module.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4;
// N is how many times to look: more is softer. Only the near and middle ground are covered, and it fades out at the far edge
export const shadeH = (N) => `uniform highp sampler2DShadow uSh0,uSh1; uniform mat4 uShM0,uShM1; uniform vec4 uShK;
float shT(highp sampler2DShadow s,vec3 q,float r){ ${N > 1 ? 'float a=0.; for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) a+=textureLod(s,vec3(q.xy+vec2(float(i),float(j))*r,q.z),0.)*(i==0?2.:1.)*(j==0?2.:1.); return a/16.;' : 'return textureLod(s,q,0.);'} }
float shMap(vec3 P){ if(uShK.x<.01) return 1.; vec3 q=(uShM0*vec4(P,1.)).xyz; vec2 e=abs(q.xy-.5); float m=max(e.x,e.y), k0=1.-smoothstep(.44,.49,m), a=1., b=1.; if(k0>0.&&q.z<1.) a=shT(uSh0,q,uShK.y);
  if(k0<1.){ q=(uShM1*vec4(P,1.)).xyz; e=abs(q.xy-.5); m=max(e.x,e.y); if(m<.495&&q.z<1.) b=mix(shT(uSh1,q,uShK.z),1.,smoothstep(.40,.49,m)); } return mix(1.,mix(b,a,k0),uShK.x); }
`;
export const shadeU = (v) => ({ uSh0: v(null), uSh1: v(null), uShM0: v(new M4()), uShM1: v(new M4()), uShK: v(new THREE.Vector4(0, 0, 0, 0)) });
// half as wide as it covers, how far ahead of the camera its middle is, and how far toward the sun things can stand and still throw a shadow in
const CAS = [{ w: 62, a: 42, d: 420 }, { w: 400, a: 300, d: 1500 }];
export class Shade {
  constructor(V) { this.V = V; this.f = 0; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cam.layers.set(1); this.bias = new M4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); this.mats = new Map(); this.list = []; this.make(); }
  // the first thing to go when the game is not keeping up. The ground is baked again, because its simple painted shadows come back
  set(on) { if (this.never) on = false; if (!!this.off === !on) return; this.off = !on; this.make(); if ((this.V.fadeNow || 0) > 0.95 || !this.V.time) this.V.maps.forEach((m) => { m.x = null; }); else this.V.renew(-1e9); } // in flight a few rows a frame, or the picture would stop for it
  make() {
    this.rt?.forEach((t) => { t.depthTexture.dispose(); t.dispose(); }); const n = this.n = this.off || (this.phone && this.V.q < 2) ? 0 : [0, 1024, 1536][this.V.q]; /* phones only get them at the highest quality */ this.rt = null; const U = this.V.U;
    // even where there are no shadows the shader wants something to look at
    this.rt = [0, 1].map(() => { const s = n || 4, d = new THREE.DepthTexture(s, s, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(s, s, { depthBuffer: true, depthTexture: d, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); });
    U.uSh0.value = this.rt[0].depthTexture; U.uSh1.value = this.rt[1].depthTexture; if (n) U.uShK.value.set(1, 0.9 / n, 0.8 / n, 0); else U.uShK.value.set(0, 0, 0, 0); this.f = 0; this.first = true;
  }
  // the same corners, moved the same way, and no colour
  mat(m) { let d = this.mats.get(m); if (!d) { d = new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', uniforms: m.uniforms, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 6, defines: m.defines }); this.mats.set(m, d); } return d; }
  // the shadow versions are shaders of their own, so they are built on the side too, ahead of when they are needed
  early(L) { if (!this.n) return; for (const o of L) if (o && o.castShadow && o.isMesh && o.material?.vertexShader) { this.V.asked = 0; this.V.built(o, this.mat(o.material)); } }
  find() { this.list = []; this.V.scene.traverse((o) => { if (o.castShadow && o.isMesh && o.material?.vertexShader) { o.layers.enable(1); this.list.push(o); } }); }
  draw(st) {
    const V = this.V, U = V.U, r = V.r; if (this.first) { for (const t of this.rt) { r.setRenderTarget(t); r.clear(true, true, false); } this.first = false; } if (!this.n) return; // the empty ones have to exist too, or the shader refuses to draw
    const sun = U.uSun.value, lit = Math.max(U.uSunC.value.x, U.uSunC.value.y, U.uSunC.value.z), want = lit > 0.02 && sun.y > 0.02 && !(U.uDeep.value.w > 0.5 && U.uDeep.value.x < 0.12) ? 1 : 0; /* under water too, until the sun is gone */ U.uShK.value.x = want; if (!want) { this.f = 0; return; }
    if (this.f % 45 === 0) this.find(); const own = [], l = this.list.filter((o) => { if (window.__test && !window.__hold) return true; const ok = this.V.built(o, this.mat(o.material)); if (ok) o.layers.enable(1); else o.layers.disable(1); return ok; }); for (const o of l) { own.push(o.material); o.material = this.mat(o.material); }
    const c = this.cam, p = V.cam.position, D = V.cam.getWorldDirection(this._d || (this._d = new V3())), h = Math.hypot(D.x, D.z) || 1, s = this._s || (this._s = new V3());
    CAS.forEach((q, i) => { if (i && this.f % (V.q > 1 ? 2 : 3)) return; s.set(p.x + D.x / h * q.a, Math.min(p.y, (st.p?.y ?? p.y) + 10), p.z + D.z / h * q.a); const L = q.w; c.left = c.bottom = -L; c.right = c.top = L; c.near = 0; c.far = q.d * 2; c.updateProjectionMatrix();
      // step by whole texels, so the edges of the shadows do not crawl as you go
      c.up.set(0, 1, 0); c.position.copy(sun); c.lookAt(0, 0, 0); c.updateMatrixWorld(); const e = c.matrixWorld.elements, X = this._x || (this._x = new V3()), Y = this._y || (this._y = new V3()); X.set(e[0], e[1], e[2]); Y.set(e[4], e[5], e[6]); const t = 2 * L / this.n, a = s.dot(X), b = s.dot(Y); s.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b);
      c.position.copy(s).addScaledVector(sun, q.d); c.updateMatrixWorld(); r.setRenderTarget(this.rt[i]); r.clear(false, true, false);
      // a reef has thousands of branches: only the nearest ones throw a shadow (userData.near), and only close round you
      const cut = []; for (const o of l) { const N = o.userData.near; if (!N || !o.visible) continue; cut.push([o, o.geometry.instanceCount]); if (i) o.visible = false; else o.geometry.instanceCount = Math.min(N, o.geometry.instanceCount); }
      r.render(V.scene, c); for (const [o, n] of cut) { o.visible = true; o.geometry.instanceCount = n; } U[i ? 'uShM1' : 'uShM0'].value.multiplyMatrices(this.bias, c.projectionMatrix).multiply(c.matrixWorldInverse); });
    l.forEach((o, i) => { o.material = own[i]; }); this.f++;
  }
}
