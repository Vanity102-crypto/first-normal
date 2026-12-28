// The seated mountain, as distances. Everything in units of his height: x across, y up, z out in front.
// Shapes melt into each other, then the weather gets at them. sculpt.c finds the skin and bakes the fine detail.
#include <math.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
typedef float F;
typedef struct { F x, y, z; } V;
static inline V v(F x, F y, F z) { V a = {x, y, z}; return a; }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V mulk(V a, F k) { return v(a.x * k, a.y * k, a.z * k); }
static inline F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline F len(V a) { return sqrtf(dot(a, a)); }
static inline V nrm(V a) { F l = len(a); return l > 1e-12f ? mulk(a, 1 / l) : v(0, 1, 0); }
static inline V crs(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline F cl(F v, F a, F b) { return v < a ? a : v > b ? b : v; }
static inline F mix(F a, F b, F k) { return a + (b - a) * k; }
static inline F sst(F a, F b, F x) { F t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static inline F fract(F x) { return x - floorf(x); }
static F TB[32768];
static void init_face(void);
static void init_noise(void) { uint32_t h = 7; for (int i = 0; i < 32768; i++) { h = (h ^ (h >> 15)) * 2246822519u + 1013904223u; h = (h ^ (h >> 13)) * 3266489917u; TB[i] = (h ^ (h >> 16)) / 4294967296.0f; } init_face(); }
static inline F hh(int x, int y, int z) { return TB[(x & 31) | (y & 31) << 5 | (z & 31) << 10]; }
static F noise(F x, F y, F z) { F X = floorf(x), Y = floorf(y), Z = floorf(z), u = x - X, w = y - Y, q = z - Z; int i = (int)X, j = (int)Y, k = (int)Z; u = u * u * u * (u * (u * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10); q = q * q * q * (q * (q * 6 - 15) + 10);
  return mix(mix(mix(hh(i, j, k), hh(i + 1, j, k), u), mix(hh(i, j + 1, k), hh(i + 1, j + 1, k), u), w), mix(mix(hh(i, j, k + 1), hh(i + 1, j, k + 1), u), mix(hh(i, j + 1, k + 1), hh(i + 1, j + 1, k + 1), u), w), q) * 2 - 1; }
static F fbm(F x, F y, F z, int o) { F s = 0, a = 0.5; for (int i = 0; i < o; i++) { s += noise(x, y, z) * a; F X = x * 1.6f + y * 1.2f, Y = -x * 1.2f + y * 1.6f; x = X + 3.1f; y = Y - 1.7f; z = z * 2.03f + 5.3f; a *= 0.5f; } return s; }
static F ridge(F x, F y, F z, int o) { F s = 0, a = 0.5, w = 1; for (int i = 0; i < o; i++) { F n = 1 - fabsf(noise(x, y, z)); n *= n; s += n * a * w; w = cl(n * 1.6f, 0, 1); F X = x * 1.6f + y * 1.2f, Y = -x * 1.2f + y * 1.6f; x = X + 3.1f; y = Y - 1.7f; z = z * 2.03f + 5.3f; a *= 0.5f; } return s; }
static inline F smin(F a, F b, F k) { F h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * 0.25f; }
static inline F smax(F a, F b, F k) { return -smin(-a, -b, k); }
static inline F ell(V p, V c, V r) { F a = (p.x - c.x) / r.x, b = (p.y - c.y) / r.y, d = (p.z - c.z) / r.z, k0 = sqrtf(a * a + b * b + d * d), A = a / r.x, B = b / r.y, C = d / r.z, k1 = sqrtf(A * A + B * B + C * C); return k1 > 1e-9f ? k0 * (k0 - 1) / k1 : -fminf(r.x, fminf(r.y, r.z)); }
static inline F cap(V p, V a, V b, F r1, F r2) { V d = sub(b, a), q = sub(p, a); F t = cl(dot(q, d) / dot(d, d), 0, 1); return len(sub(q, mulk(d, t))) - mix(r1, r2, t); }
static inline V rx(V p, F a) { F c = cosf(a), s = sinf(a); return v(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
static inline V rz(V p, F a) { F c = cosf(a), s = sinf(a); return v(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }
static inline V ry(V p, F a) { F c = cosf(a), s = sinf(a); return v(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
extern int FINE; // 0: only the big shapes (for the mesh), 1: with the carving and the weather on top (for the maps)

// ---------- stone. What age does to it: long cracks, layers that weather at different rates, chips off every edge
static F strata(V p, F k) { F w = fbm(p.x * 3, p.y * 3, p.z * 3, 2) * 0.03f, y = (p.y + w + p.x * 0.05f) * k, n = noise(3.7f, y, 1.3f) * 0.6f + noise(8.1f, y * 2.7f, 4.4f) * 0.4f; return n; }
static F crack(V p, F k, F w) { V q = v(p.x * k + fbm(p.x * k, p.y * k, p.z * k, 3) * 1.4f, p.y * k * 0.7f + fbm(p.y * k + 9, p.x * k, p.z * k, 3) * 1.4f, p.z * k); F n = fabsf(noise(q.x, q.y, q.z)); F m = sst(0.1f, 0.5f, noise(p.x * k * 0.4f + 5, p.y * k * 0.4f, p.z * k * 0.4f)); return m * (1 - sst(0, w, n)); }
static F weather(V p, F k) { if (!FINE) return fbm(p.x * 9, p.y * 9, p.z * 9, 2) * 0.004f * k;
  F d = fbm(p.x * 9, p.y * 9, p.z * 9, 2) * 0.004f * k; d += strata(p, 46) * 0.0016f * k; d += fbm(p.x * 60, p.y * 60, p.z * 60, 4) * 0.0014f * k; d += crack(p, 5, 0.03f) * 0.004f * cl(k * 2 - 0.9f, 0, 1);
  return d; }

// ---------- the head. h: in head units (a tenth of his height), from the middle of it
#define HC v(0, 0.776f, 0.010f)
#define HS 0.114f
#define EYX 0.312f
#define EYY 0.015f
#define EYZ 0.490f
#define EYR 0.325f
#define EOX 0.368f // the middle of the opening. The ball sits a little nearer the nose, so that it goes round the side of his face as the face does
#define EOW 0.142f
static V hd(V p) { V q = mulk(sub(p, HC), 1 / HS); return rx(q, 0.10f); } // the face looks down a little
static F hairline(F X, F z) { return 0.585f - 0.16f * X * X + (z < 0.35f ? (z - 0.35f) * 1.05f : 0); }
// hair in small tight curls, each one a shell that winds in
static F curls(V p, V c, F el0, F st) { V q = sub(p, c); F r = len(q), el = asinf(cl(q.y / r, -1, 1)), best = 9, bu = 0, bw = 0; int sgn = 1;
  int i0 = (int)floorf((el - el0) / st); for (int i = i0; i <= i0 + 1; i++) { F e = el0 + (i + 0.5f) * st, ce = cosf(e); int n = (int)fmaxf(1, roundf(6.2832f * ce / st)); F az = atan2f(q.x, q.z), f = az / 6.2832f * n - 0.5f * (i & 1); for (int j = (int)floorf(f); j <= (int)floorf(f) + 1; j++) { F a = (j + 0.5f * (i & 1)) * 6.2832f / n, du = (az - a) * ce, dw = el - e, d = sqrtf(du * du + dw * dw); if (d < best) { best = d; bu = du; bw = dw; sgn = (i + j) & 1 ? 1 : -1; } } }
  F R = st * 0.60f, k = best / R, dome = k < 1 ? sqrtf(1 - k * k) : 0, sp = 0.5f + 0.5f * cosf(atan2f(bw, bu) * sgn + k * 11); return (dome * st * 0.44f - (k < 0.95f ? sp * st * 0.10f * sst(0.05f, 0.3f, k) : 0)) * r; }
// his face is Callum's drawing: high wide brows, small eyes under heavy lids set far apart, a broad nose with long sides and big curled nostrils, wide flat calm lips.
// headbase is the face with nothing on it. What is drawn on it is laid along that surface
static F headbase(V m) { F d = ell(m, v(0, 0.16f, -0.06f), v(0.78f, 0.90f, 0.93f));
  d = smin(d, ell(m, v(0, -0.26f, 0.22f), v(0.700f, 0.84f, 0.74f)), 0.10f);
  d = smin(d, ell(m, v(0, -0.80f, 0.38f), v(0.42f, 0.30f, 0.40f)), 0.22f);
  d = smin(d, ell(m, v(0.40f, -0.36f, 0.50f), v(0.27f, 0.30f, 0.27f)), 0.22f); // round of the cheek
  d = smin(d, ell(m, v(0, 0.33f, 0.52f), v(0.56f, 0.34f, 0.36f)), 0.2f); return d; } // forehead
static F faceZ(F x, F y) { F z = 1.5f; for (int i = 0; i < 90; i++) { F d = headbase(v(x, y, z)); if (d < 0.0004f) break; z -= d * 0.8f; if (z < 0) break; } return z; }
#define NB_ 9
// brow, the edges of the lips and the line between them, as he drew them. dense() rounds them
static const F brow_[NB_][2] = {{0.070f, 0.205f}, {0.112f, 0.278f}, {0.170f, 0.345f}, {0.245f, 0.394f}, {0.330f, 0.416f}, {0.415f, 0.408f}, {0.495f, 0.372f}, {0.565f, 0.315f}, {0.620f, 0.245f}};
static const F ul_[7][2] = {{0.000f, -0.428f}, {0.075f, -0.421f}, {0.150f, -0.427f}, {0.235f, -0.436f}, {0.320f, -0.448f}, {0.400f, -0.466f}, {0.465f, -0.492f}};
static const F ll_[7][2] = {{0.000f, -0.642f}, {0.090f, -0.641f}, {0.185f, -0.630f}, {0.275f, -0.610f}, {0.355f, -0.580f}, {0.420f, -0.543f}, {0.468f, -0.502f}};
static const F ml_[7][2] = {{0.000f, -0.530f}, {0.080f, -0.525f}, {0.160f, -0.524f}, {0.250f, -0.520f}, {0.335f, -0.514f}, {0.420f, -0.504f}, {0.485f, -0.491f}};
static F BL[33][2], U2[33][2], L2[33][2], M2[33][2]; static V BR[33];
static void dense(const F (*a)[2], int n, F (*o)[2]) { for (int i = 0; i < 33; i++) { F t = i / 32.0f * (n - 1); int k = (int)t; if (k > n - 2) k = n - 2; F u = t - k; for (int c = 0; c < 2; c++) { F p1 = a[k][c], p2 = a[k + 1][c], p0 = k ? a[k - 1][c] : 2 * p1 - p2, p3 = k < n - 2 ? a[k + 2][c] : 2 * p2 - p1; o[i][c] = 0.5f * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); } } }
static void init_face(void) { dense(brow_, NB_, BL); dense(ul_, 7, U2); dense(ll_, 7, L2); dense(ml_, 7, M2); for (int i = 0; i < 33; i++) BR[i] = v(BL[i][0], BL[i][1], faceZ(BL[i][0], BL[i][1])); }
// how far a place on the face is from a drawn line, seen from in front. at: how far along it, 0 to 1. sd: which side
static F line2(F x, F y, const F (*L)[2], int n, F *at, F *sd) { F b = 9; for (int i = 0; i + 1 < n; i++) { F ax = L[i][0], ay = L[i][1], bx = L[i + 1][0] - ax, by = L[i + 1][1] - ay, t = cl(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by), 0, 1), dx = x - ax - bx * t, dy = y - ay - by * t, d = sqrtf(dx * dx + dy * dy); if (d < b) { b = d; if (at) *at = (i + t) / (n - 1); if (sd) *sd = bx * dy - by * dx; } } return b; }
static inline F bump(F d, F w) { F k = d / w; return k < 1 ? (1 - k * k) * (1 - k * k) : 0; }
static F headsd(V p) { V q = hd(p); F X = fabsf(q.x); V m = v(X, q.y, q.z); F d = headbase(m);
  F fr = sst(0.25f, 0.50f, m.z); // only on the front of him
  // under the brow the bone goes back, and the lid hangs full in it
  d = smax(d, -ell(m, v(0.40f, 0.205f, 0.93f), v(0.235f, 0.105f, 0.165f)), 0.16f);
  if (d < 0.15f && m.z > 0.2f && q.y > 0.05f && q.y < 0.62f) { F b = 9; for (int i = 0; i < 32; i++) { F t0 = i / 32.0f, t1 = (i + 1) / 32.0f; F r0 = 0.010f + 0.032f * sinf(3.1416f * powf(t0, 0.8f)), r1 = 0.010f + 0.032f * sinf(3.1416f * powf(t1, 0.8f)); b = smin(b, cap(m, BR[i], BR[i + 1], r0, r1), 0.014f); } d = smin(d, b + 0.003f, 0.038f);
    F at = 0, sd = 0, l = line2(X * 0.985f, q.y - 0.040f, BL, 33, &at, &sd); d += 0.010f * bump(l, 0.020f) * fr * sst(0.02f, 0.2f, at) * sst(0.98f, 0.8f, at); } // the second line of the brow, cut in above it
  // the nose. Broad all the way down, its long sides bending in and out again, a round end, and a nostril on each side that curls like a wave
  { F y = q.y, w = 0.150f + 0.080f * sst(0.02f, 0.26f, y) + 0.030f * sst(0.02f, -0.20f, y); F zt = mix(0.985f, 1.150f, sst(0.22f, -0.27f, y)); V a = v(m.x / w, 0, (m.z - (zt - 0.21f)) / 0.21f); F n = (powf(powf(fabsf(a.x), 2.6f) + powf(fmaxf(a.z, 0), 2.6f), 1 / 2.6f) - 1) * fminf(w, 0.21f) * 0.8f; n = smax(n, y - 0.27f, 0.12f); n = smax(n, -y - 0.330f, 0.10f);
    n = smin(n, ell(m, v(0, -0.275f, 1.090f), v(0.135f, 0.098f, 0.112f)), 0.06f); d = smin(d, n, 0.050f);
    F al = ell(m, v(0.206f, -0.255f, 0.945f), v(0.150f, 0.122f, 0.112f)); d = smin(d, al, 0.042f);
    F ax = X - 0.200f, ay = q.y + 0.250f, r = hypotf(ax, ay * 1.1f), an = atan2f(ay, ax) * 57.296f; if (an > 90) an -= 360; // from the top, out and round underneath to the inside: 90 down to -270
    { F u = (75 - an) / 290, R = 0.082f - 0.050f * u * u; if (u > 0 && u < 1) d += 0.017f * bump(fabsf(r - R), 0.024f) * sst(0.0f, 0.35f, u) * sst(1.0f, 0.75f, u) * sst(0.86f, 0.97f, m.z); } // the curl
    V o = sub(m, v(0.185f, -0.362f, 0.985f)); F no = ell(v(o.x, o.y - 2.2f * o.x * o.x, o.z), v(0, 0, 0), v(0.074f, 0.030f, 0.075f)); d = smax(d, -no, 0.022f); }
  // the mouth: two long flat lips, as wide as his cheeks let them be, shut on something he knows
  if (d > 0.35f || q.y > -0.15f) {} else { d = smin(d, ell(m, v(0, -0.535f, 0.69f), v(0.62f, 0.165f, 0.270f)), 0.12f);
    if (d < 0.15f && m.z > 0.2f && q.y < -0.36f && q.y > -0.76f) { F at = 0, su = 0, sl = 0, du = line2(X, q.y, U2, 33, &at, &su), dl = line2(X, q.y, L2, 33, NULL, &sl), dm = line2(X, q.y, M2, 33, &at, NULL); int in = su < 0 && sl > 0 && X < 0.464f; F ed = fminf(du, dl), sg = in ? ed : -ed; F body = sst(-0.014f, 0.022f, sg), full = sinf(1.5708f * cl(sg / 0.050f, 0, 1));
    d -= (0.021f * body + 0.021f * full) * fr; d += 0.028f * bump(dm, 0.017f) * fr; d += 0.008f * bump(hypotf(X - 0.500f, q.y + 0.492f), 0.050f) * fr; }
    { F u = cl((q.y + 0.445f) / 0.085f, 0, 1); d += 0.012f * bump(X, 0.040f) * sst(0, 0.25f, u) * sst(1.0f, 0.75f, u) * fr; }
    d = smax(d, -ell(m, v(0, -0.728f, 1.00f), v(0.22f, 0.028f, 0.075f)), 0.07f); d = smin(d, ell(m, v(0, -0.850f, 0.78f), v(0.19f, 0.125f, 0.155f)), 0.10f); }
  // the eye: a small opening low under a heavy lid. The upper lid is a piece of its own, it moves
  { F ball = len(sub(m, v(EYX, EYY, EYZ))), ex = (m.x - EOX) / EOW, ey = m.y - EYY, w = 1 - ex * ex, lowl = -0.040f * (w > 0 ? powf(w, 0.8f) : 0) + 0.002f, up = 0.080f * (w > 0 ? powf(w, 0.55f) : 0) + 0.002f;
    F lid = fabsf(ball - EYR - 0.010f) - 0.030f; lid = smax(lid, hypotf((m.x - EOX) / 0.235f, (ey - 0.025f) / 0.140f) * 0.14f - 0.14f, 0.05f); lid = smax(lid, 0.50f - m.z, 0.02f); d = smin(d, lid, 0.070f);
    { F cx = (X - EOX) / 0.185f, yy = EYY + 0.108f - 0.022f * cx * cx - 0.006f * cx; if (fabsf(cx) < 1.2f) d += 0.020f * bump(fabsf(m.y - yy), 0.022f) * fr * sst(1.15f, 0.6f, fabsf(cx)); } // where the lid folds
    { F cx = (X - EOX) / 0.160f, yy = EYY - 0.078f + 0.028f * cx * cx; if (fabsf(cx) < 1.1f) d += 0.008f * bump(fabsf(m.y - yy), 0.020f) * fr * sst(1.05f, 0.5f, fabsf(cx)); }
    F skin = d; F op = fmaxf(fmaxf(ey - up, lowl - ey), -w * 0.15f); op = smax(op, 0.56f - m.z, 0.01f); op *= 0.8f; d = smax(d, -op, 0.012f); F bx = smax(fabsf(m.x - EOX) - 0.135f, fabsf(ey) - 0.105f, 0.06f); d = smax(d, -fmaxf(fmaxf(ball - EYR - 0.017f, fmaxf(bx, skin + 0.030f)), 0.50f - m.z), 0.004f); }
  // the mark between the brows: a small coil. It is shut until the end
  { F r = hypotf(q.x, q.y - 0.30f), a = atan2f(q.y - 0.30f, q.x); if (r < 0.12f && q.z > 0.5f) { F k = r / 0.075f; d -= 0.020f * (k < 1 ? sqrtf(1 - k * k) : 0); if (FINE && k < 1) d += 0.006f * (0.5f + 0.5f * cosf(a + k * 12)); } }
  // long ears
  { V e = ry(sub(m, v(0.80f, -0.02f, -0.03f)), -0.35f); F er = ell(e, v(0, 0.06f, 0), v(0.075f, 0.30f, 0.185f)); er = smax(er, -ell(e, v(0.07f, 0.06f, 0.03f), v(0.055f, 0.21f, 0.115f)), 0.04f); er = smin(er, cap(e, v(0.02f, 0.14f, 0.05f), v(0.0f, -0.10f, 0.05f), 0.022f, 0.026f), 0.03f); F lo = ell(e, v(-0.015f, -0.50f, 0.035f), v(0.052f, 0.36f, 0.090f)); lo = smax(lo, -ell(e, v(0.0f, -0.52f, 0.035f), v(0.12f, 0.20f, 0.030f)), 0.03f); er = smin(er, lo, 0.05f); d = smin(d, er, 0.05f); }
  // neck, with the three lines
  { F n = cap(m, v(0, -0.70f, 0.00f), v(0, -1.9f, -0.25f), 0.41f, 0.52f); F yy = q.y + 0.25f * q.z; for (int i = 0; i < 3; i++) { F w = (yy + 1.02f + i * 0.17f) / 0.022f; n += 0.022f * expf(-w * w); } d = smin(d, n, 0.12f); }
  // the hair and the rise on top of it
  { F hl = hairline(X, m.z), base = ell(m, v(0, 0.17f, -0.09f), v(0.835f, 0.93f, 0.97f)), us = ell(m, v(0, 1.02f, -0.16f), v(0.40f, 0.40f, 0.41f)); F t = base < us - 0.02f ? 0 : 1; F h = smin(base, us, 0.10f); F edge = (hl - q.y) * 0.75f;
    if (FINE) h -= t > 0.5f ? curls(q, v(0, 1.02f, -0.16f), -0.6f, 0.155f) * 1.0f : curls(q, v(0, 0.17f, -0.09f), -1.2f, 0.088f); else h -= 0.022f; h = smax(h, edge, 0.035f); d = smin(d, h, 0.02f); }
  d = d * HS * 0.9f; F face = sst(0.45f, 0.75f, q.z) * sst(0.62f, 0.4f, q.y) * sst(-1.05f, -0.85f, q.y); return d + weather(p, mix(0.75f, 0.22f, face)); }
// the upper lid, in head units round the middle of the eye: a piece of a shell with a rolled edge. It turns about x to open
static F lidsd(V p) { V q = mulk(p, 1 / HS); F r = len(q), roll = 0.010f * expf(-powf(q.y / 0.016f, 2)); F d = r - EYR - 0.013f - roll; d = smax(d, -q.y, 0.010f); d = smax(d, 0.10f - q.z, 0.01f); d = smax(d, fabsf(q.x) - 0.232f, 0.01f); return d * HS * 0.9f; }

// ---------- the body, sat as it sits: legs, lap, robe, the rock he comes out of
static F folds(F t) { F s = fract(t) * 2 - 1; F a = 1 - fabsf(s); return a * a * (3 - 2 * a); } // a round ridge and a tight valley
static F robeline(V p) { // which side of the hem you are on: over his left shoulder (+x), under his right arm. >0 is covered
  F ln = p.x + 0.205f - (p.y - 0.30f) * 0.98f + (p.y > 0.55f ? (p.y - 0.55f) * 0.55f : 0); return p.z > -0.06f ? ln : ln + (-0.06f - p.z) * 2.2f; }
static F torso(V p) { F X = sqrtf(p.x * p.x + 0.0009f); V m = v(X, p.y, p.z);
  F d = ell(p, v(0, 0.285f, 0.005f), v(0.212f, 0.140f, 0.165f)); d = smin(d, ell(p, v(0, 0.455f, -0.028f), v(0.225f, 0.150f, 0.150f)), 0.08f);
  d = smin(d, ell(m, v(0.085f, 0.485f, 0.050f), v(0.110f, 0.078f, 0.072f)), 0.07f); // the chest, full and at ease
  d = smin(d, ell(m, v(0.205f, 0.535f, -0.035f), v(0.085f, 0.075f, 0.082f)), 0.07f); // shoulders
  d = smin(d, cap(m, v(0, 0.61f, -0.045f), v(0.18f, 0.568f, -0.045f), 0.066f, 0.058f), 0.06f); d = smin(d, cap(p, v(0, 0.57f, -0.03f), v(0, 0.70f, -0.005f), 0.075f, 0.050f), 0.05f);
  d = smin(d, ell(p, v(0, 0.19f, -0.01f), v(0.245f, 0.10f, 0.185f)), 0.06f);
  F rb = robeline(p), on = sst(-0.004f, 0.006f, rb), th = 0.008f; d -= th * on;
  { F hem = expf(-powf((rb - 0.012f) / 0.0095f, 2)); d -= 0.0042f * hem; }
  { // the cloth hangs in long curves from his left shoulder across to his right side
    V s = v(0.215f, 0.60f, -0.02f); F r = hypotf(p.x - s.x, (p.y - s.y)), a = atan2f(p.x - s.x, -(p.y - s.y)); F t = (r * 0.9f + 0.10f * cosf(a * 1.1f + 0.5f)) * 21 + fbm(p.x * 5, p.y * 5, 1, 2) * 0.8f, am = 0.0085f * sst(0.0f, 0.05f, rb) * sst(0.02f, 0.10f, r); d -= (folds(t) - 0.5f) * am; if (FINE) d -= (folds(t * 2.0f + 0.3f) - 0.5f) * am * 0.22f; }
  return d; }
static F legs(V p) { F X = sqrtf(p.x * p.x + 0.0004f);
  F d = ell(p, v(0, 0.165f, -0.02f), v(0.265f, 0.115f, 0.205f));
  for (int i = 0; i < 2; i++) { F q = i ? 1 : -1; d = smin(d, cap(p, v(q * 0.12f, 0.130f, -0.03f), v(q * 0.430f, 0.085f, 0.170f), 0.112f, 0.080f), 0.05f); }
  // his right shin lies on the rock and goes in under the other leg. his left lies over it, and that foot rests up on the thigh with its sole to the sky
  F s1 = smin(cap(p, v(-0.430f, 0.085f, 0.175f), v(-0.08f, 0.078f, 0.318f), 0.078f, 0.062f), cap(p, v(-0.08f, 0.078f, 0.318f), v(0.24f, 0.070f, 0.235f), 0.062f, 0.050f), 0.03f);
  F s2 = smin(cap(p, v(0.430f, 0.085f, 0.175f), v(0.10f, 0.112f, 0.312f), 0.078f, 0.064f), cap(p, v(0.10f, 0.112f, 0.312f), v(-0.075f, 0.140f, 0.287f), 0.064f, 0.040f), 0.05f);
  F sh = smin(s1, s2, 0.018f); d = smin(d, sh, 0.045f);
  // the cloth is drawn from knee to knee: long folds that sag in the middle and gather at the ends
  { F ang = atan2f(p.y - 0.085f, p.z - 0.20f + 0.10f * X), w = fbm(p.x * 3.2f + 2, p.y * 5, p.z * 5, 2); F t = ang * 1.75f + 1.1f * X * X * 6 + w * 1.5f + (p.x > 0 ? 0.35f : 0) * sst(0, 0.1f, X), g = sst(-0.45f, 0.25f, noise(p.x * 5 + 9, ang * 1.3f, 3.3f)); F am = 0.0125f * g * sst(0.50f, 0.36f, X) * sst(-0.02f, 0.06f, p.z) * sst(0.26f, 0.18f, p.y) * sst(0.02f, 0.06f, p.y); d -= (folds(t) - 0.45f) * am; if (FINE) d -= (folds(t * 2.3f + 0.2f) - 0.45f) * am * 0.22f; }
  { V h = v(-0.070f, 0.152f, 0.286f), e = v(-0.252f, 0.176f, 0.203f), ax = nrm(sub(e, h)), up = nrm(v(-0.12f, 0.86f, 0.50f)); up = nrm(sub(up, mulk(ax, dot(up, ax)))); V sd = crs(ax, up), q = sub(p, h); F L = len(sub(e, h)), u = dot(q, ax), w = dot(q, sd), n = dot(q, up); // u: heel to toes, w: across, n: out of the sole
    F k = cl(u / L, 0, 1), W = mix(0.0270f, 0.0385f, sst(0.15f, 0.75f, k)), T = mix(0.0270f, 0.0150f, sst(0.05f, 0.8f, k)); F ft = ell(v(u, w, n), v(0.020f, 0, 0), v(0.040f, 0.0285f, 0.0270f)); { V z = v(u - cl(u, 0.02f, L - 0.028f), w, n); F a = z.y / W, b = z.z / T, c = z.x / 0.022f, K = sqrtf(a * a + b * b + c * c); ft = smin(ft, (K - 1) * T, 0.012f); }
    ft = smin(ft, ell(v(u, w, n), v(L * 0.70f, 0.004f, 0.0040f), v(0.026f, 0.034f, 0.0150f)), 0.010f); ft = smax(ft, -ell(v(u, w, n), v(L * 0.40f, -0.016f, 0.0370f), v(0.050f, 0.024f, 0.0180f)), 0.016f); // the ball of the foot, and its arch
    for (int i = 0; i < 5; i++) { F y0 = -0.0285f + i * 0.0142f + (i ? 0.003f : 0), ln = i == 0 ? 0.0300f : 0.0270f - i * 0.0030f, r = i == 0 ? 0.0105f : 0.0076f - i * 0.0004f; F st = L - 0.016f - (i > 1 ? (i - 1) * 0.0045f : 0); F tt = cap(v(u, w, n), v(st, y0 * 0.94f, 0.0f), v(st + ln, y0 * 1.02f, 0.0030f), r * 0.92f, r); ft = smin(ft, tt, 0.0045f); }
    ft = smax(ft, -n - 0.030f, 0.01f); d = smin(d, ft, 0.014f); }
  // a fan of cloth in front, under the crossed shins
  { V q = sub(p, v(0, 0.045f, 0.315f)); F an = atan2f(q.x, 0.12f - q.y * 0.2f + fmaxf(q.z, -0.05f)); F f = ell(p, v(0, 0.040f, 0.27f), v(0.20f, 0.030f, 0.135f)); f -= (folds(an * 2.9f + 0.5f * noise(p.x * 9, 1, 5)) - 0.5f) * 0.008f * (0.6f + 0.6f * noise(p.x * 7, 4, 2)); d = smin(d, f, 0.02f); }
  return d; }
// the mountain: ridges that come down off his back and shoulders, and the shelf he sits on
static F mountain(V p) { F X = fabsf(p.x); F n = ridge(p.x * 2.1f + 1.7f, p.y * 1.0f, p.z * 1.6f, FINE ? 5 : 3);
  F top = 0.53f - powf(cl(X - 0.10f, 0, 2) * 0.86f, 1.15f) * 0.62f + (n - 0.45f) * 0.20f + 0.05f * noise(p.x * 3.1f, 2.2f, 0.7f);
  F d1 = (p.y - top) * 0.5f; d1 = smax(d1, p.z + 0.13f + (0.45f - p.y) * 0.05f - (n - 0.5f) * 0.16f - sst(0.30f, 0.9f, X) * 0.16f, 0.05f); // behind him
  F sh = 0.035f + 0.03f * noise(p.x * 4, 1.0f, p.z * 4); F R = hypotf(p.x / 0.74f, (p.z - 0.02f) / 0.52f); F d2 = smax((p.y - sh), (R - 1 - (n - 0.5f) * 0.18f - (0.03f - p.y) * 0.35f) * 0.42f, 0.03f); // the shelf
  F d = smin(d1, d2, 0.05f); if (FINE) { d += strata(p, 34) * 0.0055f + fbm(p.x * 22, p.y * 14, p.z * 22, 4) * 0.007f; } else d += strata(p, 34) * 0.003f; return d; }
static F figsd(V p) { F d = smin(torso(p), legs(p), 0.060f); return (d + weather(p, FINE ? 0.55f : 0.5f)) * 0.85f; }
static F mountsd(V p) { return mountain(p) * 0.6f; }
static F bodysd(V p) { return smin(figsd(p), mountsd(p), 0.03f); }

static F cloth(F an, F y, F f, F sl, F seed) { F c = cosf(an), q = sinf(an), w = fbm(c * 0.9f + seed, y * f * 0.35f, q * 0.9f, 2) * 1.5f, t = y * f + sl * cosf(an - 0.6f) + w, a = folds(t) - 0.45f, g = sst(-0.25f, 0.35f, noise(c * 1.1f + seed * 3, y * f * 0.55f, q * 1.1f)); F b = folds(y * f * 0.62f - sl * 1.7f * sinf(an + 0.4f) + seed + w * 0.7f) - 0.45f; return a * g * 0.75f + b * (1 - g) * 0.8f; } // about -.4 to .5
// ---------- an arm, hanging straight down from the shoulder: 0 to -0.32 to the elbow, -0.61 to the wrist. Bent by the game
static F armsd(V p) { F d = cap(p, v(0, 0, 0), v(0, -0.32f, 0), 0.068f, 0.050f); d = smin(d, ell(p, v(0.004f, -0.045f, 0), v(0.076f, 0.095f, 0.074f)), 0.04f); d = smin(d, ell(p, v(0, -0.17f, 0.014f), v(0.060f, 0.10f, 0.060f)), 0.03f); d = smin(d, cap(p, v(0, -0.32f, 0), v(0, -0.61f, 0), 0.050f, 0.0250f), 0.03f); d = smin(d, ell(p, v(0, -0.395f, 0.004f), v(0.056f, 0.105f, 0.052f)), 0.045f);
  // a sleeve of cloth down to past the elbow
  F an = atan2f(p.x, p.z), on = sst(-0.475f, -0.465f, p.y), gather = expf(-powf((p.y + 0.325f) / 0.075f, 2)); d -= on * (0.008f + cloth(an, p.y, 9, 1.7f, 1.3f) * (0.012f + 0.009f * gather) * (0.55f + 0.45f * cosf(an - 0.3f)) * sst(0.05f, -0.03f, p.y) + (FINE ? cloth(an, p.y, 21, 1.3f, 4.1f) * 0.0016f * sst(0.05f, -0.03f, p.y) : 0)); { F e = (p.y + 0.468f) / 0.006f; d -= 0.0045f * expf(-e * e); }
  return (d + weather(p, 0.45f)) * 0.85f; }

// his right arm, which the robe leaves bare: round at the shoulder, soft, no hard muscle
static F baresd(V p) { F d = cap(p, v(0, 0, 0), v(0, -0.32f, 0), 0.062f, 0.0440f); d = smin(d, ell(p, v(0.002f, -0.050f, 0.002f), v(0.072f, 0.100f, 0.070f)), 0.05f); d = smin(d, ell(p, v(0, -0.185f, 0.016f), v(0.053f, 0.105f, 0.050f)), 0.05f); d = smin(d, ell(p, v(0, -0.200f, -0.018f), v(0.050f, 0.110f, 0.046f)), 0.05f);
  d = smin(d, cap(p, v(0, -0.32f, 0), v(0, -0.61f, 0), 0.0440f, 0.0250f), 0.03f); d = smin(d, ell(p, v(0, -0.405f, 0.002f), v(0.054f, 0.110f, 0.048f)), 0.05f); d = smin(d, ell(p, v(0, -0.322f, -0.030f), v(0.024f, 0.028f, 0.020f)), 0.03f);
  if (FINE) { F e = (p.y + 0.318f) / 0.0016f; d += 0.0012f * expf(-e * e) * sst(0.0f, 0.03f, p.z); e = (p.y + 0.588f + 0.10f * p.x * p.x / 0.03f) / 0.0011f; d += 0.0008f * expf(-e * e); } // the bend of the elbow, the line at the wrist
  return (d + weather(p, 0.22f)) * 0.88f; }

// ---------- the open hand: palm toward +z, fingers down -y, spread a little. Bones are in sculpt.c, the same numbers
typedef struct { F x, y, a, l[3], r; } Fin; // where it starts, how it leans, the length of each bone, how thick
static const Fin FG[4] = { { -0.0355f, -0.0960f, -0.17f, { 0.0410f, 0.0256f, 0.0199f }, 0.0108f }, { -0.0120f, -0.1010f, -0.055f, { 0.0479f, 0.0308f, 0.0222f }, 0.0116f }, { 0.0120f, -0.1000f, 0.055f, { 0.0450f, 0.0285f, 0.0217f }, 0.0113f }, { 0.0345f, -0.0930f, 0.18f, { 0.0359f, 0.0228f, 0.0188f }, 0.0100f } };
static V fj(int f, int k) { const Fin *g = &FG[f]; F L = 0; for (int i = 0; i < k; i++) L += g->l[i]; F s = sinf(g->a), c = cosf(g->a); return v(g->x + s * L, g->y - c * L, 0.002f + L * 0.05f); }
static const V TH[4] = { { -0.026f, -0.022f, 0.006f }, { -0.0555f, -0.0520f, 0.0135f }, { -0.0740f, -0.0800f, 0.0165f }, { -0.0840f, -0.1010f, 0.0165f } };
static F along(F x, const F (*T)[2], int n) { if (x <= T[0][0]) return T[0][1]; for (int i = 1; i < n; i++) if (x < T[i][0]) { F t = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); t = t * t * (3 - 2 * t); return mix(T[i - 1][1], T[i][1], t); } return T[n - 1][1]; }
static F bez(F x, F y, const F *c) { F best = 1, px = c[0], py = c[1]; for (int i = 1; i <= 10; i++) { F t = i / 10.0f, u = 1 - t, qx = u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], qy = u * u * c[1] + 2 * u * t * c[3] + t * t * c[5]; F dx = qx - px, dy = qy - py, k = cl(((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy), 0, 1), d = hypotf(x - px - dx * k, y - py - dy * k) + 0.0012f * powf(fabsf((i - 1 + k) / 5 - 1), 6); best = fminf(best, d); px = qx; py = qy; } return best; }
// a finger, long and even: one smooth tube along its bones, a little fuller where the pulp of the tip is, barely narrower between the joints
static F finger(V p, V a, V e, F r, const F *l, int nl, F back) { V ax = sub(e, a); F L = len(ax); ax = mulk(ax, 1 / L); V q = sub(p, a); F s = dot(q, ax); V up = nrm(sub(v(0, 0, 1), mulk(ax, ax.z))), sd = crs(up, ax); F u = dot(q, sd), w = dot(q, up); F E = L - r * 0.72f, t = cl(s, -back, E), k = cl(t / L, 0, 1);
  F R = r * (1.03f - 0.17f * k - 0.17f * k * k * k); F c = 0; for (int i = 0; i < nl; i++) { c += l[i]; R += r * 0.030f * expf(-powf((t - c) / (r * 0.75f), 2)); } // the joints
  F pulp = r * 0.085f * expf(-powf((t - (L - r * 1.35f)) / (r * 1.0f), 2)); F ww = w > 0 ? w / 1.03f : w / 0.93f; F d = sqrtf(u * u + ww * ww + (s - t) * (s - t)) - R - (w > 0 ? pulp * cl(w / R, 0, 1) : 0);
  if (FINE) { c = 0; for (int i = 0; i < nl; i++) { c += l[i]; F g = expf(-powf((s - c) / 0.00075f, 2)) + (i == 0 ? 0.6f * expf(-powf((s - c - 0.0026f) / 0.0007f, 2)) : 0); if (w > 0) d += 0.00050f * g * sst(0.15f, 0.7f, w / R); else d += 0.00022f * sinf((s - c) * 3000) * expf(-powf((s - c) / 0.0030f, 2)) * sst(0.4f, 0.8f, -w / R); }
    if (w < 0) { F ns = (s - (L - r * 0.62f)) / (r * 0.78f), nu = u / (r * 0.56f), n = sqrtf(ns * ns * (ns < 0 ? 1 : 0.75f) + nu * nu); d += 0.00055f * expf(-powf((n - 1) / 0.10f, 2)) - 0.00025f * sst(1.0f, 0.85f, n); } } // the nail
  return d; }
static F handsd(V p) { F d;
  // from the wrist to the knuckles: oval, wider and thinner as it goes, and rounded off along the line of the knuckles
  static const F WD[6][2] = { { -0.112f, 0.0415f }, { -0.090f, 0.0440f }, { -0.062f, 0.0425f }, { -0.030f, 0.0365f }, { -0.004f, 0.0305f }, { 0.012f, 0.0285f } }, TK[6][2] = { { -0.112f, 0.0100f }, { -0.090f, 0.0125f }, { -0.055f, 0.0155f }, { -0.025f, 0.0190f }, { -0.004f, 0.0225f }, { 0.012f, 0.0235f } };
  { F W = along(p.y, WD, 6), T = along(p.y, TK, 6), a = fabsf(p.x - 0.001f) / W, b = fabsf(p.z + 0.0005f) / T, P = 2.5f, k = powf(powf(a, P) + powf(b, P), 1 / P), m = powf(fmaxf(k, 1e-3f), 1 - P), gx = powf(a, P - 1) * m / W, gz = powf(b, P - 1) * m / T; d = (k - 1) / fmaxf(hypotf(gx, gz), 1 / W); d = smax(d, -p.y - 0.1125f + 5.5f * (p.x - 0.002f) * (p.x - 0.002f), 0.012f); d = smax(d, p.y - 0.020f, 0.020f); }
  d = smin(d, cap(p, v(-0.013f, -0.022f, 0.0070f), v(-0.0440f, -0.0480f, 0.0110f), 0.0165f, 0.0128f), 0.024f); // the ball of the thumb
  d = smin(d, ell(p, v(0.0265f, -0.040f, 0.0060f), v(0.0155f, 0.0400f, 0.0130f)), 0.022f); // the other side of the heel
  d = smin(d, ell(p, v(0.001f, -0.0930f, 0.0050f), v(0.0390f, 0.0150f, 0.0095f)), 0.018f); // the pad under the fingers
  d = smax(d, -ell(p, v(0.003f, -0.0600f, 0.0345f), v(0.022f, 0.028f, 0.0190f)), 0.020f); // the hollow
  for (int f = 0; f < 4; f++) { V a = fj(f, 0), b = fj(f, 1); if (p.z < 0) d -= 0.0007f * expf(-powf((p.x - a.x) / 0.0050f, 2)) * expf(-powf((p.y - a.y) / 0.0075f, 2)) + 0.00035f * expf(-powf((p.x - a.x * mix(1, 0.4f, cl((p.y - a.y) / 0.08f, 0, 1))) / 0.0022f, 2)) * sst(-0.085f, -0.070f, p.y) * sst(-0.02f, -0.04f, p.y); (void)b; } // knuckles, and the cords of the back
  if (FINE && p.z > 0) { static const F LN[3][6] = { { -0.0415f, -0.0750f, 0.0060f, -0.0640f, -0.0065f, -0.0130f }, { -0.0415f, -0.0765f, -0.0050f, -0.0730f, 0.0290f, -0.0520f }, { 0.0430f, -0.0800f, 0.0120f, -0.0790f, -0.0080f, -0.0965f } }; F e = 1; for (int i = 0; i < 3; i++) e = fminf(e, bez(p.x, p.y, LN[i])); d += 0.00080f * expf(-powf(e / 0.0010f, 2)); }
  for (int f = 0; f < 4; f++) d = smin(d, finger(p, fj(f, 0), fj(f, 3), FG[f].r, FG[f].l, 2, 0.020f), 0.0085f);
  { V m = TH[1]; F l1 = len(sub(TH[2], TH[1])); V tip = add(TH[3], mulk(nrm(sub(TH[3], TH[2])), 0.0085f)); F g = cap(p, TH[0], TH[1], 0.0150f, 0.0118f); (void)l1; g = smin(g, cap(p, m, TH[2], 0.0119f, 0.0110f), 0.010f); static const F none[1] = { 0 }; g = smin(g, finger(p, TH[2], tip, 0.0112f, none, 0, 0.002f), 0.008f);
    g = smin(g, cap(p, v(-0.0440f, -0.0570f, 0.0070f), v(-0.0360f, -0.0780f, 0.0030f), 0.0085f, 0.0070f), 0.016f); d = smin(d, g, 0.016f); } // the thumb, and the skin between it and the first finger
  return (d + (FINE ? fbm(p.x * 40, p.y * 40, p.z * 40, 3) * 0.0006f : 0)) * 0.88f; }
