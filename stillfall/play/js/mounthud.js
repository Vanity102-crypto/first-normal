// Nothing is written on the screen while he holds you, and nothing is drawn on it either. How far he is from sleep is on him: his lids, and the beads round his neck (mala.js).
let hid = false;
export const mountHud = {
  ev() {},
  tick(m, dt, live) { const on = !!(live && m.live && (m.st === 'fight' || m.st === 'turn' || m.st === 'wake' || m.st === 'end')); if (on === hid) return; hid = on; const g = document.getElementById('prog'); if (g) { g.style.transition = 'opacity .6s'; g.style.opacity = on ? 0 : ''; } }, // the line that shows how far you are has nothing to say here
};
