/* The building: a brain you can walk around in. Also the ink-and-paper renderer. */
const World = (() => {
  const T = THREE, { box, cyl, cone, ball, dome, ring, lathe, slab, tube } = Kit.G, PI = Math.PI;
  T.ColorManagement.enabled = false;
  const canvas = document.getElementById('view');
  const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor('#dba65a', 1); gl.autoClear = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(66, 1, .12, 190);
  scene.add(cam);

  const U = { sec: { value: SECTIONS.map(() => new T.Vector4(0, 0, 0, 0)) }, all: { value: 1 }, time: { value: 0 } };
  const vert = `varying vec3 vC,vN,vP;varying vec2 vU;
  void main(){vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #endif
  p=modelMatrix*p;vP=p.xyz;vN=normalize(mat3(modelMatrix)*n);vU=uv;
  #ifdef USE_COLOR
  vC=color;
  #else
  vC=vec3(1.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*p;}`;
  const frag = `varying vec3 vC,vN,vP;varying vec2 vU;uniform vec4 uSec[7];uniform float uAll,uGrey,uMix,uGlow,uFill;uniform vec3 uTint;
  #ifdef PIC
  uniform sampler2D uMap;
  #endif
  void main(){vec3 a=vC;
  #ifdef PIC
  vec4 t=texture2D(uMap,vU);if(t.a<.4)discard;a*=t.rgb;
  #endif
  #ifdef FOLD
  float fe=vU.x;a=fe<-.34?vec3(.49,.25,.22):fe<.42?vec3(.76,.5,.43):vec3(.84,.6,.51);if(vU.y<1.35)a=vec3(.35,.25,.22);
  #endif
  a=mix(a,uTint,uMix);
  if(uFill>=0.&&vU.x>uFill)a=vec3(.55,.52,.49);
  if(uGrey>0.){float c=uAll;for(int i=0;i<7;i++){float r=uSec[i].z;c=max(c,min(1.,r*1.3)*(1.-smoothstep(4.+r*9.,8.+r*15.,distance(vP.xz,uSec[i].xy)+vP.y*.25)));}
    float l=dot(a,vec3(.35,.5,.15));a=mix(vec3(l)*vec3(1.05,.98,.9)*.92+.13,a,c*uGrey+1.-uGrey);}
  vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
  float L=.5+.5*dot(n,normalize(vec3(.42,.8,-.42)));
  gl_FragColor=vec4(a,max(L,uGlow));}`;
  const mat = (o = {}) => new T.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, vertexColors: !o.plain, side: o.side ?? T.FrontSide, blending: T.NoBlending, defines: o.map ? { PIC: 1 } : o.fold ? { FOLD: 1 } : {},
    uniforms: { uSec: U.sec, uAll: U.all, uGrey: { value: o.grey ?? 1 }, uTint: { value: new T.Color(o.tint || '#fff') }, uMix: { value: o.tint ? (o.mix ?? 1) : 0 }, uGlow: { value: o.glow || 0 }, uFill: { value: o.fill ?? -1 }, uMap: { value: o.map || null } }
  });
  const ENV = mat(), COL = mat({ grey: 0 });
  const add = (g, m = ENV, p = scene) => { const o = new T.Mesh(g, m); o.frustumCulled = false; p.add(o); return o; };

  /* ---- shape of the building ---- */
  const ang = (a, b) => { let d = a - b; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
  const R = th => { const s = Math.sin(th) / 24, c = Math.cos(th) / 29; return (1 / Math.sqrt(s * s + c * c)) * (1 - .1 * Math.exp(-((ang(th, 0) / .13) ** 2)) - .08 * Math.exp(-((ang(th, PI) / .13) ** 2))); };
  const at = (th, r, y = 0) => new T.Vector3(Math.sin(th) * r, y, -Math.cos(th) * r);
  const waves = [...Array(11)].map((_, i) => { const u = Kit.rnd() * 2 - 1, a = i / 11 * PI * 2 + Kit.rnd(), s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a), Kit.rnd() * 6.28]; });
  const folds = (x, y, z) => { let f = 0; const k = 1.32; for (const w of waves) f += Math.cos(k * (w[0] * x + w[1] * y + w[2] * z) + w[3]); return Math.tanh(f * .85); };
  (function shell() {
    const nu = 300, nv = 76, P = [], C = [], F = [], I = [], hi = new T.Color('#d08f7c'), lo = new T.Color('#7d4038'), skirt = new T.Color('#5a4038'), c = new T.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const th = i / nu * 2 * PI, a = j / nv * PI / 2, k = Math.pow(Math.cos(a), .48), h = Math.pow(Math.sin(a), .92) * 19;
      let r = R(th) * k; const p = at(th, r, h), f = folds(p.x, p.y, p.z), up = Math.min(1, Math.max(0, (h - 1.2) / 1.5));
      let d = f * .75 * up; r -= d; const q = at(th, Math.max(0, r), h - f * .6 * (h / 19)); q.y -= 3.4 * Math.exp(-((p.x / 1.5) ** 2)) * (h / 19) ** 2;
      P.push(q.x, q.y, q.z); F.push(f, h); c.copy(lo).lerp(hi, Math.min(1, Math.max(0, f * 1.6 + .75))); if (h < 1.3) c.copy(skirt); C.push(c.r, c.g, c.b);
      if (j < nv && i < nu) { const n = j * (nu + 1) + i; I.push(n, n + nu + 1, n + 1, n + 1, n + nu + 1, n + nu + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(F, 2)); g.setIndex(I); g.computeVertexNormals();
    add(g, mat({ side: T.DoubleSide, fold: 1, grey: .82 }));
  })();

  /* ---- floor, painted by hand ---- */
  const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; t.redraw = () => { fn(x, w, h); t.needsUpdate = true; }; return t; };
  const floorTex = paint(2048, 2048, (x, w) => {
    x.fillStyle = '#b98d5c'; x.fillRect(0, 0, w, w);
    const board = 54; for (let i = 0, row = 0; i < w; i += board, row++) for (let j = -((row * 397) % 420); j < w; j += 420) { const s = Kit.rnd(); x.fillStyle = s < .33 ? '#b18351' : s < .66 ? '#c0955f' : '#ba8c58'; x.fillRect(j, i, 420, board); x.fillStyle = '#7a5636'; x.fillRect(j, i, 420, 3); x.fillRect(j, i, 3, board); if (s > .5) { x.beginPath(); x.ellipse(j + 60 + s * 200, i + 28, 13, 5, 0, 0, 7); x.strokeStyle = '#8f6840'; x.lineWidth = 3; x.stroke(); } }
    const S = w / 64, m = w / 2; x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = '#e8d9bb'; x.lineWidth = 1.1 * S * .5; x.beginPath(); // the painted line everything follows
    for (let a = 0; a < PI * 2 * 3.05; a += .05) { const r = (4.6 + a * .72) * S, sx = m + Math.sin(a) * r * .95, sy = m - Math.cos(a) * r; a ? x.lineTo(sx, sy) : x.moveTo(sx, sy); } x.stroke();
    SECTIONS.forEach(s => { const th = s.at * PI / 180, p = at(th, R(th) - 6); x.save(); x.translate(m + p.x * S, m + p.z * S); x.rotate(th); x.fillStyle = s.col; x.beginPath(); x.ellipse(0, 0, 4.4 * S, 1.9 * S, 0, 0, 7); x.fill(); x.strokeStyle = '#e8d9bb'; x.lineWidth = 8; x.stroke(); x.restore(); });
  });
  (function floor() {
    const P = [], V = [], N = [], n = 96; for (let i = 0; i < n; i++) { const a = at(i / n * 2 * PI, R(i / n * 2 * PI) + .1), b = at((i + 1) / n * 2 * PI, R((i + 1) / n * 2 * PI) + .1); for (const p of [new T.Vector3(), b, a]) { P.push(p.x, 0, p.z); V.push(p.x / 64 + .5, 1 - (p.z / 64 + .5)); N.push(0, 1, 0); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); add(g, mat({ plain: 1, map: floorTex, side: T.DoubleSide }));
  })();

  /* ---- outside, seen from the title ---- */
  const outside = new T.Group(); scene.add(outside);
  (() => {
    const parts = [[cyl(150, 150, .1, 40), '#7d7a3e', [0, -.25, 0]], [cyl(40, 43, .3, 40), '#a9834f', [0, -.12, 0]]];
    for (let i = 0; i < 11; i++) { const a = PI * .62 + i / 10 * PI * .76, d = 92 + (i * 37 % 23); parts.push([dome(20 + i * 13 % 14, 12, 4), i % 2 ? '#8f8747' : '#a3793f', [Math.sin(a) * d, -1, -Math.cos(a) * d], [0, i, 0], [1.6, .55, 1]]); }
    for (const [x, z, h] of [[-9, 9, 13], [-4.5, 13, 9], [10, 11, 11]]) parts.push([cyl(1.05, 1.5, h, 12), '#9c5240', [x, 14 + h / 2, z]], [cyl(1.4, 1.4, .8, 12), '#e4dac6', [x, 14 + h, z]], [cyl(1.32, 1.36, .8, 12), '#e4dac6', [x, 12.5 + h, z]]);
    for (const s of [-1, 1]) { parts.push([lathe([[2.2, 0], [3.4, 1], [3, 2.4], [1.4, 2.8], [1.2, 1.6]], 14), '#c98672', [s * 24.6, 8.6, 0], [0, 0, s * -PI / 2], [1.3, 1, 1]]); for (let i = 0; i < 5; i++) parts.push([cyl(.25, .3, 2.6, 6), '#5a3524', [s * (30 + i * 5), 1, -22 + i * 3 + (i * 7 % 5)]], [ball(1.7 + i % 3 * .5, 8, 6), i % 2 ? '#5f6d30' : '#6f7d3a', [s * (30 + i * 5), 3.6 + i % 3 * .4, -22 + i * 3 + (i * 7 % 5)]]); }
    add(Kit.merge(parts, .12), mat({ grey: 0 }), outside);
  })();
  const puffs = [...Array(12)].map((_, i) => { const o = add(Kit.merge([[ball(1, 8, 6), '#efe3cd']], .2), mat({ grey: 0 }), outside); o.userData = { src: [[-9, 28, 9], [-4.5, 24, 13], [10, 26, 11]][i % 3], t: i / 12 }; return o; });

  /* ---- eyes: windows from inside, eyes from outside ---- */
  const life = { done: [], stage: 0 };
  const viewTex = paint(768, 512, (x, w, h) => {
    const has = i => life.done.includes(i), n = life.done.length, night = has(1);
    x.fillStyle = night ? '#35486b' : n ? '#d9b26c' : '#c9c1b2'; x.fillRect(0, 0, w, h);
    x.fillStyle = night ? '#efe5cf' : '#efe0b4'; x.beginPath(); x.arc(590, 120, 44, 0, 7); x.fill();
    if (night) for (let i = 0; i < 46; i++) x.fillRect(i * 173 % w, i * 97 % 240, 5, 5);
    const hill = (y, c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 24) x.lineTo(i, y + Math.sin(i * .008 + k) * 34); x.lineTo(w, h); x.fill(); };
    hill(270, n ? '#8f8747' : '#aaa396', 1); hill(340, n ? '#6f7d3a' : '#99928a', 3.4);
    const B = (c, a, b, d, e) => { x.fillStyle = c; x.fillRect(a, b, d, e); };
    B(n ? '#b0593f' : '#8d867d', 270, 240, 190, 120); x.beginPath(); x.moveTo(250, 244); x.lineTo(365, 160); x.lineTo(480, 244); x.fillStyle = '#4a3530'; x.fill(); B('#4a3530', 340, 290, 46, 70); B(n ? '#f0cf74' : '#77716a', 286, 270, 34, 34); B(n ? '#f0cf74' : '#77716a', 408, 270, 34, 34);
    if (has(0)) { x.fillStyle = '#7fa0a8'; x.beginPath(); x.ellipse(150, 420, 120, 34, 0, 0, 7); x.fill(); x.fillStyle = '#c9743f'; x.beginPath(); x.ellipse(170, 402, 26, 11, -.4, 0, 7); x.fill(); }
    if (has(2)) { x.fillStyle = '#a5402f'; x.beginPath(); x.arc(510, 346, 20, 0, 7); x.arc(510, 318, 14, 0, 7); x.fill(); B('#4a3530', 506, 250, 8, 60); }
    if (has(3)) { B('#4a3530', 420, 150, 26, 60); x.strokeStyle = '#efe5cf'; x.lineWidth = 9; x.beginPath(); x.moveTo(433, 140); x.bezierCurveTo(400, 110, 470, 90, 430, 50); x.stroke(); }
    if (has(4)) ['#6d3d50', '#c99b3f', '#3f7470', '#a5402f'].forEach((c, i) => B(c, 540 + i * 5, 420 - i * 17, 90 - i * 8, 15));
    if (has(5)) { B('#3f7470', 610, 270, 100, 90); x.fillStyle = '#4a3530'; x.beginPath(); x.moveTo(596, 274); x.lineTo(660, 226); x.lineTo(724, 274); x.fill(); }
    if (has(6)) for (let i = 0; i < 8; i++) { B('#4e7d46', 250 + i * 34, 420 + i % 2 * 26, 8, 40); x.fillStyle = i % 2 ? '#c9504a' : '#d99a2b'; x.beginPath(); x.arc(254 + i * 34, 416 + i % 2 * 26, 13, 0, 7); x.fill(); }
  });
  const lids = [];
  for (const s of [-1, 1]) {
    const th = s * .27, g = new T.Group(), p = at(th, R(th) - .7, 7.4); g.position.copy(p); g.rotation.y = -th * .8; scene.add(g);
    const d = new T.CircleGeometry(3.3, 30), uv = d.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * .52 + (s > 0 ? 0 : .48)); // +z looks inward, so left and right swap
    const w = add(d, mat({ plain: 1, map: viewTex, grey: 0, glow: 1 }), g); w.position.z = .5;
    add(Kit.merge([[ring(3.4, .42, PI * 2, 30), '#5a3524', [0, 0, .5]], [box(.16, 6.6, .16), '#5a3524', [0, 0, .62]], [box(6.6, .16, .16), '#5a3524', [0, 0, .62]], [box(5, .3, 1.3), '#5a3524', [0, -3.9, 1]]], .06), ENV, g);
    add(Kit.merge([[ring(3.5, .5, PI * 2, 30), '#8f4c40', [0, 0, -1.4]], [dome(3.4, 26, 8), '#efe5cf', [0, 0, -1.2], [-PI / 2, 0, 0], [1, .5, 1]], [cyl(1.7, 1.7, .3, 24), '#3f7470', [s * -.5, -.1, -2.72], [PI / 2, 0, 0]], [cyl(.8, .8, .3, 18), '#2a1a1c', [s * -.5, -.1, -2.86], [PI / 2, 0, 0]], [cyl(.26, .26, .3, 8), '#efe5cf', [s * -.5 + .5, .5, -2.95], [PI / 2, 0, 0]]], .02), COL, g);
    const lid = new T.Group(); g.add(lid); lid.position.z = .8; add(Kit.merge([[new T.CircleGeometry(3.35, 26, 0, PI), '#b87563', [0, 0, 0]], [box(6.7, .26, .3), '#5a2f29', [0, 0, 0]]], .02), mat({ side: T.DoubleSide }), lid); lids.push(lid);
  }

  /* ---- stations ---- */
  const COLS = LV.cols, ROWS = LV.rows, CW = .66 * 12 / LV.cols, RH = .68 * 6 / LV.rows;
  const slotLocal = i => new T.Vector3((i % COLS - (COLS - 1) / 2) * CW, .425 + Math.floor(i / COLS) * RH, .12);
  const kindOf = i => (Math.floor(i % COLS / 2) + Math.floor(i / COLS)) % 5;
  const stations = SECTIONS.map((s, si) => {
    const th = s.at * PI / 180, r = R(th) - 2.9, g = new T.Group(); g.position.copy(at(th, r)); g.rotation.y = -th; scene.add(g);
    U.sec.value[si].x = g.position.x; U.sec.value[si].y = g.position.z;
    const W = COLS * CW + .3, H = ROWS * RH + .42, wood = '#8f6a42', dk = '#94714f', p = [[box(W, H, .12), dk, [0, H / 2, -.36]], [box(.18, H + .35, .95), wood, [-W / 2, H / 2 + .1, 0], [0, 0, .015]], [box(.18, H + .35, .95), wood, [W / 2, H / 2 + .1, 0], [0, 0, -.012]], [box(W + .7, .2, 1.15), wood, [0, H + .1, 0], [0, 0, .006]], [box(W + .2, .36, 1.05), '#6d4c31', [0, .18, 0]]];
    for (let i = 1; i < ROWS; i++) p.push([box(W, .07, .85), wood, [0, .39 + i * RH, .02], [0, 0, (i % 2 - .5) * .008 / LV.rows * 6]]);
    for (const x of [-1, 1]) p.push([cyl(.16, .16, 3.6, 8), '#6b6660', [x * (W / 2 - .5), H + 1.8, -.2]], [cyl(.26, .26, .2, 8), '#c99b3f', [x * (W / 2 - .5), H + .9, -.2]]);
    p.push([cyl(.2, .2, 2, 8), '#6b6660', [0, H + 4.6, -.2]]);
    add(Kit.merge(p, .02), ENV, g);
    const sign = add(new T.PlaneGeometry(6.6, 1.65), mat({ plain: 1, grey: 0, map: paint(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = s.col; x.beginPath(); x.moveTo(14, 26); x.lineTo(1006, 10); x.lineTo(1014, 236); x.lineTo(22, 248); x.fill(); x.strokeStyle = '#efe3cd'; x.lineWidth = 7; x.strokeRect(36, 38, 950, 184); x.fillStyle = '#f4ead6'; x.font = '138px Londrina Solid, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.name, 512, 136, 900); }) }), g); sign.position.set(0, H + 1.15, .55); sign.rotation.set(-.08, 0, (si % 3 - 1) * .012);
    const lamps = [0, 1, 2, 3].map(i => { const o = add(Kit.merge([[ball(.24, 9, 7), '#fff']], 0), mat({ grey: 0, tint: '#4b423d' }), g); o.position.set((i - 1.5) * .72, H + 2.35, .1); return o; });
    const giants = s.kinds.slice(0, 3).map((k, i) => { const o = add(Kit.get(k), COL, g); o.position.set([-2.4, 2.4, 0][i], H + [2.6, 2.6, 3.2][i], -.1); o.scale.setScalar(.001); o.userData.s = [3.4, 3.4, 4.4][i]; return o; });
    const slats = []; for (let i = 0; i < 9; i++) slats.push([box(W + .4, .43, .14), i % 2 ? '#8a7f72' : '#978b7d', [0, .22 + i * .44, .62]]); slats.push([box(1.2, .16, .2), '#4b423d', [0, .7, .72]]);
    const shutter = add(Kit.merge(slats, .02), ENV, g);
    // the pipe that feeds the person in the middle
    const a = at(th, r - .2, H + 5.4), path = new T.CatmullRomCurve3([a, at(th, r - 1.2, 12.2), at(th, r * .6, 13.2), at(th, 3.4, 12.6), at(th, 1.7, 11.6)]);
    const pg = new T.TubeGeometry(path, 60, .24, 7, false), pipe = add(pg, mat({ plain: 1, grey: 0, tint: s.col, fill: 0 }));
    const fg = new T.Group(); g.updateMatrixWorld();
    /* adverts. everybody has a few stuck in there */
    const af = ['blot', null, 'flop-trot', null, 'dept-of-buttons-2', null, 'stillfall'][si];
    if (af) { const im = new Image(); im.onload = () => { const p = add(new T.PlaneGeometry(1.9, 2.85), mat({ plain: 1, map: paint(320, 480, x => { x.fillStyle = '#efe3cd'; x.fillRect(0, 0, 320, 480); x.drawImage(im, 10, 10, 300, 460); }) }), g); p.position.set(4.75, 2.1, .35); p.rotation.set(-.05, -.22, .035); }; im.src = '../../games/ads/' + af + '.webp'; }
    return { g, th, r, sign, lamps, giants, shutter, pipe, H, open: 0, wantOpen: 0, front: at(th, r - 2.2), slot: i => slotLocal(i).applyMatrix4(g.matrixWorld), rot: -th };
  });

  /* ---- machinery ---- */
  const cogs = [];
  for (const [deg, rad, y, n, sp] of [[70, 2.3, 6, 14, .3], [66, 1.3, 9.3, 9, -.52], [111, 1.7, 5.4, 11, -.35], [-70, 2.3, 6, 14, -.3], [-111, 1.8, 6.6, 11, .35], [-155, 2.2, 5.6, 13, .25], [155, 2.2, 5.6, 13, -.25], [30, 1.4, 4, 9, .4], [-30, 1.4, 4, 9, -.4]]) {
    const th = deg * PI / 180, g = new T.Group(); g.position.copy(at(th, R(th) - 1.7, y)); g.rotation.y = -th; scene.add(g);
    const o = add(Kit.merge([[slab(Kit.gear(rad, n), .4), n % 2 ? '#a3793f' : '#7f8a86'], [cyl(rad * .3, rad * .3, .7, 10), '#4b423d', [0, 0, 0], [PI / 2, 0, 0]], ...[0, 1, 2, 3].map(i => [cyl(rad * .13, rad * .13, .46, 8), '#5a4a40', [Math.cos(i * PI / 2) * rad * .52, Math.sin(i * PI / 2) * rad * .52, 0], [PI / 2, 0, 0]])], .04), ENV, g); o.userData.sp = sp; cogs.push(o);
  }
  (() => { const p = []; for (let i = 0; i < 9; i++) { const q = at(i / 9 * 2 * PI + .35, i % 2 ? 10.5 : 16, 8.2 + i % 3 * .5); p.push([cyl(.04, .04, 9, 5), '#3a2f2b', [q.x, q.y + 4.7, q.z]], [cone(1, .8, 12), i % 2 ? '#c99b3f' : '#4d6f6b', [q.x, q.y, q.z]], [ball(.3, 8, 6), '#f3dc9a', [q.x, q.y - .38, q.z]]); }
    for (const s of [-1, 1]) p.push([cyl(1.5, 1.5, 5, 16), '#7f8a86', [s * 21.6, 10.2, 0], [0, 0, s * -1.1]], [ring(1.55, .28, PI * 2, 18), '#c99b3f', [s * 19.4, 9.1, 0], [0, PI / 2, s * .46]], [cyl(1.35, 1.35, .1, 16), '#2a1a1c', [s * 19.42, 9.11, 0], [0, 0, s * -1.1]]);
    p.push([ring(15, .13, PI * 2, 48), '#6b6660', [0, 9.6, 0], [PI / 2, 0, 0], [1, 1.1, 1]]); add(Kit.merge(p, .03)); })();
  const rail = new T.Group(); scene.add(rail);
  for (let i = 0; i < 14; i++) { const s = SECTIONS[i % 7], o = add(Kit.get(s.kinds[i % 3]), mat({ grey: .85 }), rail); o.scale.setScalar(1.9); o.userData.a = i / 14 * 2 * PI; const k = add(Kit.merge([[cyl(.03, .03, .8, 5), '#3a2f2b', [0, .92, 0]]], 0), ENV, o); k.scale.setScalar(.6); }

  /* ---- the person ---- */
  const P = { g: new T.Group(), body: new T.Group(), head: new T.Group(), parts: {}, props: [], age: 0, want: 0 };
  (() => {
    scene.add(P.g); P.g.position.y = 1; P.g.add(P.body);
    add(Kit.merge([[cyl(3.5, 3.8, .5, 28), '#6d4c31', [0, .25, 0]], [cyl(3.1, 3.4, .5, 28), '#8f6a42', [0, .75, 0]], ...[...Array(10)].map((_, i) => [cyl(.13, .13, .12, 8), '#c99b3f', [Math.sin(i * .628) * 3.62, .36, Math.cos(i * .628) * 3.62], [PI / 2, 0, 0]]), [lathe([[2.4, 1.6], [2.5, 1.7], [.75, 0], [.6, 0], [.6, -.5], [.5, -.5], [.5, 0], [2.2, 1.6]], 20), '#c99b3f', [0, 10.3, 0]]], .03));
    const part = (n, parts, parent = P.body) => { const m = mat({ grey: 0, tint: '#cfc5b6' }); P.parts[n] = m; return add(Kit.merge(parts, .03), m, parent); }, W = '#fff', limb = (a, b, c, r) => [tube([a, b, c], r, 10, 9), W];
    part('stool', [[cyl(1.25, 1.35, .35, 16), W, [0, 1.95, .15]], [cyl(.16, .2, 1.9, 7), W, [.75, .95, -.4], [.08, 0, .1]], [cyl(.16, .2, 1.9, 7), W, [-.75, .95, -.4], [.08, 0, -.1]], [cyl(.16, .2, 1.9, 7), W, [0, .95, .95], [-.1, 0, 0]]]);
    part('pants', [[ball(1, 12, 7), W, [0, 2.45, 0], [0, 0, 0], [1, .5, .85]], ...[-1, 1].flatMap(s => [limb([s * .42, 2.45, -.1], [s * .56, 2.55, -1.1], [s * .58, 2.35, -1.75], .4), limb([s * .58, 2.4, -1.72], [s * .6, 1.4, -1.85], [s * .6, .5, -1.8], .33)])]);
    part('shoes', [-1, 1].flatMap(s => [[ball(.42, 10, 6), W, [s * .6, .28, -2.1], [0, 0, 0], [.9, .7, 1.5]], [box(.72, .14, 1.3), W, [s * .6, .07, -2.1]]]));
    part('shirt', [[lathe([[0, 2.3], [.95, 2.35], [.98, 3.1], [1.08, 3.9], [.8, 4.45], [.35, 4.62], [0, 4.62]], 16), W, [0, 0, 0], [0, 0, 0], [1, 1, .72]], ...[-1, 1].flatMap(s => [limb([s * .9, 4.12, 0], [s * 1.38, 3.3, -.15], [s * 1.2, 2.95, -.7], .32), [cyl(.36, .36, .2, 9), W, [s * 1.12, 2.93, -.85], [1.4, 0, s * .4]]])]);
    part('skin', [[cyl(.32, .36, .6, 10), W, [0, 4.75, 0]], ...[-1, 1].map(s => [ball(.3, 9, 6), W, [s * .95, 2.92, -1.15], [0, 0, 0], [1, .8, 1.25]])]);
    P.head.position.y = 4.95; P.body.add(P.head); const H = P.head;
    H.userData.skin = add(Kit.merge([[ball(1, 18, 12), W, [0, .9, 0], [0, 0, 0], [.95, 1.05, .95]], [ball(.24, 8, 6), W, [.95, .85, 0], [0, 0, 0], [.6, 1.1, 1]], [ball(.24, 8, 6), W, [-.95, .85, 0], [0, 0, 0], [.6, 1.1, 1]], [cone(.17, .4, 8), W, [0, .82, -1.02], [-.55, 0, 0]]], .02), P.parts.skin, H);
    part('hair', [[dome(1.07, 18, 7), W, [0, 1.02, .1], [.22, 0, 0], [1, 1.02, 1]], ...[...Array(9)].map((_, i) => [ball(.33, 8, 6), W, [Math.sin(i * .7 - 2.8) * .8, 1.72 + (i % 3) * .1, -.35 + Math.cos(i * 1.9) * .35]]), [ball(.7, 10, 7), W, [0, .95, .55]]], H);
    add(Kit.merge([[ring(.3, .045, PI * .8, 12), '#5a2f29', [0, .58, -.9], [.2, 0, PI + .32]], ...[-1, 1].map(s => [box(.42, .08, .08), '#3a2a26', [s * .4, 1.36, -.86], [0, s * .3, s * -.1]])], .01), COL, H);
    P.eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * .38, 1, -.78); H.add(e); add(Kit.merge([[ball(.23, 10, 8), '#f6eedd']], 0), COL, e); const p = add(Kit.merge([[ball(.115, 9, 7), '#2a1a1c']], 0), COL, e); return { e, p }; });
    part('scarf', [[ring(.55, .22, PI * 2, 16), W, [0, 4.62, 0], [PI / 2, 0, 0], [1, .9, 1]], [box(.4, 1.2, .14), W, [.4, 4, -.82], [.12, 0, .14]]]);
    // what each finished section leaves with them
    [['snail', 1.05, 4.35, .05, 1.7, 0, .6], ['scope', 2.35, 0, -.5, 4.6, 0, .4], ['guitar', -.25, 1.9, 1.15, 4.8, .1, PI], ['pot', -2.2, 0, -1.3, 2, 0, 0], ['book', 0, 2.72, -1.05, 1.9, 0, .2], ['hammer', -1.05, 2.7, -1.4, 2.6, 0, .9], ['cactus', -1.05, 4.3, .05, 1.8, 0, 0]].forEach(([k, x, y, z, s, rx, ry]) => { const o = add(Kit.get(k), COL, P.body); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.userData.s = s; o.scale.setScalar(.001); P.props.push(o); });
  })();
  const PARTS = ['shirt', 'skin', 'pants', 'hair', 'scarf', 'shoes', 'stool'];
  P.set = (done, snap) => { P.want = done.length; done.forEach((si, i) => { const n = PARTS[i], m = P.parts[n]; m.uniforms.uTint.value.set(n === 'skin' ? '#b87c55' : n === 'hair' ? '#4a2f26' : SECTIONS[si].col); P.props[si].userData.on = 1; }); if (!done.length) { for (const n of PARTS) P.parts[n].uniforms.uTint.value.set('#cfc5b6'); P.props.forEach(o => o.userData.on = 0); } if (snap) P.age = P.want; life.done = done.slice(); viewTex.redraw(); };

  /* ---- ink pass ---- */
  let rt; const quad = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const post = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: null }, d: { value: null }, r: { value: new T.Vector2() }, t: { value: 0 }, w: { value: 1 }, nf: { value: new T.Vector2(.12, 190) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    varying vec2 u;uniform sampler2D c,d;uniform vec2 r,nf;uniform float t,w;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 px=1./r,s=u*r/w;
      vec2 wob=(vec2(n(s*.09+t*7.),n(s*.09+40.+t*7.))-.5)*2.2*w*px;vec2 q=u+wob,e=px*w*.95;
      float d0=texture2D(d,q).r,dl=texture2D(d,q-vec2(e.x,0)).r,dr=texture2D(d,q+vec2(e.x,0)).r,du=texture2D(d,q+vec2(0,e.y)).r,dd=texture2D(d,q-vec2(0,e.y)).r;
      float z=nf.x*nf.y/(nf.y-(nf.y-nf.x)*d0);
      float ed=(abs(dl+dr-2.*d0)+abs(du+dd-2.*d0))*z*(nf.y-nf.x)/(nf.x*nf.y);
      vec4 a=texture2D(c,q-e),b=texture2D(c,q+e),f=texture2D(c,q+vec2(e.x,-e.y)),g=texture2D(c,q+vec2(-e.x,e.y));
      float ec=length(a.rgb-b.rgb)+length(f.rgb-g.rgb),ea=abs(a.a-b.a)+abs(f.a-g.a);
      float ink=max(smoothstep(.02,.07,ed),max(smoothstep(.2,.42,ec)*mix(.85,.12,smoothstep(7.,20.,z)),smoothstep(.2,.4,ea)*.7));
      ink*=mix(1.,.42,smoothstep(5.,34.,z))*(.72+.5*n(s*.35));
      vec4 k=texture2D(c,u+vec2(1.5,-1.1)*w*px);                      // colour sits a hair off the line
      float l=k.a+(n(s*.5)-.5)*.09;vec3 col=k.rgb;
      float st=sin((s.x+s.y)*1.15+n(s*.12)*2.5);
      col=mix(col*vec3(.74,.66,.68),col,smoothstep(.36,.44,l));
      col=mix(col,col*vec3(.8,.73,.75),(1.-smoothstep(.5,.6,l))*smoothstep(.35,.42,l)*smoothstep(.0,.5,st));
      col=mix(col,col*.72,(1.-smoothstep(.14,.24,l))*smoothstep(.2,.6,st));
      col+=vec3(.045)*smoothstep(.86,.95,l);
      col*=.95+.1*n(s*.9)*n(s*.07+9.);col=mix(col,vec3(.94,.88,.78),step(.988,n(s*.8+70.))*.35);
      col=mix(col,vec3(.165,.1,.11),clamp(ink,0.,1.));
      vec2 v=u-.5;col*=1.-dot(v,v)*.34;gl_FragColor=vec4(col,1.);}` });
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));
  let quality = 1;
  function size() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2) * quality; gl.setPixelRatio(dpr); gl.setSize(w, h, false);
    const W = Math.max(2, Math.floor(w * dpr)), H = Math.max(2, Math.floor(h * dpr)); if (rt) { rt.depthTexture.dispose(); rt.dispose(); }
    rt = new T.WebGLRenderTarget(W, H, { depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); post.uniforms.c.value = rt.texture; post.uniforms.d.value = rt.depthTexture; post.uniforms.r.value.set(W, H); post.uniforms.w.value = Math.max(.8, dpr * .95);
    cam.aspect = w / h; cam.fov = w < h ? 80 : 66; cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();
  const render = () => { gl.setRenderTarget(rt); gl.render(scene, cam); gl.setRenderTarget(null); gl.render(quad, qc); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), v = new T.Vector3();
  function tick(dt, time, prog) { // prog: 0..1 per section
    U.time.value = time; post.uniforms.t.value = calm ? 0 : Math.floor(time * 6) % 17;
    cogs.forEach(o => o.rotation.z += o.userData.sp * dt * (calm ? 0 : 1));
    rail.children.forEach(o => { const a = o.userData.a + (calm ? 0 : time * .035); o.position.set(Math.sin(a) * 15, 7.9, Math.cos(a) * 16.5); o.rotation.y = a * 3; });
    stations.forEach((s, i) => {
      s.open = ease(s.open, s.wantOpen, 1.6, dt); s.shutter.scale.y = Math.max(.02, 1 - s.open); s.shutter.position.y = s.open * (s.H + .1); s.shutter.visible = s.open < .985;
      const p = prog[i]; U.sec.value[i].z = ease(U.sec.value[i].z, p >= 1 ? 1.25 : p * .75, 1.5, dt);
      s.pipe.material.uniforms.uFill.value = ease(s.pipe.material.uniforms.uFill.value, p, 2, dt);
      s.lamps.forEach((l, k) => l.material.uniforms.uTint.value.set(p >= (k + 1) / 4 ? '#f3c65a' : '#4b423d')); s.lamps.forEach((l, k) => l.material.uniforms.uGlow.value = p >= (k + 1) / 4 ? 1 : 0);
      s.giants.forEach((o, k) => { o.scale.setScalar(Math.max(.001, ease(o.scale.x, p >= (k + 1) / 4 ? o.userData.s : .001, 5, dt))); if (p >= 1 && !calm) o.rotation.y = Math.sin(time * .9 + k) * .5; });
    });
    P.age = ease(P.age, P.want, 1.4, dt); const k = P.age / 7; P.body.scale.setScalar(.5 + .5 * Math.pow(k, .8)); P.head.scale.setScalar(1.55 - .55 * Math.min(1, k * 1.15));
    PARTS.forEach((n, i) => { }); P.props.forEach(o => o.scale.setScalar(Math.max(.001, ease(o.scale.x, o.userData.on ? o.userData.s : .001, 3, dt))));
    P.head.getWorldPosition(v); const dx = cam.position.x - v.x, dz = cam.position.z - v.z, dy = cam.position.y - v.y; let yaw = Math.atan2(-dx, -dz); yaw = Math.max(-.8, Math.min(.8, yaw)); P.head.rotation.y = ease(P.head.rotation.y, yaw, 2, dt); P.head.rotation.x = ease(P.head.rotation.x, Math.max(-.35, Math.min(.25, Math.atan2(dy, Math.hypot(dx, dz)) * .6)), 2, dt);
    const blink = (time % 4.7) < .13 ? .1 : 1; P.eyes.forEach(({ e, p }) => { e.scale.y = blink; p.position.set(-Math.sin(yaw) * .06, Math.max(-.1, dy * .012), -.155); });
    P.body.position.y = calm ? 0 : Math.sin(time * 1.3) * .015;
    const open = .25 + .75 * k; lids.forEach(l => { l.position.y = open * 2.9; l.scale.y = Math.max(.12, 1.05 - open * .9); });
    if (outside.visible && !calm) puffs.forEach(o => { const u = o.userData, t = (u.t + time * .06) % 1; o.position.set(u.src[0] + t * 9, u.src[1] + t * 11, u.src[2]); o.scale.setScalar(.6 + t * 2.4 * (1 - t * .5)); });
  }
  const redrawText = () => stations.forEach(s => s.sign.material.uniforms.uMap.value.redraw());
  return { T, scene, cam, gl, mat, COL, ENV, add, U, R, at, ang, stations, slotLocal, kindOf, P, outside, render, tick, size, calm, redrawText, ease, get quality() { return quality; }, set quality(q) { quality = q; size(); } };
})();
