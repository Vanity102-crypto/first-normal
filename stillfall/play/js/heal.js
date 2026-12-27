// Every world starts you whole. Whatever the last one took (a wing, both of them, the halo) grows back as you cross into the next one,
// with the droplet's own light where it comes back, so you see it happen and hear it.
// g: { V, p, snd, boss, warden, live }. Called by main.js whenever the world changes under you (portals, the soul gate, Fathom).
import { Vector3 } from './three.module.js';
export function heal(g) {
  const { V, p, snd, boss, warden, live } = g, was = V.gone || 0;
  if (boss && !boss.over) boss.wound = 0; if (warden && !warden.over) warden.wound = 0; // the fights count from nothing again
  if (!was) return false;
  const back = V.wings.map((w, i) => (w.visible ? -1 : i)).filter((i) => i >= 0); V.setHurt(0, false); V.regrow = back; V.grow = 1; // view.js opens them up from nothing
  if (!live) return true;
  const c = V.core.clone().multiplyScalar(1.4), w = new Vector3(1.6, 1.5, 1.3), t = new Vector3();
  for (const i of back) { t.set((i ? -1 : 1) * 1.8, 0.2, 0.6).applyMatrix4(V.ship.matrixWorld); V.burst(t.x, t.y, V.O - t.z, 26, 16, c, 0, 0.5, 0.9, p.vs * 0.9, -2); }
  V.burst(p.x, p.y, p.s, 30, 26, w, 0, 0.35, 0.7, p.vs * 0.9, 0);
  snd.wrap?.('heal', null, () => { const a = snd.a; if (!a || a.state !== 'running') return; const T = a.currentTime + 0.05; snd.glow(T, back.length > 1 ? [0, 4, 7, 12] : [0, 7, 12], 0.03, 1.8, 0.12, 0.07); snd.breath?.(T, 0.04, 2400, 5200, 0.9, 0.1, 0.6); });
  return true;
}
// the wings that came back open from nothing over half a second, a little past full and then settled (view.js calls this after it poses them)
export function regrow(V, dt) {
  if (!(V.grow > 0)) return; V.grow = Math.max(0, V.grow - dt * 1.9); const u = 1 - V.grow, k = u <= 0 ? 0.001 : 1 + Math.sin(u * Math.PI) * 0.18 * u - (1 - u) ** 3;
  for (const i of V.regrow || []) V.wings[i].scale.multiplyScalar(Math.max(0.001, k));
}
