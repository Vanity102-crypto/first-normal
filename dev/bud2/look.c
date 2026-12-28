// ./look piece W H cx cy cz size yaw pitch out.ppm  : a quick look at a piece, lit from one side, no game needed
#include "sdf.h"
#include "monk.h"
int FINE = 1;
#define EY v(0.0305f, 0.7865f, 0.072f)
static F lidA = 0; static int PC = 0;
static F f(V p) { if (PC == 0) return fminf(bodysd(p), p.y > 0.55f ? headsd(p) : 1); if (PC == 1) return headsd(p); if (PC == 2) return bodysd(p); if (PC == 3) return armsd(p); if (PC == 4) return handsd(p);
  if (PC >= 6) return monksd(PC - 6, p);
  if (PC == 5) { F d = headsd(p); V q = hd(p); for (int s = -1; s < 2; s += 2) { V e = sub(q, v(s * EYX, EYY, EYZ)); e = rx(e, -lidA); d = fminf(d, lidsd(mulk(e, HS))); if (fabsf(q.x - s * EYX) < 0.23f) d = fminf(d, (len(sub(q, v(s * EYX, EYY, EYZ))) - EYR) * HS); } return d; } return 1; }
int main(int c, char **a) { init_noise(); PC = atoi(a[1]); int W = atoi(a[2]), H = atoi(a[3]); V C = v(atof(a[4]), atof(a[5]), atof(a[6])); F S = atof(a[7]), yaw = atof(a[8]), pit = atof(a[9]); if (c > 11) lidA = atof(a[11]); if (c > 12) FINE = atoi(a[12]);
  V fw = v(-sinf(yaw) * cosf(pit), -sinf(pit), -cosf(yaw) * cosf(pit)), rt = nrm(crs(fw, v(0, 1, 0))), up = crs(rt, fw); uint8_t *im = malloc(W * H * 3); V L = nrm(v(-0.65f, 0.55f, 0.55f));
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { F x = (i + 0.5f - W / 2.0f) / H * S, y = (H / 2.0f - j - 0.5f) / H * S; V o = add(C, add(mulk(rt, x), add(mulk(up, y), mulk(fw, -1.2f)))); F t = 0; int hit = 0; F px = S / H * 0.4f; for (int k = 0; k < 260; k++) { F d = f(add(o, mulk(fw, t))); if (d < px) { hit = 1; break; } t += d; if (t > 3) break; }
    F s = 0.25f + 0.1f * y; if (hit) { V p = add(o, mulk(fw, t)); F e = px * 1.2f; V n = nrm(v(f(add(p, v(e, 0, 0))) - f(sub(p, v(e, 0, 0))), f(add(p, v(0, e, 0))) - f(sub(p, v(0, e, 0))), f(add(p, v(0, 0, e))) - f(sub(p, v(0, 0, e))))); F ao = 0, w = 1; for (int k = 1; k <= 5; k++) { F h = k * 0.006f * (0.5f + k * 0.4f); ao += (h - f(add(p, mulk(n, h)))) / h * w; w *= 0.7f; } ao = cl(1 - ao * 0.42f, 0, 1);
        F sh = 1, q = 0.004f; for (int k = 0; k < 40; k++) { F d = f(add(p, add(mulk(n, 0.002f), mulk(L, q)))); sh = fminf(sh, 14 * d / q); if (sh < 0) break; q += cl(d, 0.003f, 0.05f); if (q > 0.9f) break; } sh = cl(sh, 0, 1); s = ao * (0.22f + 0.12f * n.y) + 0.85f * fmaxf(dot(n, L), 0) * sh; }
    s = powf(cl(s, 0, 1), 0.4545f); im[(j * W + i) * 3] = im[(j * W + i) * 3 + 1] = im[(j * W + i) * 3 + 2] = (uint8_t)(s * 255); }
  FILE *o = fopen(a[10], "wb"); fprintf(o, "P6 %d %d 255\n", W, H); fwrite(im, 1, W * H * 3, o); fclose(o); return 0; }
