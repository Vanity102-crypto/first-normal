// ./sculpt mesh piece cell out | ./sculpt attr piece in out | ./sculpt map piece side W H x0 y0 x1 y1 out
// mesh: the skin on a grid (surface nets). attr: for any points, pull them onto the skin, then normal, how open to the sky, and whether the front map sees them.
// map: what the fine carving looks like from the front (side 1) or the back (side -1): normal x, y, openness, and how deep
#include "sdf.h"
#include <omp.h>
int FINE = 0;
#include "monk.h"
static int PC; static int OTHER = 0; // when working out shade, the rest of him counts too
static F one(int k, V p) { switch (k) { case 0: return figsd(p); case 1: return headsd(p); case 2: return mountsd(p); case 3: return armsd(p); case 4: return handsd(p); case 5: return lidsd(p); } return monksd(k - 6, p); }
static F f(V p) { return one(PC, p); }
static F fa(V p) { F d = f(p); if (PC == 0) d = fminf(d, fminf(mountsd(p), p.y > 0.56f ? headsd(p) : 1)); if (PC == 1 || PC == 2) d = fminf(d, figsd(p)); return d; }
static const F BX[6][6] = { { -0.56f, -0.02f, -0.26f, 0.56f, 0.72f, 0.46f }, { -0.14f, 0.56f, -0.14f, 0.14f, 0.96f, 0.17f }, { -1.35f, -0.30f, -0.50f, 1.35f, 0.75f, 0.62f }, { -0.1f, -0.66f, -0.1f, 0.1f, 0.09f, 0.1f }, { -0.1f, -0.222f, -0.05f, 0.07f, 0.034f, 0.05f }, { -0.04f, -0.01f, -0.002f, 0.04f, 0.06f, 0.05f } };
static V grad(V p, F e) { F a = f(v(p.x + e, p.y - e, p.z - e)), b = f(v(p.x - e, p.y - e, p.z + e)), c = f(v(p.x - e, p.y + e, p.z - e)), d = f(v(p.x + e, p.y + e, p.z + e)); return nrm(v(a - b - c + d, -a - b + c + d, -a + b - c + d)); }
static F open_(V p, V n, F R) { // how much of the sky a point sees: rays through the half sphere, a little further each time
  V t = fabsf(n.y) < 0.9f ? nrm(crs(n, v(0, 1, 0))) : nrm(crs(n, v(1, 0, 0))), b = crs(n, t); F s = 0; int N = 28; for (int i = 0; i < N; i++) { F u = (i + 0.5f) / N, r = sqrtf(u), a = i * 2.39996f, z = sqrtf(1 - u); V d = add(add(mulk(t, r * cosf(a)), mulk(b, r * sinf(a))), mulk(n, z)); F q = R * 0.02f, m = 1; for (int k = 0; k < 14 && q < R; k++) { F h = fa(add(p, add(mulk(n, R * 0.008f), mulk(d, q)))); if (h < R * 0.002f) { m = q / R * 0.5f; break; } m = fminf(m, 6 * h / q); q += fmaxf(h, R * 0.02f); } s += cl(m, 0, 1); } return s / N; }
int main(int c, char **A) { init_noise(); PC = atoi(A[2]); monk_init();
  if (!strcmp(A[1], "mesh")) { F s = atof(A[3]), lo[3], hi[3]; if (PC < 6) for (int i = 0; i < 3; i++) { lo[i] = BX[PC][i]; hi[i] = BX[PC][i + 3]; } else for (int i = 0; i < 3; i++) { lo[i] = MBX[PC - 6][i]; hi[i] = MBX[PC - 6][i + 3]; } int n[3]; for (int i = 0; i < 3; i++) n[i] = (int)ceilf((hi[i] - lo[i]) / s) + 1; size_t N = (size_t)n[0] * n[1] * n[2]; F *g = malloc(N * 4); 
#pragma omp parallel for schedule(dynamic, 1)
    for (int k = 0; k < n[2]; k++) for (int j = 0; j < n[1]; j++) for (int i = 0; i < n[0]; ) { F d = f(v(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s)); size_t q = i + (size_t)n[0] * (j + (size_t)n[1] * k); int sk = (int)(fabsf(d) / s * 0.55f); if (sk < 1) sk = 1; for (int m = 0; m < sk && i < n[0]; m++, i++) g[q + m] = d; }
    int *id = malloc(N * 4); memset(id, 255, N * 4); size_t cap_ = 1 << 20, nv = 0; F *P = malloc(cap_ * 12); static const int E[12][2] = { {0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7} };
#define G(i, j, k) g[(i) + (size_t)n[0] * ((j) + (size_t)n[1] * (k))]
#define I(i, j, k) id[(i) + (size_t)n[0] * ((j) + (size_t)n[1] * (k))]
    for (int k = 0; k < n[2] - 1; k++) for (int j = 0; j < n[1] - 1; j++) for (int i = 0; i < n[0] - 1; i++) { F cv[8]; int m = 0; for (int q = 0; q < 8; q++) { cv[q] = G(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2)); if (cv[q] < 0) m |= 1 << q; } if (!m || m == 255) continue; F x = 0, y = 0, z = 0; int w = 0; for (int e = 0; e < 12; e++) { int a = E[e][0], b = E[e][1]; if ((cv[a] < 0) == (cv[b] < 0)) continue; F t = cv[a] / (cv[a] - cv[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; w++; }
      if (nv == cap_) P = realloc(P, (cap_ *= 2) * 12); I(i, j, k) = nv; P[nv * 3] = lo[0] + (i + x / w) * s; P[nv * 3 + 1] = lo[1] + (j + y / w) * s; P[nv * 3 + 2] = lo[2] + (k + z / w) * s; nv++; }
    FILE *o = fopen(A[4], "wb"); uint32_t nn = nv; fwrite(&nn, 4, 1, o); fwrite(P, 12, nv, o);
#define Q(a, b, d, e, fl) { int t1[6] = { a, b, d, b, e, d }, t2[6] = { a, d, b, b, d, e }; if (a >= 0 && b >= 0 && d >= 0 && e >= 0) fwrite((fl) ? t2 : t1, 4, 6, o); }
    for (int k = 1; k < n[2] - 1; k++) for (int j = 1; j < n[1] - 1; j++) for (int i = 1; i < n[0] - 1; i++) { int a = G(i, j, k) < 0; if (a != (G(i + 1, j, k) < 0)) Q(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j - 1, k), I(i, j, k), !a) if (a != (G(i, j + 1, k) < 0)) Q(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k - 1), I(i, j, k), !a) if (a != (G(i, j, k + 1) < 0)) Q(I(i - 1, j - 1, k), I(i, j - 1, k), I(i - 1, j, k), I(i, j, k), !a) }
    fclose(o); printf("%d verts\n", (int)nv); return 0; }
  if (!strcmp(A[1], "attr")) { // in: n, then x y z. out: x y z nx ny nz ao depth-from-front
    FILE *i = fopen(A[3], "rb"); uint32_t n; if (!fread(&n, 4, 1, i)) return 1; F *P = malloc(n * 12), *R = malloc(n * 32); if (!fread(P, 12, n, i)) return 1; fclose(i); F rad = PC == 2 ? 0.3f : PC < 2 ? 0.10f : PC != 6 ? 0.04f : 0.25f, e = PC == 2 ? 0.004f : PC >= 6 ? 0.003f : 0.0012f;
#pragma omp parallel for schedule(dynamic, 64)
    for (uint32_t q = 0; q < n; q++) { V p = v(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); for (int k = 0; k < 3; k++) { V m = grad(p, e); F d = f(p); p = sub(p, mulk(m, cl(d, -e * 2, e * 2))); } V m = grad(p, e); F z = 2; { F t = 1.0f; for (int k = 0; k < 300 && t > p.z - 0.05f; k++) { F d = f(v(p.x, p.y, t)); if (d < 0.0006f) break; t -= d * 0.9f; } z = t; } F *r = R + q * 8; r[0] = p.x; r[1] = p.y; r[2] = p.z; r[3] = m.x; r[4] = m.y; r[5] = m.z; r[6] = open_(p, m, rad); r[7] = z - p.z; }
    FILE *o = fopen(A[4], "wb"); fwrite(R, 32, n, o); fclose(o); return 0; }
  if (!strcmp(A[1], "map")) { FINE = 1; F sd = atof(A[3]); int W = atoi(A[4]), H = atoi(A[5]); F x0 = atof(A[6]), y0 = atof(A[7]), x1 = atof(A[8]), y1 = atof(A[9]); F *R = calloc(W * H * 4, 4); F e = (x1 - x0) / W * 0.7f, rad = PC == 2 ? 0.3f : PC < 2 ? 0.10f : 0.05f;
#pragma omp parallel for schedule(dynamic, 2)
    for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { F x = mix(x0, x1, (i + 0.5f) / W), y = mix(y1, y0, (j + 0.5f) / H), t = 0.9f; int hit = 0; for (int k = 0; k < 500; k++) { F d = f(v(x, y, t * sd)); if (d < e * 0.25f) { hit = 1; break; } t -= d * 0.9f; if (t < -0.6f) break; } F *r = R + (j * W + i) * 4; if (!hit) { r[3] = -9; continue; } V p = v(x, y, t * sd), n = grad(p, e); F a = open_(p, n, rad), b = open_(p, n, rad * 0.12f); r[0] = n.x; r[1] = n.y; r[2] = a * 0.72f + b * 0.28f; r[3] = t; }
    FILE *o = fopen(A[10], "wb"); fwrite(R, 16, W * H, o); fclose(o); return 0; }
  return 1; }
