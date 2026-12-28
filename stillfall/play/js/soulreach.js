// The spiral hands of the soul stage as plain numbers: their shape, where they stand, what is solid about them. The look is in soulhands.js. Nothing imported, so a flight can be played without a picture
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the hand as it is on the paper, a tenth of its size there: each finger as a line of points and how thick. y up, the fingers reaching to -x, the arm going down
export const FING = [[[[0.5, 4], [-1.2, 10], [-3.2, 15], [-4.6, 19.5]], [3.4, 2.9, 2.9, 2.75]], [[[-1.5, 3], [-6, 7.2], [-10.5, 10.6], [-14.6, 13.6]], [3.2, 2.9, 2.9, 2.6]], [[[-1.5, -1.5], [-7, 1.2], [-12.5, 3.4], [-17.8, 5.0]], [3.2, 2.85, 2.8, 2.55]], [[[1.2, -9.6], [-3, -8.8], [-6.4, -7.3], [-9.8, -5.7]], [2.8, 2.1, 2.2, 1.95]], [[[1.6, -6], [2.2, -14], [2.0, -30], [1.6, -62]], [5.2, 4.7, 5.2, 6.4]]];
export const PALM = [[1.2, 3, 5.0], [1.4, -3.5, 5.2]]; // two balls that make the palm, and how thick it is there
// ---- where they are. [where, which side, black or white, how high the middle of the palm is over the floor, how big, how far out the arm stands]
export const HANDSET = [[6590, -1, 0, 80, 4.5, 54], [6720, 1, 1, 70, 4.5, 50], [6880, -1, 1, 72, 4.6, 50], [6880, 1, 0, 60, 4.2, 56], [7110, 1, 1, 70, 4.6, 50], [7200, -1, 0, 66, 4.4, 50], [7400, -1, 1, 74, 4.9, 54], [7400, 1, 0, 58, 4.3, 58], [7560, 1, 1, 72, 4.4, 50], // over the high river
  [3042, 1, 0, 84, 2.9, 14], [4012, -1, 1, 78, 3.0, 14], [4012, 1, 0, 66, 2.8, 16], [4565, -1, 0, 82, 2.9, 14], // out of the walls of the ravine
  [10395, -1, 1, 30, 7.0, 60], [10395, 1, 0, 30, 7.0, 60]]; // and two at the foot of the climb that lift the whole river up
export const RIDE = { u: 9640, x: 46, k: 5.2, y: 3 }; // the one that lies in the giant's lake, white, back of the hand up, its fingers pointing the way you go
// how high the ridden hand is at a place on the lake (x from the middle of the lake, u along), over the water: its arm comes up out of the water like a ramp
const L2 = (px, py, a, b) => { const X = b[0] - a[0], Y = b[1] - a[1], t = clamp(((px - a[0]) * X + (py - a[1]) * Y) / (X * X + Y * Y), 0, 1); return [Math.hypot(px - a[0] - X * t, py - a[1] - Y * t), t]; };
const TURN = -0.62, CT = Math.cos(TURN), ST = Math.sin(TURN); // turned so the middle finger points up the lake
export const RQ = [Math.PI / 2, TURN];
export function rideTop(dx, du) { const { k } = RIDE, X = (dx - RIDE.x) / k, Y = (du - RIDE.u) / k; if (Math.abs(X) > 34 || Y < -70 || Y > 24) return -1e3; const x = X * CT + Y * ST, y = -X * ST + Y * CT; let h = -1e3; const see = (d, r, dip) => { if (d < r) { const v = Math.sqrt(r * r - d * d) - dip; if (v > h) h = v; } };
  for (let j = 0; j < FING.length; j++) { const [P, r] = FING[j]; for (let i = 0; i < P.length - 1; i++) { const [d, t] = L2(x, y, P[i], P[i + 1]), q = r[i] + (r[i + 1] - r[i]) * t; see(d, q, 0); } } see(Math.hypot((x - 0.8) / 5.4, (y - 1.5) / 7.4) * 3.4, 3.4, 0); see(Math.hypot((x - 1.4) / 4.8, (y + 4.5) / 6) * 3.5, 3.5, 0); const back = clamp((-y - 9) / 40, 0, 1); return h < -100 ? h : h * k + RIDE.y - back * back * 46; }
// ---- touching one that reaches over the way: how far off it you are and which way is out. o: a hand from soulrun.js. X Y Z are in the hand's own frame, metres over o.k
export function near(o, x, y, s, out) { const { k, sd } = o, X = (x - o.x) / k * sd, Y = (y - o.y) / k, Z = s / k; if (Math.abs(Z) > 6 || X < -24 || X > 12 || Y > 26) return 1e3; let best = 1e3;
  const seg = (a, b, ra, rb) => { const [, t] = L2(X, Y, a, b), qx = a[0] + (b[0] - a[0]) * t, qy = a[1] + (b[1] - a[1]) * t, dx = X - qx, dy = Y - qy, l = Math.hypot(dx, dy, Z) || 1e-3, d = l - (ra + (rb - ra) * t); if (d < best) { best = d; out[0] = dx / l * sd; out[1] = dy / l; out[2] = Z / l; } };
  const c = -o.cl * 0.16, bend = (P) => { const q = clamp((Math.hypot(P[0], P[1]) - 3) / 16, 0, 1), a = c * q * q * (3 - 2 * q) * (P[1] > -7.5 ? 1 : 0), C = Math.cos(a), S = Math.sin(a); return [C * P[0] + S * P[1], -S * P[0] + C * P[1]]; };
  for (const [P, r] of FING) for (let i = 0; i < P.length - 1; i++) seg(bend(P[i]), bend(P[i + 1]), r[i], r[i + 1]); for (const [a, b, r] of PALM) seg([a, b], [a, b + 0.01], r, r); return best * k; }
