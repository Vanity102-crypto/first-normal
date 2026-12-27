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
static void init_noise(void) { uint32_t h = 7; for (int i = 0; i < 32768; i++) { h = (h ^ (h >> 15)) * 2246822519u + 1013904223u; h = (h ^ (h >> 13)) * 3266489917u; TB[i] = (h ^ (h >> 16)) / 4294967296.0f; } }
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
#define EYX 0.305f
#define EYY 0.015f
#define EYZ 0.505f
#define EYR 0.325f
static V hd(V p) { V q = mulk(sub(p, HC), 1 / HS); return rx(q, 0.10f); } // the face looks down a little
static F hairline(F X, F z) { return 0.50f - 0.10f * X * X + (z < 0.35f ? (z - 0.35f) * 1.05f : 0); }
// hair in small tight curls, each one a shell that winds in
static F curls(V p, V c, F el0, F st) { V q = sub(p, c); F r = len(q), el = asinf(cl(q.y / r, -1, 1)), best = 9, bu = 0, bw = 0; int sgn = 1;
  int i0 = (int)floorf((el - el0) / st); for (int i = i0; i <= i0 + 1; i++) { F e = el0 + (i + 0.5f) * st, ce = cosf(e); int n = (int)fmaxf(1, roundf(6.2832f * ce / st)); F az = atan2f(q.x, q.z), f = az / 6.2832f * n - 0.5f * (i & 1); for (int j = (int)floorf(f); j <= (int)floorf(f) + 1; j++) { F a = (j + 0.5f * (i & 1)) * 6.2832f / n, du = (az - a) * ce, dw = el - e, d = sqrtf(du * du + dw * dw); if (d < best) { best = d; bu = du; bw = dw; sgn = (i + j) & 1 ? 1 : -1; } } }
  F R = st * 0.60f, k = best / R, dome = k < 1 ? sqrtf(1 - k * k) : 0, sp = 0.5f + 0.5f * cosf(atan2f(bw, bu) * sgn + k * 11); return (dome * st * 0.44f - (k < 0.95f ? sp * st * 0.10f * sst(0.05f, 0.3f, k) : 0)) * r; }
static F headsd(V p) { V q = hd(p); F X = fabsf(q.x); V m = v(X, q.y, q.z);
  F d = ell(m, v(0, 0.16f, -0.06f), v(0.78f, 0.90f, 0.93f));
  d = smin(d, ell(m, v(0, -0.26f, 0.24f), v(0.665f, 0.84f, 0.74f)), 0.10f);
  d = smin(d, ell(m, v(0, -0.80f, 0.40f), v(0.38f, 0.30f, 0.40f)), 0.22f);
  d = smin(d, ell(m, v(0.33f, -0.40f, 0.56f), v(0.29f, 0.30f, 0.27f)), 0.22f); // round of the cheek
  d = smin(d, ell(m, v(0, 0.30f, 0.56f), v(0.52f, 0.34f, 0.36f)), 0.2f); // forehead
  // the socket under the brow, and the brow itself: one clean line from the nose out and round
  d = smax(d, -ell(m, v(0.30f, 0.050f, 0.95f), v(0.25f, 0.105f, 0.130f)), 0.12f);
  { V b0 = v(0.066f, 0.135f, 0.945f), b1 = v(0.15f, 0.222f, 0.925f), b2 = v(0.30f, 0.268f, 0.860f), b3 = v(0.46f, 0.225f, 0.735f), b4 = v(0.585f, 0.115f, 0.565f);
    F b = fminf(fminf(cap(m, b0, b1, 0.024f, 0.026f), cap(m, b1, b2, 0.026f, 0.026f)), fminf(cap(m, b2, b3, 0.026f, 0.020f), cap(m, b3, b4, 0.020f, 0.004f))); d = smin(d, b, 0.090f); }
  // the nose: straight, narrow at the root, a soft tip
  { F n = cap(m, v(0, 0.13f, 0.93f), v(0, -0.27f, 1.115f), 0.056f, 0.078f); n = smin(n, ell(m, v(0, -0.300f, 1.100f), v(0.098f, 0.080f, 0.092f)), 0.05f); n = smin(n, ell(m, v(0.115f, -0.322f, 1.000f), v(0.066f, 0.062f, 0.090f)), 0.06f); n = smax(n, -ell(m, v(0.058f, -0.385f, 1.055f), v(0.028f, 0.030f, 0.045f)), 0.03f); d = smin(d, n, 0.075f); }
  // the mouth. Full lips, corners just turned up
  { d = smin(d, ell(m, v(0, -0.55f, 0.79f), v(0.31f, 0.18f, 0.20f)), 0.12f);
    F up = fminf(cap(m, v(0.0f, -0.487f, 1.012f), v(0.055f, -0.470f, 1.010f), 0.026f, 0.029f), cap(m, v(0.055f, -0.470f, 1.010f), v(0.300f, -0.497f, 0.840f), 0.029f, 0.010f)), lo = fminf(cap(m, v(0.0f, -0.592f, 0.995f), v(0.10f, -0.580f, 0.965f), 0.041f, 0.037f), cap(m, v(0.10f, -0.580f, 0.965f), v(0.275f, -0.513f, 0.855f), 0.037f, 0.012f));
    d = smin(d, up, 0.030f); d = smin(d, lo, 0.030f);
    F ln = fminf(cap(m, v(0, -0.536f, 1.045f), v(0.06f, -0.527f, 1.035f), 0.012f, 0.012f), fminf(cap(m, v(0.06f, -0.527f, 1.035f), v(0.17f, -0.530f, 0.965f), 0.012f, 0.012f), cap(m, v(0.17f, -0.530f, 0.965f), v(0.310f, -0.476f, 0.825f), 0.012f, 0.007f))); d = smax(d, -ln, 0.022f);
    d = smax(d, -cap(m, v(0, -0.385f, 1.055f), v(0, -0.445f, 1.050f), 0.018f, 0.020f), 0.05f); // under the nose
    d = smax(d, -ell(m, v(0, -0.690f, 1.02f), v(0.15f, 0.030f, 0.075f)), 0.07f); d = smin(d, ell(m, v(0, -0.835f, 0.80f), v(0.17f, 0.125f, 0.155f)), 0.10f); }
  // the eye: an opening with a lower lid round it. The upper lid is a piece of its own, it moves
  { F ball = len(sub(m, v(EYX, EYY, EYZ))); V e = v((m.x - EYX) / 0.225f, m.y - EYY, m.z); F w = 1 - e.x * e.x; F lowl = -0.062f * (w > 0 ? powf(w, 0.8f) : 0) + 0.004f + 0.020f * e.x, up = 0.100f * (w > 0 ? powf(w, 0.60f) : 0) + 0.004f + 0.020f * e.x;
    F lid = fabsf(ball - EYR - 0.012f) - 0.026f; lid = smax(lid, -(m.y - EYY) - 0.115f, 0.06f); lid = smax(lid, (m.y - EYY) - 0.135f, 0.05f); lid = smax(lid, fabsf(m.x - EYX) - 0.290f, 0.08f); lid = smax(lid, 0.60f - m.z, 0.02f); d = smin(d, lid, 0.060f);
    F op = fmaxf(fmaxf(e.y - up, lowl - e.y), -w * 0.2f); op = smax(op, 0.62f - m.z, 0.01f); op *= 0.8f; d = smax(d, -op, 0.012f); F bx = smax(fabsf(m.x - EYX) - 0.200f, fabsf(m.y - EYY) - 0.15f, 0.08f); d = smax(d, -fmaxf(fmaxf(ball - EYR - 0.017f, bx), 0.55f - m.z), 0.004f); }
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
static F torso(V p) { F X = fabsf(p.x); V m = v(X, p.y, p.z);
  F d = ell(p, v(0, 0.285f, 0.005f), v(0.212f, 0.140f, 0.165f)); d = smin(d, ell(p, v(0, 0.455f, -0.028f), v(0.225f, 0.150f, 0.150f)), 0.08f);
  d = smin(d, ell(m, v(0.085f, 0.485f, 0.050f), v(0.110f, 0.078f, 0.072f)), 0.07f); // the chest, full and at ease
  d = smin(d, ell(m, v(0.205f, 0.535f, -0.035f), v(0.085f, 0.075f, 0.082f)), 0.07f); // shoulders
  d = smin(d, cap(m, v(0, 0.61f, -0.045f), v(0.18f, 0.568f, -0.045f), 0.066f, 0.058f), 0.06f); d = smin(d, cap(p, v(0, 0.57f, -0.03f), v(0, 0.70f, -0.005f), 0.075f, 0.050f), 0.05f);
  d = smin(d, ell(p, v(0, 0.19f, -0.01f), v(0.245f, 0.10f, 0.185f)), 0.06f);
  d = smax(d, -cap(m, v(0.02f, 0.415f, 0.135f), v(0.13f, 0.425f, 0.125f), 0.004f, 0.003f), 0.02f); // under the chest
  F rb = robeline(p), on = sst(-0.004f, 0.006f, rb), th = 0.008f; d -= th * on;
  { F hem = expf(-powf((rb - 0.012f) / 0.0095f, 2)); d -= 0.0042f * hem; }
  { // the cloth hangs in long curves from his left shoulder across to his right side
    V s = v(0.215f, 0.60f, -0.02f); F r = hypotf(p.x - s.x, (p.y - s.y)), a = atan2f(p.x - s.x, -(p.y - s.y)); F t = (r * 0.9f + 0.10f * cosf(a * 1.1f + 0.5f)) * 21 + fbm(p.x * 5, p.y * 5, 1, 2) * 0.8f, am = 0.0085f * sst(0.0f, 0.05f, rb) * sst(0.02f, 0.10f, r); d -= (folds(t) - 0.5f) * am; if (FINE) d -= (folds(t * 2.0f + 0.3f) - 0.5f) * am * 0.22f; }
  return d; }
static F legs(V p) { F X = fabsf(p.x);
  V kn[2] = { v(-0.435f, 0.085f, 0.185f), v(0.435f, 0.085f, 0.185f) };
  F d = ell(p, v(0, 0.165f, -0.02f), v(0.265f, 0.115f, 0.205f));
  for (int i = 0; i < 2; i++) { F s = i ? 1 : -1; d = smin(d, cap(p, v(s * 0.12f, 0.130f, -0.03f), kn[i], 0.112f, 0.080f), 0.05f); }
  F s1 = cap(p, kn[0], v(0.13f, 0.090f, 0.315f), 0.075f, 0.050f), s2 = cap(p, kn[1], v(-0.13f, 0.128f, 0.305f), 0.075f, 0.048f); F sh = smin(s1, s2, 0.025f); d = smin(d, sh, 0.045f);
  // cloth over the legs: folds that run round each knee and fan out in the middle
  F r = hypotf(X - 0.435f, p.z - 0.185f), a = atan2f(p.y - 0.085f, 0.45f - X); F t = X * 13 - (p.z - 0.1f) * 9 * sst(0.0f, 0.3f, X) + fbm(p.x * 4, p.y * 4, p.z * 4, 2) * 1.0f; F am = 0.0085f * sst(0.62f, 0.35f, X) * sst(0.02f, 0.08f, X); d -= (folds(t) - 0.5f) * am; if (FINE) d -= (folds(t * 2 + 0.2f) - 0.5f) * am * 0.2f; (void)r; (void)a;
  // the feet on top of it, soles up
  for (int i = 0; i < 2; i++) { F s = i ? 1 : -1; V c = i ? v(0.155f, 0.128f, 0.255f) : v(-0.155f, 0.165f, 0.235f); V q = ry(sub(p, c), s * 0.35f); F f = ell(q, v(0, 0, 0), v(0.090f, 0.024f, 0.037f)); f = smin(f, ell(q, v(s * 0.075f, 0.004f, 0.0f), v(0.030f, 0.024f, 0.028f)), 0.02f); for (int k = 0; k < 5; k++) f = smin(f, ell(q, v(-s * (0.092f - k * 0.004f), 0.006f, -0.026f + k * 0.0135f), v(0.017f, 0.009f, 0.0066f)), 0.006f); d = smin(d, f, 0.012f); }
  // a fan of cloth in front, under the crossed shins
  { V q = sub(p, v(0, 0.045f, 0.315f)); F an = atan2f(q.x, 0.12f - q.y * 0.2f + fmaxf(q.z, -0.05f)); F f = ell(p, v(0, 0.040f, 0.27f), v(0.20f, 0.030f, 0.135f)); f -= (folds(an * 5.5f) - 0.5f) * 0.010f; d = smin(d, f, 0.02f); }
  return d; }
// the mountain: ridges that come down off his back and shoulders, and the shelf he sits on
static F mountain(V p) { F X = fabsf(p.x); F n = ridge(p.x * 2.1f + 1.7f, p.y * 1.0f, p.z * 1.6f, FINE ? 5 : 3);
  F top = 0.53f - powf(cl(X - 0.10f, 0, 2) * 0.86f, 1.15f) * 0.62f + (n - 0.45f) * 0.20f + 0.05f * noise(p.x * 3.1f, 2.2f, 0.7f);
  F d1 = (p.y - top) * 0.5f; d1 = smax(d1, p.z + 0.13f + (0.45f - p.y) * 0.05f - (n - 0.5f) * 0.16f - sst(0.30f, 0.9f, X) * 0.16f, 0.05f); // behind him
  F sh = 0.035f + 0.03f * noise(p.x * 4, 1.0f, p.z * 4); F R = hypotf(p.x / 0.74f, (p.z - 0.02f) / 0.52f); F d2 = smax((p.y - sh), (R - 1 - (n - 0.5f) * 0.18f - (0.03f - p.y) * 0.35f) * 0.42f, 0.03f); // the shelf
  F d = smin(d1, d2, 0.05f); if (FINE) { d += strata(p, 34) * 0.0055f + fbm(p.x * 22, p.y * 14, p.z * 22, 4) * 0.007f; } else d += strata(p, 34) * 0.003f; return d; }
static F figsd(V p) { F d = smin(torso(p), legs(p), 0.035f); return (d + weather(p, 1)) * 0.85f; }
static F mountsd(V p) { return mountain(p) * 0.6f; }
static F bodysd(V p) { return smin(figsd(p), mountsd(p), 0.03f); }

// ---------- an arm, hanging straight down from the shoulder: 0 to -0.32 to the elbow, -0.61 to the wrist. Bent by the game
static F armsd(V p) { F d = cap(p, v(0, 0, 0), v(0, -0.32f, 0), 0.068f, 0.050f); d = smin(d, ell(p, v(0.004f, -0.045f, 0), v(0.076f, 0.095f, 0.074f)), 0.04f); d = smin(d, ell(p, v(0, -0.17f, 0.014f), v(0.060f, 0.10f, 0.060f)), 0.03f); d = smin(d, cap(p, v(0, -0.32f, 0), v(0, -0.61f, 0), 0.050f, 0.036f), 0.03f); d = smin(d, ell(p, v(0, -0.385f, 0.004f), v(0.058f, 0.090f, 0.054f)), 0.035f);
  // a sleeve of cloth down to past the elbow
  F an = atan2f(p.x, p.z); F t = p.y * 17 + 0.9f * cosf(an + 0.4f) + fbm(p.x * 9, p.y * 7, p.z * 9, 2) * 1.6f; F on = sst(-0.475f, -0.465f, p.y); d -= on * (0.007f + (folds(t) - 0.5f) * 0.009f * (0.45f + 0.55f * cosf(an - 0.5f))); { F e = (p.y + 0.468f) / 0.007f; d -= 0.006f * expf(-e * e); }
  return (d + weather(p, 0.8f)) * 0.85f; }

// ---------- the open hand: palm toward +z, fingers down -y, spread a little. Bones are in sculpt.c, the same numbers
typedef struct { F x, y, a, l[3], r; } Fin; // where it starts, how it leans, the length of each bone, how thick
static const Fin FG[4] = { { -0.0355f, -0.0960f, -0.17f, { 0.0360f, 0.0225f, 0.0175f }, 0.0108f }, { -0.0120f, -0.1010f, -0.055f, { 0.0420f, 0.0270f, 0.0195f }, 0.0116f }, { 0.0120f, -0.1000f, 0.055f, { 0.0395f, 0.0250f, 0.0190f }, 0.0113f }, { 0.0345f, -0.0930f, 0.18f, { 0.0315f, 0.0200f, 0.0165f }, 0.0100f } };
static V fj(int f, int k) { const Fin *g = &FG[f]; F L = 0; for (int i = 0; i < k; i++) L += g->l[i]; F s = sinf(g->a), c = cosf(g->a); return v(g->x + s * L, g->y - c * L, 0.002f + L * 0.05f); }
static const V TH[4] = { { -0.026f, -0.022f, 0.006f }, { -0.0555f, -0.0520f, 0.0135f }, { -0.0740f, -0.0800f, 0.0165f }, { -0.0840f, -0.1010f, 0.0165f } };
static F handsd(V p) { F d = 1; V w = v(p.x, p.y, p.z);
  // the palm: a slab that is fuller at the heel and hollow in the middle
  { V q = v(p.x, p.y + 0.052f, p.z); F wd = 0.0420f + 0.0050f * cl((-p.y - 0.02f) * 14, 0, 1); V c = v(fabsf(q.x) - wd + 0.012f, fabsf(q.y) - 0.050f + 0.012f, fabsf(q.z) - 0.0155f + 0.012f); d = len(v(fmaxf(c.x, 0), fmaxf(c.y, 0), fmaxf(c.z, 0))) + fminf(fmaxf(c.x, fmaxf(c.y, c.z)), 0) - 0.012f; }
  d = smin(d, ell(p, v(-0.027f, -0.038f, 0.0105f), v(0.0195f, 0.0330f, 0.0160f)), 0.012f); d = smin(d, ell(p, v(0.029f, -0.040f, 0.0095f), v(0.0155f, 0.0340f, 0.0130f)), 0.012f); d = smin(d, ell(p, v(0, -0.0870f, 0.0085f), v(0.040f, 0.0125f, 0.0110f)), 0.010f);
  d = smax(d, -ell(p, v(0.002f, -0.0580f, 0.0330f), v(0.020f, 0.024f, 0.0190f)), 0.012f);
  d = smin(d, cap(p, v(0, 0.030f, 0), v(0, -0.020f, 0), 0.0345f, 0.0330f), 0.020f); // the wrist
  // lines worn into the palm
  if (FINE && p.z > 0) { F a = cap(v(p.x, p.y, 0), v(-0.046f, -0.080f, 0), v(-0.004f, -0.030f, 0), 0, 0), b = cap(v(p.x, p.y, 0), v(-0.040f, -0.0800f, 0), v(0.036f, -0.060f, 0), 0, 0), c = cap(v(p.x, p.y, 0), v(0.044f, -0.078f, 0), v(-0.018f, -0.0925f, 0), 0, 0); F e = fminf(a, fminf(b, c)) / 0.0013f; d += 0.0016f * expf(-e * e); }
  for (int f = 0; f < 4; f++) { V a = fj(f, 0), b = fj(f, 1), c = fj(f, 2), e = fj(f, 3); F r = FG[f].r; V a0 = add(a, mulk(sub(a, b), 0.55f)); F g = cap(w, a0, b, r * 1.04f, r * 0.96f); g = smin(g, cap(w, b, c, r * 0.96f, r * 0.88f), 0.004f); g = smin(g, cap(w, c, e, r * 0.90f, r * 0.70f), 0.004f);
    for (int k = 0; k < 3; k++) { V m0 = mulk(add(fj(f, k), fj(f, k + 1)), 0.5f); m0.z += r * 0.36f; g = smin(g, ell(w, m0, v(r * 0.78f, FG[f].l[k] * 0.44f, r * 0.80f)), 0.004f); } // the pads
    if (FINE) { for (int k = 1; k < 3; k++) { V j = fj(f, k), n = nrm(sub(fj(f, k), fj(f, k - 1))); F q = dot(sub(w, j), n); if (p.z > j.z) g += 0.0011f * expf(-powf(q / 0.0011f, 2)); } }
    if (FINE && p.z < 0) { V tip = fj(f, 3); F q = ell(w, v(tip.x, tip.y + 0.004f, tip.z - r * 0.74f), v(r * 0.52f, 0.0078f, r * 0.30f)); g = smin(g, q, 0.0012f); }
    d = smin(d, g, 0.0060f); }
  { F g = smin(cap(w, TH[0], TH[1], 0.0165f, 0.0128f), cap(w, TH[1], TH[2], 0.0125f, 0.0112f), 0.006f); g = smin(g, cap(w, TH[2], TH[3], 0.0113f, 0.0082f), 0.005f); d = smin(d, g, 0.012f); }
  return (d + weather(v(p.x * 2, p.y * 2, p.z * 2), 0.28f)) * 0.9f; }
