// The ground of the soul stage, as plain numbers: the droplet rides them and the picture draws the very same ones (terrain.js asks here first while you are on it).
// It is not land like the other worlds. It is one long way down, cut under a black lake, written as a table: a row every 5 metres with where the middle runs, how high the floor is,
// how wide it is, how it curls up at the sides, where the walls end. u is metres from the start of the stage, d is metres to the side of the middle.
// The whole journey is in the knots below. Between two knots everything eases, so a list of crests and hollows is a line of hills.
// Nothing imported, because the ground reads it.
export const SL = 12100, STEP = 5, U0 = 330, U1 = 12000, N = Math.round(SL / STEP) + 1; // from U0 to U1 the ground is this; before and after it is the lake
// the stretches, by name: where each one starts
export const AT = { lake: 0, falls: U0, stair: 800, ravine: 2700, drop: 3560, bearers: 5000, river: 6460, house: 7720, giant: 9320, rise: 10350, end: 11960 };
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const knots = (K) => { let i = 0; return (u) => { if (u < K[i][0]) i = 0; while (i < K.length - 2 && K[i + 1][0] <= u) i++; const [a, x] = K[i], [b, y] = K[i + 1]; return x + (y - x) * ss((u - a) / (b - a)); }; };
export const pathU = (s) => 92 * Math.sin(s / 830) + 38 * Math.sin(s / 337 + 1); // course.js pathX
// how high the floor is: crests and hollows
const F = [[0, 0], [300, 0], [336, 0.9], [770, -250], [862, -231], [1030, -292], [1132, -270], [1310, -328], [1415, -304], [1600, -364], [1705, -339], [1890, -399], [2000, -373], [2190, -434], [2290, -410], [2480, -456], [2560, -442], [2690, -466],
  [2765, -452], [2950, -494], [3040, -478], [3220, -516], [3310, -499], [3490, -534], [3560, -529], [3665, -592], [3770, -574], [3920, -604], [4010, -586], [4190, -622], [4280, -604], [4460, -638], [4560, -620], [4750, -654], [4850, -637], [5010, -668],
  [5090, -656], [5270, -700], [5365, -682], [5540, -718], [5640, -700], [5815, -736], [5915, -717], [6090, -752], [6180, -738], [6270, -756], [6480, -688],
  [6690, -726], [6790, -706], [6970, -746], [7065, -724], [7250, -772], [7345, -752], [7530, -790], [7610, -776], [7730, -792],
  [7880, -812], [7970, -795], [8150, -828], [8240, -811], [8420, -842], [8510, -825], [8690, -856], [8780, -840], [8960, -870], [9050, -854], [9290, -884],
  [10330, -884], [10650, -690], [10715, -697], [11010, -502], [11075, -509], [11365, -322], [11430, -329], [11690, -152], [11745, -156], [11976, 0], [SL, 0]];
// half the floor, how far the walls take to get where they go, how much the floor curls up at the sides, how high the ground outside is
const Wd = [[0, 130], [340, 130], [720, 84], [860, 66], [2560, 58], [2740, 40], [3300, 34], [3560, 40], [3920, 40], [4120, 31], [4700, 35], [4890, 37], [5010, 66], [5200, 88], [6240, 84], [6470, 27], [7600, 27], [7780, 62], [9140, 62], [9340, 760], [10230, 760], [10420, 120], [11700, 96], [11962, 260], [SL, 260]];
const Ww = [[0, 40], [700, 30], [2600, 26], [2760, 13], [4800, 14], [5100, 40], [6200, 40], [6440, 3], [7620, 3], [7760, 10], [9180, 10], [9360, 260], [10200, 260], [10400, 3], [SL, 3]];
const Cv = [[0, 0], [340, 0], [760, 14], [2600, 15], [2760, 7], [4900, 7], [5100, 13], [6200, 13], [6480, 17], [7600, 17], [7760, 5], [9150, 5], [9330, 0], [10260, 0], [10520, 15], [11700, 15], [11950, 0], [SL, 0]];
const Hi = [[0, 0], [820, 0], [1500, -96], [2600, -262], [2760, -276], [3560, -352], [4800, -462], [5150, -470], [6200, -540], [6440, -900], [7600, -980], [7760, -640], [9150, -690], [9360, -640], [10180, -640], [10400, -1100], [11700, -520], [11990, -200], [SL, -200]];
// half the river in it, half the island where it parts (and to which side the island leans), how rough the ground outside is, 1 where there is no ground outside at all, only the drop
const Rv = [[0, 900], [340, 900], [700, 80], [900, 34], [2600, 28], [2800, 13], [4800, 13], [5100, 34], [6200, 34], [6460, 27], [7620, 27], [7760, 9], [9150, 9], [9300, 760], [10250, 760], [10450, 120], [SL, 260]];
const Is = [[0, 0], [SL, 0]];
const Rg = [[0, 0], [820, 0], [1300, 70], [2600, 60], [4900, 46], [6200, 40], [6460, 110], [7620, 110], [7800, 60], [9300, 90], [10300, 90], [10460, 20], [SL, 0]];
const Op = [[0, 0], [6380, 0], [6470, 1], [7640, 1], [7720, 0], [10280, 0], [10420, 1], [11990, 1], [SL, 1]];
// extra bends on top of the path's own: gentle in the stair, a bob run on top of the river
const Bn = [[0, 0], [900, 0], [1240, 26], [1700, -26], [2150, 24], [2560, 0], [3000, 9], [3420, -9], [4100, 10], [4500, -10], [4900, 0], [6480, 0], [6720, 34], [7000, -36], [7290, 34], [7540, -18], [7700, 0], [10420, 0], [10800, 40], [11200, -40], [11560, 24], [11800, 0], [SL, 0]];
const ISH = 84, ISW = 9; // how high an island stands and how quickly
export const S = { on: false, a: 0, T: null, ring: [], tile: null, py: 1e9 }; // tile(u, d): the floor that is still there over the river, or null. ring: swells running out over the lake. py: how high you are
// the table. Four rows of four: [mid x, floor, half floor, curl] [outside, wall, island, river] [rough, open, -, -]
let made = null, key = null;
export function lay(a) {
  S.a = a; if (key === a) return; key = a; const f = [F, Wd, Ww, Cv, Hi, Rv, Is, Rg, Op, Bn].map(knots), T = made || (made = new Float32Array(N * 4 * 3));
  for (let i = 0; i < N; i++) { const u = i * STEP, [y, w, ww, c, h, r, is, rg, op, bn] = f.map((g) => g(u)); T.set([pathU(a + u) + bn, y, w, c], i * 4); T.set([h, ww, is, r], (N + i) * 4); T.set([rg, op, 0, 0], (2 * N + i) * 4); } S.T = T; S.v = (S.v || 0) + 1;
}
const get = (u, r, c) => { const T = S.T, f = clamp(u / STEP, 0, N - 1.001), i = f | 0, k = f - i, j = (r * N + i) * 4 + c; return T[j] + (T[j + 4] - T[j]) * k; };
export const mid = (u) => get(u, 0, 0), half = (u) => get(u, 0, 2), curl = (u) => get(u, 0, 3), lip = (u) => get(u, 1, 0), wallW = (u) => get(u, 1, 1), isle = (u) => get(u, 1, 2), riverW = (u) => get(u, 1, 3), open = (u) => get(u, 2, 1);
// the floor, smooth through the rows so nothing you ride has corners in it
export function floor(u) { const T = S.T, f = clamp(u / STEP, 0, N - 1.001), i = f | 0, k = f - i, g = (j) => T[clamp(j, 0, N - 1) * 4 + 1], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); }
const rough = (x, u) => 0.5 + 0.28 * Math.sin(x * 0.0113 + 1.7 * Math.sin(u * 0.0031)) + 0.22 * Math.sin(u * 0.0147 + 1.3 * Math.sin(x * 0.0071 + 0.8));
export function groundU(x, u) {
  const dx = x - mid(u), d = Math.abs(dx), w = half(u), W = wallW(u), c = curl(u), f = floor(u); let h;
  if (d < w) { h = f + c * (d / w) * (d / w); if (S.ring.length) h += rings(x, u); const I = isle(u); if (I > 0.5) h += ISH * ss(1 - (d - I) / ISW) * ss(I / 14); if (S.palm && u > 9250 && u < 9860) { const t = S.palm(dx, u, f); if (t > h && S.py > t - 5) h = t; } if (S.tile) { const t = S.tile(u, dx); if (t != null && t > h && S.py > t - 4) h = t; } return h; }
  if (open(u) > 0.5 && d < w + 12 && S.py > f + c - 5) return f + c * (d / w) * (d / w); // the high river has an edge that holds you (soulrun.js sides), so nothing you touch is ever a sheer drop
  const H = lip(u) + get(u, 2, 0) * rough(x, u) * ss((d - w - W) / 90); return f + c + (H - f - c) * ss((d - w) / W);
}
function rings(x, u) { let h = 0; for (const r of S.ring) { const e = Math.hypot(x - r.x, u - r.u) - r.r, q = e / r.w; if (q > -2.6 && q < 2.6) h += r.h * Math.exp(-q * q); } return h; }
function ringV(x, u) { let v = 0; for (const r of S.ring) { const e = Math.hypot(x - r.x, u - r.u) - r.r, q = e / r.w; if (q > -2.6 && q < 2.6) v += r.h * Math.exp(-q * q) * 2 * q / r.w * r.v; } return clamp(v, -30, 30); }
// what terrain.js asks: how high it is here, or null where it is not ours
export function soulH(x, s) { const u = s - S.a; return u > U0 && u < U1 ? groundU(x, u) : null; }
export function soulV(x, s) { if (!S.ring.length) return 0; const u = s - S.a; return u > U0 && u < U1 ? ringV(x, u) : 0; }
// ---- the same for the shaders. uSoA: where the stage starts from the floating origin, 1 when it is there
const g = (n) => n.toFixed(5);
export const SOLAND = `uniform highp sampler2D uSoT; uniform vec4 uSoA; uniform vec4 uSoRg[6];
vec4 soR(float u,int r){ float f=clamp(u/${g(STEP)},0.,${g(N - 1.01)}); int i=int(f); return mix(texelFetch(uSoT,ivec2(i,r),0),texelFetch(uSoT,ivec2(i+1,r),0),f-float(i)); }
float soRough(vec2 q){ return .5+.28*sin(q.x*.0113+1.7*sin(q.y*.0031))+.22*sin(q.y*.0147+1.3*sin(q.x*.0071+.8)); }
float soS(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
// q: x, and u metres along
float soulG(vec2 q,vec4 A,vec4 B,vec4 C){ float d=abs(q.x-A.x), w=A.z; if(d<w){ float h=A.y+A.w*d*d/(w*w); if(B.z>.5) h+=${g(ISH)}*soS(1.-(d-B.z)/${g(ISW)})*soS(B.z/14.); if(uSoA.z>.5) for(int i=0;i<6;i++){ vec4 r=uSoRg[i]; if(r.w<=0.) continue; float e=(length(q-r.xy)-r.z)/34.; h+=r.w*exp(-e*e); } return h; }
  float H=B.x+C.x*soRough(q)*soS((d-w-B.y)/90.); return mix(A.y+A.w,H,soS((d-w)/B.y)); }
float soulLand(vec2 p){ vec2 q=vec2(p.x,p.y-uSoA.x); return soulG(q,soR(q.y,0),soR(q.y,1),soR(q.y,2)); }
bool soulIn(vec2 p){ return uSoA.y>.5&&p.y>uSoA.x+${g(U0)}&&p.y<uSoA.x+${g(U1)}; }
`;
