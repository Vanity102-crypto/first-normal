// The objects each society kept its law on, drawn on a small pixel grid.
// RECORDS.draw(canvas, kind, marks): marks is an array, one entry per clause; null means not chosen yet.
const RECORDS = (() => {
  const W = 96, H = 112;
  const INFO = {
    tawantinsuyu: ['Khipu', 'Knotted cords, read by a trained keeper'],
    qin: ['Bamboo slips', 'Statutes brushed in ink and tied in a roll'],
    athens: ['Axon', "Solon's laws, cut on turning wooden beams"],
    rome: ['Bronze tablet', 'Statutes cut in bronze and fixed in public'],
    song: ['Printed page', 'Policy carved on a woodblock and printed'],
    venice: ['Council register', 'Votes and rules copied into bound books'],
    mughal: ['Farman', "The emperor's order on a sealed scroll"],
    meiji: ['Gazette', 'New laws set in metal type and mailed out']
  };
  function pen(ctx) {
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return { r, rnd, seed: n => { s = n; } };
  }
  const D = {
    tawantinsuyu({ r }, m) {
      const top = x => 14 + Math.round(5 * Math.sin((x - 6) / 84 * Math.PI));
      const dye = ['#b8432f', '#e9d9b4', '#5b6a35', '#2f5a66', '#7a3b2a', '#c9b48a'];
      const n = Math.max(6, m.length), gap = 78 / (n - 1);
      for (let i = 0; i < n; i++) {
        const x0 = Math.round(9 + i * gap), len = 78 + ((i * 37) % 13), c = dye[i % 6], v = m[i];
        let x = x0;
        for (let y = top(x0); y < 14 + len; y++) { x = x0 + Math.round(1.2 * Math.sin((y + i * 9) / 17)); r(x, y, 3, 1, y % 4 === 0 ? shade(c, -28) : c); }
        r(x - 1, 14 + len, 5, 2, c); r(x - 1, 16 + len, 1, 3, c); r(x + 1, 16 + len, 1, 4, c); r(x + 3, 16 + len, 1, 2, c);
        if (v != null) [[36, v + 1], [58, (v * 2 + i) % 4 + 1], [78, (v + i * 3) % 3 + 1]].forEach(([ky, k]) => { for (let q = 0; q < k; q++) { const yy = ky + q * 4, kx = x0 + Math.round(1.2 * Math.sin((yy + i * 9) / 17)); r(kx - 1, yy, 5, 3, shade(c, -62)); r(kx, yy, 2, 1, shade(c, 30)); } });
      }
      for (let x = 2; x < 94; x++) { r(x, top(x) - 3, 1, 5, x % 4 < 2 ? '#6b4326' : '#8d5d37'); }
      r(0, 9, 4, 8, '#4f2f1a'); r(92, 9, 4, 8, '#4f2f1a');
    },
    qin({ r }, m) {
      const n = 12, w = 7;
      for (let i = 0; i < n; i++) {
        const x = 5 + i * w + (i ? 0 : 0), y = 8 + (i * 5) % 3, c = ['#c9a062', '#bd9455', '#d3ac70'][i % 3];
        r(x, y, 6, 94, c); r(x, y, 1, 94, shade(c, 24)); r(x + 5, y, 1, 94, shade(c, -44));
        r(x, y + 60 + (i * 7) % 9, 6, 1, shade(c, -24));
        const j = Math.floor(i / 2), v = m.length ? m[Math.floor((n - 1 - i) / 2 * m.length / 6)] : 1;
        if (v != null) for (let q = 0; q < 9; q++) { const gy = y + 5 + q * 10; if (Math.abs(gy - 32) < 6 || Math.abs(gy - 78) < 6) continue; glyph(r, x + 1, gy, (v * 5 + i * 3 + q * 7) % 8, '#231a12'); }
      }
      [30, 76].forEach(y => { r(2, y, 92, 3, '#5b2f1e'); for (let x = 3; x < 93; x += 7) { r(x, y - 1, 2, 5, '#7b4530'); } });
      r(90, 32, 3, 20, '#5b2f1e'); r(88, 52, 2, 9, '#5b2f1e');
    },
    athens({ r }, m) {
      r(4, 8, 7, 100, '#5a3a22'); r(85, 8, 7, 100, '#5a3a22'); r(4, 8, 2, 100, '#7b5535'); r(85, 8, 2, 100, '#7b5535'); r(0, 104, 96, 6, '#452b18');
      const n = Math.max(4, Math.min(4, m.length || 4));
      for (let i = 0; i < n; i++) {
        const y = 13 + i * 23; r(8, y + 6, 80, 6, '#38220f');
        r(14, y, 68, 5, '#b98a54'); r(14, y + 5, 68, 11, '#d9b27a'); r(14, y + 16, 68, 3, '#8f6536');
        for (let q = 0; q < 14; q++) { const x = 18 + q * 4.4; greek(r, x, y + 8, (q * 5 + i * 3) % 7, '#4a2a18'); }
        for (let q = 0; q < 15; q++) greek(r, 17 + q * 4.2, y + 1, (q * 3 + i) % 7, '#7a5229', 3);
      }
    },
    rome({ r, rnd, seed }, m) {
      seed(11);
      r(4, 6, 88, 100, '#3c2716'); r(6, 8, 84, 96, '#8a5a2b'); r(6, 8, 84, 2, '#c08a48'); r(6, 8, 2, 96, '#b27c3e'); r(88, 8, 2, 96, '#5e3a19'); r(6, 102, 84, 2, '#5e3a19');
      for (let i = 0; i < 46; i++) { const x = 9 + rnd() * 76, y = 11 + rnd() * 88; r(x, y, 1 + rnd() * 3, 1, rnd() > .5 ? '#9a6a37' : '#7a4d23'); }
      [[9, 88, 16, 12], [72, 11, 15, 8], [80, 74, 8, 24]].forEach(([x, y, w, h]) => { for (let i = 0; i < w * h * .55; i++) r(x + rnd() * w, y + rnd() * h, 2, 1, ['#4f7d66', '#6b9a7f', '#3e6653'][i % 3]); });
      [[9, 11], [84, 11], [9, 99], [84, 99]].forEach(([x, y]) => { r(x - 1, y - 1, 4, 4, '#2c1a0c'); r(x, y - 1, 2, 1, '#d8a663'); });
      for (let q = 0; q < 13; q++) if (q !== 4 && q !== 9) greek(r, 17 + q * 4.8, 17, (q * 3 + 2) % 7, '#2b1709', 6);
      const rows = Math.max(6, m.length);
      for (let i = 0; i < rows; i++) { const v = m.length ? m[i] : 1, y = 30 + i * Math.floor(70 / rows); if (v == null) { r(15, y + 6, 66, 1, '#7a4d23'); continue; }
        for (let l = 0; l < 2; l++) for (let q = 0; q < (l ? 9 + (v * 4 + i) % 6 : 16); q++) if ((q * 7 + v + i + l) % 6) { greek(r, 15 + q * 4.2, y + l * 5, (q * 5 + v * 3 + i + l) % 7, '#2f1a0a', 4); } }
    },
    song({ r }, m) {
      r(5, 6, 86, 100, '#e8dcc0'); r(5, 6, 86, 1, '#f7efdc'); r(90, 6, 1, 100, '#bfae88'); r(5, 105, 86, 1, '#bfae88');
      r(11, 14, 74, 1, '#1d1712'); r(11, 98, 74, 1, '#1d1712'); r(11, 14, 1, 85, '#1d1712'); r(84, 14, 1, 85, '#1d1712'); r(13, 16, 70, 1, '#1d1712'); r(13, 96, 70, 1, '#1d1712'); r(13, 16, 1, 81, '#1d1712'); r(82, 16, 1, 81, '#1d1712');
      for (let i = 0; i < 9; i++) { const x = 14 + i * 7.7; if (i) r(x - 1, 17, 1, 79, '#9d8a66'); if (i === 4) { r(x + 1, 20, 4, 6, '#1d1712'); r(x + 1, 84, 4, 6, '#1d1712'); r(x + 2, 27, 2, 56, '#c9b991'); continue; } for (let q = 0; q < 10; q++) if (!(i === 0 && q > 6) && !(i === 7 && q > 7)) glyph(r, x + 1, 19 + q * 7.6, (i * 5 + q * 3) % 8, '#1d1712'); }
      r(66, 78, 12, 12, '#b8432f'); r(68, 80, 8, 1, '#e8dcc0'); r(68, 83, 8, 1, '#e8dcc0'); r(68, 86, 8, 1, '#e8dcc0'); r(71, 80, 1, 8, '#e8dcc0');
    },
    venice({ r }, m) {
      r(1, 16, 94, 84, '#5b2418'); r(1, 16, 94, 2, '#8a3b28'); r(1, 97, 94, 3, '#3a140c'); r(46, 14, 4, 88, '#3a140c');
      r(5, 12, 42, 82, '#efe3c6'); r(49, 12, 42, 82, '#f3e9d0'); r(5, 94, 42, 2, '#cdbb92'); r(49, 94, 42, 2, '#cdbb92'); r(44, 12, 3, 82, '#d6c49c'); r(49, 12, 3, 82, '#d9c9a4');
      r(9, 18, 8, 9, '#b8432f'); r(11, 20, 4, 5, '#efe3c6'); r(12, 21, 2, 3, '#b8432f');
      const line = (x, y, w, c) => { for (let q = 0; q < w; q += 3) { r(x + q, y, 2, 1, c); if ((q + y) % 5 === 0) r(x + q, y - 1, 1, 1, c); if ((q * 3 + y) % 7 === 0) r(x + q + 1, y + 1, 1, 1, c); } };
      for (let i = 0; i < 14; i++) { const y = 20 + i * 5; line(i < 2 ? 20 : 9, y, (i < 2 ? 22 : 33) - (i % 4 === 3 ? 12 : 0), '#3a2416'); }
      r(80, 16, 1, 74, '#b8432f'); for (let i = 0; i < 14; i++) { const y = 20 + i * 5; line(55, y, 22 - (i * 5) % 9, '#3a2416'); line(83, y, 5, '#3a2416'); if (i % 5 === 0) r(53, y - 1, 1, 3, '#b8432f'); }
      r(26, 94, 3, 14, '#b8432f'); r(25, 106, 5, 2, '#b8432f');
    },
    mughal({ r }, m) {
      r(8, 2, 80, 5, '#4a2a18'); r(6, 1, 4, 7, '#7b4a2c'); r(86, 1, 4, 7, '#7b4a2c'); r(12, 7, 72, 98, '#ead9b0'); r(8, 104, 80, 5, '#4a2a18'); r(6, 103, 4, 7, '#7b4a2c'); r(86, 103, 4, 7, '#7b4a2c');
      r(14, 9, 68, 3, '#c98f2a'); r(14, 101, 68, 2, '#c98f2a'); r(14, 9, 3, 94, '#c98f2a'); r(79, 9, 3, 94, '#c98f2a'); for (let y = 12; y < 100; y += 6) { r(15, y, 1, 2, '#2f5a66'); r(80, y, 1, 2, '#2f5a66'); r(14, y + 3, 3, 1, '#b8432f'); r(79, y + 3, 3, 1, '#b8432f'); }
      for (let a = 0; a < 40; a++) { const t = a / 40 * 6.283; r(48 + 11 * Math.cos(t), 28 + 11 * Math.sin(t), 2, 2, '#8f3325'); r(48 + 6 * Math.cos(t), 28 + 6 * Math.sin(t), 1, 1, '#8f3325'); } r(45, 26, 8, 1, '#8f3325'); r(46, 29, 7, 1, '#8f3325'); r(49, 24, 1, 9, '#8f3325');
      const word = (x, y, k) => { const c = '#231a12'; r(x, y, 6, 1, c); if (k % 2) { r(x, y - 5, 1, 5, c); } if (k % 3 === 0) { r(x + 3, y - 3, 1, 3, c); r(x + 5, y - 2, 1, 2, c); } if (k % 3 === 1) { r(x + 1, y + 1, 1, 2, c); r(x + 2, y + 3, 3, 1, c); r(x + 5, y + 1, 1, 2, c); } if (k % 4 === 2) { r(x + 2, y - 3, 3, 1, c); r(x + 4, y - 3, 1, 3, c); r(x + 2, y + 2, 1, 1, c); r(x + 4, y + 2, 1, 1, c); } if (k % 5 === 3) r(x + 3, y - 5, 2, 1, c); };
      for (let i = 0; i < 6; i++) for (let q = 0; q < (i === 5 ? 3 : 7); q++) word(68 - q * 8, 51 + i * 9 - (q % 3 === 1 ? 1 : 0), (q * 5 + i * 7) % 13);
    },
    meiji({ r }, m) {
      r(8, 8, 84, 100, '#b9ad93'); r(5, 5, 84, 100, '#ece6d6'); r(5, 54, 84, 1, '#cfc6b0'); r(5, 55, 84, 1, '#f6f1e4');
      r(74, 9, 11, 42, '#22252c'); r(75, 10, 9, 40, '#ece6d6'); for (let q = 0; q < 4; q++) { glyph(r, 77, 12 + q * 9.4, (q * 3 + 1) % 8, '#22252c', 1); glyph(r, 78, 12 + q * 9.4, (q * 3 + 1) % 8, '#22252c', 1); }
      r(76, 90, 8, 8, '#b8432f');
      for (let b = 0; b < 4; b++) { const y = 10 + b * 23.5; r(9, y + 21, 62, 1, '#22252c'); for (let i = 0; i < 12; i++) for (let q = 0; q < 6; q++) { if (b === 1 && i > 7) continue; const k = (i * 5 + q * 3 + b) % 5; if (q === 5 && i % 4 === 1) continue; r(9 + i * 5.2, y + q * 3.4, 3, 2, k ? '#4a4d55' : '#8d8a80'); r(10 + i * 5.2, y + q * 3.4, 1, 1, '#ece6d6'); } }
      r(51, 34, 20, 19, '#22252c'); r(52, 35, 18, 17, '#d8d0bc'); r(55, 45, 12, 6, '#4a4d55'); r(58, 41, 6, 4, '#4a4d55'); r(60, 37, 2, 4, '#4a4d55'); r(54, 50, 14, 1, '#22252c');
    }
  };
  function shade(hex, d) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + d)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
  // Abstract strokes that read as brushed or cut writing. They are texture, not real text.
  function glyph(r, x, y, k, c) { x |= 0; y |= 0; r(x, y, 4, 1, c); if (k & 1) r(x + 1, y, 1, 5, c); else r(x + 2, y, 1, 5, c); if (k & 2) r(x, y + 2, 4, 1, c); if (k & 4) r(x, y + 5, 4, 1, c); else { r(x, y + 4, 1, 2, c); r(x + 3, y + 4, 1, 2, c); } }
  function greek(r, x, y, k, c, h = 5) { x |= 0; r(x, y, 1, h, c); if (k === 0) { r(x, y, 3, 1, c); r(x + 2, y, 1, h, c); } else if (k === 1) { r(x, y, 3, 1, c); r(x, y + (h >> 1), 2, 1, c); r(x, y + h - 1, 3, 1, c); } else if (k === 2) { r(x + 2, y, 1, h, c); r(x, y + (h >> 1), 3, 1, c); } else if (k === 3) r(x, y + h - 1, 3, 1, c); else if (k === 4) { r(x + 2, y, 1, h, c); r(x, y + h - 1, 3, 1, c); r(x, y, 3, 1, c); } else if (k === 5) { r(x, y, 3, 1, c); r(x + 2, y, 1, 3, c); r(x, y + 2, 3, 1, c); } }
  function draw(cv, kind, marks) {
    if (!cv) return; const f = D[kind] ? kind : 'song';
    cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H);
    D[f](pen(ctx), marks || [0, 2, 1, 1, 0, 2]);
  }
  return { draw, INFO, W, H };
})();
