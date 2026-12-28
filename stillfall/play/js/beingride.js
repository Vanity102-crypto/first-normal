// The Sleeper's hood of feathers as numbers. What you ride (being.js) and what you see (sleeper.js) are the same sums. Nothing imported, because the worker reads it too
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Z metres on from its crown. midZ: where the middle of it runs, topZ: how high, halfZ: how wide
export const CROWN = 184, RUN = 640;
export const midZ = (Z) => Z <= 0 ? Z * 1.05 : 82 * (1 - Math.exp(-Z / 78)) + 0.02 * Z;
export const topZ = (Z) => { if (Z < 0) return CROWN - 62 + Math.sqrt(Math.max(0, 62 * 62 - 2.1 * Z * Z)); const u = Math.min(1, Z / RUN); return -34 + (CROWN + 34) * (1 - u) ** 1.35 * (1 + 1.35 * u); }; // level at the crown, steepest a third of the way down
export const halfZ = (Z) => Z < 0 ? Math.sqrt(Math.max(0, 1 - (Z / 42) ** 2)) * 34 : 34 + 9 * ss(20, 200, Z) + 24 * ss(330, RUN, Z);
export const cross = (Z, e) => { const k = ss(-5, 120, Z); return -15 * e * e * (1 - k) + (8 * e * e - 1.5) * k; }; // across it, e from -1 to 1: round over the head, then a shallow trough that holds you
