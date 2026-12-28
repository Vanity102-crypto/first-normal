// A stone monk, one unit tall, stood with his arms straight out so the game can pose them. Shoulders at x .105 y .755, elbows at .255, wrists at .405
static const float MBX[3][6] = { { -0.50f, -0.01f, -0.26f, 0.50f, 1.02f, 0.26f }, { -0.11f, -0.222f, -0.08f, 0.08f, 0.44f, 0.08f }, { -0.1f, -0.66f, -0.1f, 0.1f, 0.09f, 0.1f } };
// one of the thousand arms: forearm and open hand in one piece, the wrist at 0
static F armlet(V p) { F d = handsd(p); F a = cap(p, v(0, 0.0f, 0), v(0, 0.42f, -0.01f), 0.0255f, 0.046f); a = smin(a, ell(p, v(0, 0.24f, 0), v(0.049f, 0.13f, 0.047f)), 0.045f); F on = sst(0.135f, 0.145f, p.y); a -= on * (0.008f + cloth(atan2f(p.x, p.z), p.y, 17, 0.9f, 2.2f) * 0.010f); return smin(d, a, 0.020f); }
static void monk_init(void) {}
static F monksd(int k, V p) { if (k == 1) return armlet(p); if (k == 2) return baresd(p); F X = fabsf(p.x); V m = v(X, p.y, p.z); F an = atan2f(p.x, p.z);
  // chest and robe down to the shins, folds running down it, heavier at the hem
  F d = ell(p, v(0, 0.680f, -0.004f), v(0.112f, 0.120f, 0.078f)); d = smin(d, ell(m, v(0.085f, 0.752f, -0.005f), v(0.050f, 0.046f, 0.050f)), 0.03f); d = smin(d, cap(p, v(0, 0.78f, -0.006f), v(0, 0.85f, 0.004f), 0.040f, 0.036f), 0.03f);
  { F y = cl((0.60f - p.y) / 0.50f, 0, 1), r = mix(0.092f, 0.158f, powf(y, 0.8f)), t = an * 2.55f + 0.5f * sinf(p.y * 9 + p.x * 4), fo = (folds(t) - 0.5f) * 0.026f * sst(0.05f, 0.7f, y) + (folds(t * 2 + 0.4f) - 0.5f) * 0.007f * sst(0.0f, 0.5f, y);
    F s = (hypotf(p.x, p.z * 1.22f) - r - fo) * 0.72f; s = smax(s, fabsf(p.y - 0.355f) - 0.255f, 0.012f); s = smax(s, -((hypotf(p.x, p.z * 1.22f) - r - fo) * 0.72f + 0.020f + 1.0f * fmaxf(0, p.y - 0.16f)), 0.006f); d = smin(d, s, 0.035f); }
  { F e = (p.y - 0.585f - 0.02f * p.x) / 0.022f; d -= 0.010f * expf(-e * e * e * e); d = smin(d, ell(p, v(-0.052f, 0.578f, 0.083f), v(0.022f, 0.020f, 0.016f)), 0.01f); d = smin(d, cap(p, v(-0.055f, 0.57f, 0.090f), v(-0.066f, 0.42f, 0.118f), 0.011f, 0.014f), 0.008f); } // the sash and its knot
  { F l = (p.x * 0.75f + (p.y - 0.70f)) ; if (p.z > 0) { F e = l / 0.010f; d -= 0.006f * expf(-e * e) * sst(0.60f, 0.64f, p.y); d -= 0.004f * sst(0.0f, 0.004f, l); } } // one side of the robe over the other
  // legs and bare feet under it
  d = smin(d, cap(m, v(0.052f, 0.20f, 0.0f), v(0.055f, 0.045f, 0.0f), 0.034f, 0.024f), 0.012f); d = smin(d, ell(m, v(0.058f, 0.022f, 0.030f), v(0.030f, 0.021f, 0.062f)), 0.012f);
  // arms, with wide sleeves hanging from them
  F a = cap(m, v(0.095f, 0.755f, 0), v(0.255f, 0.755f, 0), 0.044f, 0.034f); a = smin(a, cap(m, v(0.255f, 0.755f, 0), v(0.405f, 0.755f, 0), 0.031f, 0.021f), 0.015f);
  { F u = cl((X - 0.12f) / 0.22f, 0, 1), dr = mix(0.015f, 0.105f, u); V q = v(X, fmaxf(0, fabsf(p.y - 0.755f + dr * 0.5f) - dr * 0.5f), p.z); F s = hypotf(q.y, q.z) - mix(0.046f, 0.030f, u) - (folds(p.y * 24 + X * 14) - 0.5f) * 0.007f; s = smax(s, fabsf(X - 0.22f) - 0.125f, 0.008f); s = smax(s, -(s + 0.012f + fmaxf(0, 0.335f - X) * 1.5f), 0.004f); a = smin(a, s * 0.8f, 0.012f); }
  { F h = ell(m, v(0.432f, 0.755f, 0.002f), v(0.034f, 0.026f, 0.014f)); for (int i = 0; i < 4; i++) h = smin(h, cap(m, v(0.452f, 0.773f - i * 0.0118f, 0.001f), v(0.490f - (i == 3 ? 0.008f : i == 1 ? -0.003f : 0), 0.777f - i * 0.0145f, 0.004f), 0.0066f, 0.0052f), 0.003f); h = smin(h, cap(m, v(0.418f, 0.772f, 0.008f), v(0.448f, 0.800f, 0.016f), 0.0085f, 0.0062f), 0.006f); a = smin(a, h, 0.010f); }
  d = smin(d, a, 0.020f);
  // the head: shaved, eyes shut, long ears, under a wide hat of woven stone
  { V h = v(X, p.y - 0.900f, p.z - 0.008f); F e = ell(h, v(0, 0, 0), v(0.054f, 0.070f, 0.064f)); e = smin(e, ell(h, v(0, -0.038f, 0.018f), v(0.038f, 0.034f, 0.040f)), 0.02f); e = smin(e, cap(h, v(0, 0.012f, 0.062f), v(0, -0.014f, 0.070f), 0.005f, 0.0068f), 0.012f); e = smax(e, -ell(h, v(0.022f, 0.004f, 0.066f), v(0.018f, 0.008f, 0.012f)), 0.008f); e = smin(e, ell(h, v(0.022f, 0.001f, 0.050f), v(0.013f, 0.0075f, 0.011f)), 0.003f); e = smax(e, -cap(h, v(0, -0.037f, 0.066f), v(0.017f, -0.034f, 0.058f), 0.0022f, 0.0018f), 0.003f); e = smin(e, ell(h, v(0.055f, -0.012f, -0.002f), v(0.007f, 0.026f, 0.014f)), 0.006f); d = smin(d, e, 0.018f);
    V t = rx(v(p.x, p.y - 0.940f, p.z), 0.10f); F r = hypotf(t.x, t.z); F up = 0.068f * (1 - r / 0.205f); F ha = fmaxf(fabsf(t.y - up) - 0.0075f, r - 0.205f) * 0.9f; ha -= 0.0016f * sinf(r * 260) * 1.0f; ha = smin(ha, hypotf(r - 0.203f, t.y) - 0.007f, 0.004f); d = smin(d, ha, 0.010f); }
  // a string of big beads
  for (int i = 0; i < 17; i++) { F q = (i - 8) / 8.0f * 1.45f; V b = v(sinf(q) * 0.092f, 0.700f - cosf(q) * 0.092f + 0.075f, 0.0f); b.z = 0.020f + 0.070f * sqrtf(fmaxf(0, 1 - powf(b.x / 0.125f, 2))) + (0.77f - b.y) * 0.18f; d = smin(d, len(sub(p, b)) - 0.0118f, 0.0015f); }
  return (d + fbm(p.x * 14, p.y * 14, p.z * 14, 3) * 0.004f + (FINE ? fbm(p.x * 70, p.y * 70, p.z * 70, 2) * 0.0015f : 0)) * 0.8f; }
