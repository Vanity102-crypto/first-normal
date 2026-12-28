// Lines through the land: places made for speed. Two kinds of thing, both laid along the way you fly.
// SHAPES change the ground itself: runs of long rollers to pump, half-pipes and slot canyons with banked walls, and high spines off to one side. They are part of height()
// in terrain.js and of its GLSL twin, so what you see is what you touch. One sum makes all of them (see lineAt), with these numbers:
//   a, b: from where to where, off: how far off the path its middle runs, F: half its floor (or its top), W: how wide the shoulder is, D: how much the whole of it is lifted (or sunk, under 0),
//   A: how high the rollers on it are, lam: from one to the next, sk: over 0 a long back and a steep front, under 0 the other way round, B: how high the banks along both edges stand, M: how much it winds
// STREAMS are air that runs along the ground, or water that runs in the sea. Get into one and it carries you up to its own speed, however slow you came in, and lets go of you at the end.
//   r: half its width, V: how fast it runs, K: how hard it pulls. up: 0 along the ground, or how high over it
// Plain numbers only, nothing imported, because the ground reads it. How streams look is in linesfx.js.
export const LN = { L: [], S: [] }, NLN = 8;
const T = Math.PI * 2, md = (v) => ((v % T) + T) % T, ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// where its middle is, u metres in. The same line as course.js pathX, so off: 0 is the way you are flying anyway
// A stream that runs inside a shape follows that shape's own line: u0 is how far into it the stream starts
export const lineX = (o, u) => { u += o.u0; return o.off + 92 * Math.sin(u / 830 + o.p1) + 38 * Math.sin(u / 337 + o.p2) + (o.M ? o.M * Math.sin(u / 74 + o.q) * ss(u / 120) : 0); };
const ends = (o, u) => ss(u / o.in) * (1 - ss((u - (o.b - o.a - o.out)) / o.out));
export const roll = (o, u) => { const f = u * o.w + o.q; return 0.5 - 0.5 * Math.cos(f + o.sk * (Math.cos(f) - 1)); };
// how much higher the ground is at x, s for all the shapes there
export function lineAt(x, s) {
  const L = LN.L; let h = 0;
  for (let i = 0; i < L.length; i++) { const o = L[i]; if (s < o.a) break; if (s > o.b) continue; const u = s - o.a, e = Math.abs(x - lineX(o, u)) - o.F; if (e > o.W * 2.6) continue;
    const y = (e - o.W) / (o.W * 0.62); h += ends(o, u) * ((1 - ss(e / o.W)) * (o.D + (o.A ? o.A * roll(o, u) : 0)) + (o.B ? o.B * Math.exp(-y * y) * (1 - ss((e - o.W * 1.5) / (o.W * 1.1))) : 0)); }
  return h;
}
// ---- the same, for the picture. uLnA: a and b from the floating origin, off, F. uLnB: W, D, A, w. uLnC: sk, q, B, M. uLnD: the two phases of the path, in, out
export const LING = `uniform vec4 uLnA[${NLN}],uLnB[${NLN}],uLnC[${NLN}],uLnD[${NLN}]; uniform float uLnN;
float lineH(vec2 p){ float h=0.; for(int i=0;i<${NLN};i++){ if(float(i)>=uLnN) break; vec4 A=uLnA[i]; if(p.y<A.x) break; if(p.y>A.y) continue; vec4 B=uLnB[i],C=uLnC[i],D=uLnD[i]; float u=p.y-A.x,L=A.y-A.x;
  float c=A.z+92.*sin(u/830.+D.x)+38.*sin(u/337.+D.y)+C.w*sin(u/74.+C.y)*smoothstep(0.,1.,u/120.), e=abs(p.x-c)-A.w; if(e>B.x*2.6) continue; float f=u*B.w+C.y, r=.5-.5*cos(f+C.x*(cos(f)-1.)), y=(e-B.x)/(B.x*.62);
  h+=smoothstep(0.,1.,u/D.z)*(1.-smoothstep(0.,1.,(u-(L-D.w))/D.w))*((1.-smoothstep(0.,1.,e/B.x))*(B.y+B.z*r)+C.z*exp(-y*y)*(1.-smoothstep(0.,1.,(e-B.x*1.5)/(B.x*1.1)))); } return h; }
`;
export const lineUni = (v, V4) => { const f = () => v(Array.from({ length: NLN }, () => new V4())); return { uLnA: f(), uLnB: f(), uLnC: f(), uLnD: f(), uLnN: v(0) }; };
// fill the uniforms with the shapes ahead of s, from the floating origin O
export function lineU(U, s, O) { let n = 0; for (const o of LN.L) { if (o.b < s - 700 || o.a > s + 5200) continue; if (n >= NLN) break; U.uLnA.value[n].set(o.a - O, o.b - O, o.off, o.F); U.uLnB.value[n].set(o.W, o.D, o.A, o.w); U.uLnC.value[n].set(o.sk, o.q, o.B, o.M); U.uLnD.value[n].set(o.p1, o.p2, o.in, o.out); n++; } U.uLnN.value = n; }

// ---- where they are. at and len in metres from the start of a world 5200 long (they stretch with it). side: 1 or -1 times this is off, and which side it is changes with the seed
// Each one was put where the pilots in dev/r9-flow found the ground flat, the way empty, or a slow player stuck
export const PLAN = {
  // a long valley between two ridges of sand, with the wind running down it, and a high spine for whoever dares
  Amber: { L: [{ at: 1000, len: 860, side: 125, F: 9, W: 62, D: 34, A: 13, lam: 235, ring: 4 }, { at: 2050, len: 1150, F: 34, W: 46, D: -16, A: 11, lam: 210, B: 15, M: 12 }],
    S: [{ at: 300, len: 480 }, { at: 1200, len: 620 }, { at: 1040, len: 760, side: 125, r: 11, V: 152 }, { at: 2080, len: 1060, r: 26 }, { at: 3300, len: 300 }, { at: 3900, len: 480 }] },
  // barrows: long green rollers, one after the other, and a sunken lane beside the first of them. 4100 to 4900 is kept free: the sleeper lies there (dev/r9-flow/QUIET.md)
  Lull: { L: [{ at: 170, len: 1580, F: 62, W: 80, A: 20, lam: 222, sk: 0.35, in: 120, out: 130 }, { at: 420, len: 760, side: 190, F: 16, W: 36, D: -14, A: 6, lam: 190, B: 13, M: 14, ring: 3 }, { at: 3490, len: 610, F: 62, W: 84, A: 17, lam: 215, sk: 0.35, in: 110, out: 120 }],
    S: [{ at: 450, len: 690, side: 190, r: 13, V: 152 }, { at: 260, len: 520 }, { at: 1240, len: 460 }, { at: 2150, len: 900, r: 17, V: 125 }, { at: 3560, len: 480 }] },
  Tide: { S: [{ at: 330, len: 420 }, { at: 900, len: 720, M: 20 }, { at: 1500, len: 520, side: 75, r: 11, V: 155, M: 22, ring: 3 }, { at: 2060, len: 460, M: 14 }, { at: 3200, len: 760, M: 20 }, { at: 4130, len: 720, M: 16 }] },
  Bloom: { L: [{ at: 1260, len: 1160, F: 34, W: 46, D: -15, A: 10, lam: 205, B: 14, M: 14 }, { at: 2520, len: 720, F: 56, W: 70, A: 18, lam: 222, sk: 0.35 }, { at: 3520, len: 880, side: 120, F: 9, W: 60, D: 34, A: 13, lam: 240, ring: 4 }],
    S: [{ at: 380, len: 420 }, { at: 1290, len: 1080 }, { at: 2560, len: 560 }, { at: 3560, len: 780, side: 120, r: 11, V: 152 }, { at: 3700, len: 460 }, { at: 4260, len: 520 }] },
  // the wind has cut its own way through the mountains
  Crown: { L: [{ at: 1720, len: 800, F: 28, W: 26, D: -14, A: 8, lam: 230, B: 42, M: 18 }, { at: 2700, len: 640, side: 130, F: 10, W: 58, D: 40, A: 12, lam: 230, ring: 3 }, { at: 3380, len: 1020, F: 30, W: 28, D: -16, A: 17, lam: 230, B: 36, M: 20 }],
    S: [{ at: 480, len: 420 }, { at: 1750, len: 740, V: 130 }, { at: 2740, len: 540, side: 130, r: 11, V: 155 }, { at: 2820, len: 420 }, { at: 3410, len: 960, V: 130 }] },
  Cinder: { L: [{ at: 1520, len: 820, F: 28, W: 38, D: -16, A: 9, lam: 215, B: 22, M: 16 }, { at: 3000, len: 860, side: 120, F: 9, W: 60, D: 34, A: 13, lam: 235, ring: 4 }],
    S: [{ at: 600, len: 480 }, { at: 1550, len: 760 }, { at: 2420, len: 440 }, { at: 3040, len: 770, side: 120, r: 11, V: 152 }, { at: 3560, len: 660 }] },
  // rollers worn into the tops, and a slot the wind goes through
  Shelf: { L: [{ at: 1060, len: 700, F: 56, W: 64, A: 18, lam: 205, in: 90, out: 110 }, { at: 1960, len: 1000, F: 28, W: 22, D: -15, A: 8, lam: 210, B: 32, M: 18 }, { at: 3050, len: 800, side: 135, F: 11, W: 15, D: -16, B: 38, M: 14, ring: 3 }, { at: 4020, len: 960, F: 56, W: 66, A: 19, lam: 215, in: 110 }],
    S: [{ at: 260, len: 420 }, { at: 1990, len: 960, V: 128 }, { at: 1420, len: 420 }, { at: 3080, len: 740, side: 135, r: 11, V: 158 }, { at: 3380, len: 620 }, { at: 4240, len: 560 }] },
  Hush: { L: [{ at: 860, len: 700, F: 32, W: 42, D: -15, A: 9, lam: 210, B: 20, M: 16 }, { at: 2520, len: 720, side: 130, F: 10, W: 58, D: 38, A: 12, lam: 230, ring: 3 }, { at: 3440, len: 860, F: 31, W: 32, D: -14, A: 9, lam: 220, B: 28, M: 18 }],
    S: [{ at: 890, len: 640 }, { at: 1700, len: 480 }, { at: 2560, len: 620, side: 130, r: 11, V: 155 }, { at: 2300, len: 380 }, { at: 3470, len: 800, r: 28, V: 126 }] },
  Squall: { S: [{ at: 480, len: 460 }, { at: 1330, len: 600, M: 20 }, { at: 2020, len: 640, M: 18 }, { at: 2720, len: 520, side: 75, r: 11, V: 158, M: 20, ring: 3 }, { at: 3160, len: 860, M: 20 }, { at: 4300, len: 500 }] },
  Horizon: { L: [{ at: 900, len: 860, F: 34, W: 44, D: -16, A: 11, lam: 215, B: 18, M: 14 }, { at: 2150, len: 780, F: 56, W: 70, A: 17, lam: 220, sk: 0.35 }, { at: 3060, len: 1000, side: 125, F: 9, W: 60, D: 36, A: 13, lam: 240, ring: 4 }],
    S: [{ at: 930, len: 960 }, { at: 2400, len: 480 }, { at: 3100, len: 900, side: 125, r: 11, V: 155 }, { at: 3380, len: 560 }, { at: 4020, len: 460 }] }
};
const shape = (o) => ({ off: 0, F: 30, W: 40, D: 0, A: 0, lam: 200, sk: 0.35, B: 0, M: 0, in: 160, out: 200, ...o }), stream = (o) => ({ off: 0, r: 26, V: 120, K: 1.05, M: 0, up: 0, ...o });
const place = (o, s0, L, seed, i) => { const a = s0 + o.at * L / 5200, x = { ...o, a, b: a + o.len, q: o.q ?? md(seed * 0.7 + i * 2.1), w: T / (o.lam || 200), p1: md(a / 830), p2: md(a / 337 + 1), u0: 0 }; if (o.side) x.off = o.side * (seed % 2 ? 1 : -1); return x; };
// put a world's lines in. Called before anything else is laid out, so everything after stands on the ground as it will be. Whatever was on this stretch before goes
export function lines(world, s0, L, seed) {
  const far = (o) => (o.b < s0 - 1 || o.a > s0 + L + 1) && o.b > s0 - 9000 && o.a < s0 + 40000; LN.L = LN.L.filter(far); LN.S = LN.S.filter(far);
  const P = world.made || world.bare && !PLAN[world.name] ? null : PLAN[world.name]; if (!P) return;
  const l = (P.L || []).map((o, i) => place(shape(o), s0, L, seed, i)), st = (P.S || []).map((o, i) => place(stream(o), s0, L, seed, i));
  for (const o of st) { const h = l.find((k) => k.off === o.off && o.a >= k.a - 1 && o.b <= k.b + 1); if (h) { o.u0 = o.a - h.a; o.p1 = h.p1; o.p2 = h.p2; o.M = h.M; o.q = h.q; } }
  LN.L.push(...l); LN.S.push(...st);
  LN.L.sort((x, y) => x.a - y.a); LN.S.sort((x, y) => x.a - y.a);
}
// how much of a stream there is at x, y, s. g: the ground (or the top of the sea) there
export function streamK(o, x, y, s, g) { const u = s - o.a; if (u < 0 || s > o.b) return 0; const d = Math.abs(x - lineX(o, u)); if (d > o.r) return 0; const h = y - g - o.up, H = o.up ? o.r : 15;
  if (h > H || o.up && h < -H) return 0; return (1 - ss((d / o.r - 0.6) / 0.4)) * ss(u / 40) * (1 - ss((s - o.b + 50) / 50)) * (1 - ss((Math.abs(h) / H - 0.6) / 0.4)); }
// one step of being carried. It only ever adds speed, and it holds you to its middle no harder than you can steer out of
export function carry(p, dt, steer, g, ev) {
  p.stream = 0; for (const o of LN.S) { if (p.s < o.a) break; if (p.s > o.b) continue; const k = streamK(o, p.x, p.y, p.s, g); if (k <= 0) continue; p.stream = Math.max(p.stream, k);
    const want = o.V * p.k.v; if (p.vs < want) p.vs += (want - p.vs) * dt * o.K * k; const u = p.s - o.a, c = lineX(o, u), m = (lineX(o, u + 4) - c) / 4;
    p.vx += (m * p.vs - (p.x - c) * 0.7 - p.vx) * dt * 1.6 * k * (Math.abs(steer) > 0.3 ? 0.15 : 1); if (p.strm !== o.a) { p.strm = o.a; ev('stream', o); } }
}
// rings along the lines that are harder to hold, so you can see there is one. h: the height of the ground
export function lineRings(s0, L, add, h) { for (const o of [...LN.L, ...LN.S]) if (o.ring && o.a > s0 && o.b < s0 + L) for (let i = 0; i < o.ring; i++) { const s = o.a + (o.b - o.a) * (0.2 + 0.62 * i / (o.ring - 1 || 1)), x = lineX(o, s - o.a); add({ t: 'gate', x, y: h(x, s) + 14, s, r: 13 }); } }
// what may not stand in the way: nothing solid on the floor of a half-pipe or in a stream
export function linesClear(out, s0, L, seed) {
  const hard = { spire: 1, stone: 1, ruin: 1, node: 1, beam: 1, maw: 1 }, all = [...LN.L.filter((o) => o.B || o.D), ...LN.S.map((o) => ({ ...o, F: o.r, W: 0 }))].filter((o) => o.b > s0 && o.a < s0 + L);
  return out.filter((o) => { if (!hard[o.t] || o.mine != null) return true; const m = (o.r || 6) * (o.t === 'ruin' ? 1.4 : 1) + 4; for (const l of all) { if (o.s < l.a - m || o.s > l.b + m) continue; if (Math.abs(o.x - lineX(l, Math.max(0, Math.min(l.b - l.a, o.s - l.a)))) < l.F + l.W * 1.2 + m) return false; } return true; });
}
