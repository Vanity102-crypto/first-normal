// Mooring, the ground of the false moon's harbour (worlds.js MOORING), as plain numbers the droplet rides and the picture draws: the very same ground for both.
// Two grounds, one at a time. Outside it is the dust of a dead moon: a long winding valley with craters in it. Inside the false moon it is a gutter of gilded plates.
// terrain.js asks here first (over) for as long as you are on it. x across, s along.
import { over } from './terrain.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const NRG = 4; // how many swells at once
export const S = { on: false, lim: 1e12, in: 0, ring: [], q: 0, qv: 0 };
export function reset() { Object.assign(S, { on: false, lim: 1e12, in: 0, ring: [], q: 0, qv: 0 }); over.h = null; over.v = null; }
// the folds of the dust and of the plates, across the way you fly: [how high, how long, how much it slants, where it starts]. Every length fits 4096
const W = [[16, 409.6, 0.0010, 0.6], [5.2, 4096 / 22, -0.0058, 2.2], [1.4, 4096 / 43, 0.0090, 0.4]], WI = [[13, 409.6, 0, 1.2], [3.2, 4096 / 25, 0.0030, 0.2]];
// the tusks that stand over the valley, one pair after another: number k is at s, w across, and leans and turns a little. klinview.js draws them, klin.js keeps you out of them
export const TUSK = 1450; export const tuskAt = (k) => ({ s: k * TUSK + 520, w: 430 + 50 * Math.sin(k * 2.4), rx: -0.05 * Math.sin(k * 1.7), ry: 0.10 * Math.sin(k * 3.1) });
export const tusk = (u) => { const a = u * 1.46; return [Math.cos(a) * (1 + 0.10 * Math.sin(u * 3.14)), -0.16 + Math.sin(a) * 1.34, 0.05 * Math.sin(u * 3), 0.115 * Math.pow(1 - u, 0.70) + 0.006]; }; // its middle line, u from the foot to the point: across, up, along, half as wide
export const HALL = 300; // how far it is from the gutter to the middle of the hall inside
const CELL = 256;
// one roll of the dice for each square of ground, in whole numbers, so the graphics card rolls the same
function dice(a, b) { let h = Math.imul(a, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA6B); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return h >>> 0; }
// the crater of the square you are in, if it has one: [x, s, how wide, how deep]. It never reaches over the edge of its own square
export function crater(x, s) { const i = Math.floor((x + CELL / 2) / CELL), q = ((s % 4096) + 4096) % 4096, j = Math.floor(q / CELL), d = dice(i + 64, j); if ((d & 255) > 175) return null; const R = 34 + (d >>> 24) / 255 * (i === 0 ? 40 : 60), m = CELL / 2 - R * 1.32, D = i === 0 ? 3 + R * 0.075 : R * 0.22; return [i * CELL + (((d >>> 8) & 255) / 127.5 - 1) * m, s - q + (j + 0.5) * CELL + (((d >>> 16) & 255) / 127.5 - 1) * m, R, D]; }
function pit(x, s) { const c = crater(x, s); if (!c) return 0; const u = Math.hypot(x - c[0], s - c[1]) / c[2]; if (u > 1.32) return 0; const b = u < 1 ? -(1 - u * u) * (1 - u * u) : 0, k = (u - 1) / 0.13; return c[3] * (b + 0.34 * Math.exp(-k * k)); }
export function floor(x, s) {
  const a = Math.abs(x); let h = 0; const q = s % 4096;
  if (S.in) { h = a < 230 ? a * a / (2 * HALL) : 230 * 230 / (2 * HALL) + (a - 230) * 0.767; for (const w of WI) h += w[0] * Math.sin(TAU * q / w[1] + w[2] * x + w[3]); }
  else { h = 84 * ss((a - 60) / 270) + pit(x, s); const e = 1 - 0.45 * ss(a / 420); for (const w of W) h += w[0] * e * Math.sin(TAU * q / w[1] + w[2] * x + w[3]); }
  for (const r of S.ring) { const d = (Math.hypot(x - r.x, s - r.s) - r.r) / r.w; if (d > -3 && d < 3) h += r.a * Math.exp(-d * d); }
  return h + S.q;
}
export const tuskY = (q) => Math.min(floor(-q.w, q.s), floor(q.w, q.s)); // how high its feet stand
// how fast the ground is coming up under you
export function lift(x, s) { let v = S.qv; for (const r of S.ring) { const d = (Math.hypot(x - r.x, s - r.s) - r.r) / r.w; if (d > -3 && d < 3) v += r.a * Math.exp(-d * d) * 2 * d * r.v / r.w; } return clamp(v, -40, 40); }
export function on() { S.on = true; over.h = (x, s) => (s < S.lim ? floor(x, s) : null); over.v = (x, s) => (s < S.lim ? lift(x, s) : null); }
// ---- the same for the shaders. p: x, and s from the floating origin (which only ever moves by 4096, and everything here fits that)
const f = (n) => n.toFixed(6), fold = (L) => L.map((w) => `${f(w[0])}*sin(${f(TAU / w[1])}*q+${f(w[2])}*p.x+${f(w[3])})`).join('+');
export const FLOOR = `uniform vec4 uRgs[${NRG}]; uniform float uRw[${NRG}]; uniform vec2 uMr; // uMr: 1 inside the false moon, and how the ground shakes
uint dice(uint a,uint b){ uint h=(a*0x9E3779B1u)^(b*0x85EBCA6Bu); h^=h>>15; h*=0x2C1B3C6Du; h^=h>>12; h*=0x297A2D39u; h^=h>>15; return h; }
vec4 crater(vec2 p){ float i=floor((p.x+128.)/256.), q=mod(p.y,4096.), j=floor(q/256.); uint d=dice(uint(int(i)+64),uint(j)); if((d&255u)>175u) return vec4(0.,0.,0.,0.); float R=34.+float(d>>24)/255.*(i==0.?40.:60.), m=128.-R*1.32, D=i==0.?3.+R*.075:R*.22; return vec4(i*256.+(float((d>>8)&255u)/127.5-1.)*m,p.y-q+(j+.5)*256.+(float((d>>16)&255u)/127.5-1.)*m,R,D); }
float mooring(vec2 p){ float a=abs(p.x), q=mod(p.y,4096.), h; if(uMr.x>.5){ h=a<230.?a*a/${f(2 * HALL)}:${f(230 * 230 / (2 * HALL))}+(a-230.)*.767; h+=${fold(WI)}; }
  else { h=84.*smoothstep(0.,1.,(a-60.)/270.); vec4 c=crater(p); if(c.z>0.){ float u=length(p-c.xy)/c.z; if(u<1.32){ float b=u<1.?-(1.-u*u)*(1.-u*u):0., k=(u-1.)/.13; h+=c.w*(b+.34*exp(-k*k)); } } h+=(${fold(W)})*(1.-.45*smoothstep(0.,420.,a)); }
  for(int i=0;i<${NRG};i++){ vec4 b=uRgs[i]; if(b.w==0.) continue; float k=(length(p-b.xy)-b.z)/uRw[i]; if(abs(k)<3.) h+=b.w*exp(-k*k); } return h+uMr.y; }
vec3 mooringN(vec2 p,float e){ float a=mooring(p+vec2(e,0.))-mooring(p-vec2(e,0.)), b=mooring(p+vec2(0.,e))-mooring(p-vec2(0.,e)); return normalize(vec3(-a,2.*e,b)); }
`;
export const uni = (v, V4, V2) => ({ uRgs: v(Array.from({ length: NRG }, () => new V4())), uRw: v(new Float32Array(NRG).fill(1)), uMr: v(new V2()) });
export function push(U, O) { U.uMr.value.set(S.in, S.q); for (let i = 0; i < NRG; i++) { const b = S.ring[i]; if (b) { U.uRgs.value[i].set(b.x, b.s - O, b.r, b.a); U.uRw.value[i] = b.w; } else U.uRgs.value[i].w = 0; } }
