import re,base64
p='/fnw/fn/extinction-run/play/index.html';s=open('/tmp/er.bak.html').read()
def r(a,b,n=1):
    global s
    assert a in s,a[:80];s=s.replace(a,b,n)
K64=base64.b64encode(open('/fnw/kid/kid.woff2','rb').read()).decode()
i=s.index("@font-face{font-family:'Gochi Hand'");j=s.index('}',i)+1
s=s[:i]+"@font-face{font-family:'First Grade';src:url(data:font/woff2;base64,"+K64+")}"+s[j:]
s=s.replace("'Gochi Hand'","'First Grade'").replace('"Gochi Hand"','"First Grade"')
# paper and pencil, nothing taped down, nothing floating over the page
css='''<style id="kidcss">.tape,.photo::before,.photo::after{display:none!important}.sheet,.panel,.lesson,.report,.plan,.starter,.polaroid,.door,.card .front,.card .back,.mate,.mini,.photo,.sticky{box-shadow:none!important}.sticky{background:none!important;padding:0!important}
.btn{box-shadow:none!important;border:3px solid var(--ink);padding:12px 20px;font-size:1.3rem;background:var(--paper2)}.btn:hover:not(:disabled){transform:rotate(-1deg);box-shadow:none}.btn.go{background:var(--cr1,#f58a2a) center/100% 100%;color:#2b2624;border-color:#2b2624}.btn.blue{background:var(--cr2,#7ec4ec) center/100% 100%;color:#2b2624;border-color:#2b2624}.btn.ghost{border-style:solid;border-width:2px;padding:10px 16px;font-size:1.15rem}.btn.sm{font-size:1.05rem}.btn.iconbtn{padding:0!important}
h1,h2,h3{letter-spacing:.01em}.cover{padding-top:4px}.cover,.cover~*{max-width:none}.tip{box-shadow:none!important;border:2px solid var(--ink)!important}.cover canvas{max-width:min(960px,92vh)!important;aspect-ratio:1000/540}.bigtitle{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.plan i{all:unset;font:inherit}.plan .kt{color:var(--muted);font-size:1.02rem;margin-top:8px}.plan h3{font-size:2rem!important}.plan{min-height:0!important}.starter h3{font-size:1.5rem}
.chip,.delta,.tab,.cost,.stamp{border-radius:3px}.cost{border-radius:50%;background:#f7c51e;border-color:#2b2624;color:#2b2624}</style></head>'''
css=css.replace('</head>','');z=s.rindex('</style>')+8;s=s[:z]+css+s[z:]
r('<span class="tape"></span><p class="n">','<p class="n">')
# lessons in a plan are a sentence, not a row of tags
r("""tabs += '<i style="--hue:' + ERAS[e].hue + '">' + e + '. ' + esc(shortK(ERAS[e].k)) + '</i>';""","""tabs += (tabs ? ', ' : '') + esc(shortK(ERAS[e].k));""")
# the crayon
kj='const kidPage=(g,W,H)=>{const{sin,cos,PI,abs,min,max,hypot,floor,sqrt}=Math;const STROKES=kidPage.S;'+open('/fnw/kid/kid.js').read()+open('/fnw/kid/scene.js').read()+'return{Kid,C,rex,trilo,rock,sun,grass,volcano,me,arrow,SQ}};kidPage.S='+open('/fnw/kid/strokes.json').read()+';\n'
r("const Crayon = (function(){",kj+"const Crayon = (function(){")
a=s.index("  const tiles = {};");b=s.index("  /* geometry */",a)
s=s[:a]+'''  const tiles = {}; let toothA = null;
  /* paper has bumps, so wax only lands on the tops of them */
  function toothMap(){ if (toothA) return toothA; const n = 192, a = new Float32Array(n * n), rr = R(77); [[8, 0.26], [4, 0.4], [2, 0.34]].forEach(([q, k]) => { const m = n / q, v = Float32Array.from({ length: m * m }, () => rr()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / q, w = y / q, i = Math.floor(u), j = Math.floor(w), f = u - i, h = w - j, F = f * f * (3 - 2 * f), G = h * h * (3 - 2 * h), at = (p, o) => v[(o % m) * m + (p % m)]; a[y * n + x] += k * ((at(i, j) * (1 - F) + at(i + 1, j) * F) * (1 - G) + (at(i, j + 1) * (1 - F) + at(i + 1, j + 1) * F) * G); } }); return toothA = a; }
  function tile(color){
    if (tiles[color]) return tiles[color];
    const n = 192, a = toothMap(), c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'), im = x.createImageData(n, n), [r, g, b] = rgb(color);
    for (let i = 0; i < n * n; i++) { const v = a[i]; im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = v < 0.27 ? 60 : v < 0.41 ? 60 + (v - 0.27) / 0.14 * 185 : 245; }
    x.putImageData(im, 0, 0); tiles[color] = c; return c;
  }
  function pat(ctx, color){ try { const p = ctx.createPattern(tile(color), 'repeat'); if (!p) return color; const m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1; p.setTransform(new DOMMatrix().scale(Math.min(1, 1.25 / k))); return p; } catch (e) { return color; } }

'''+s[b:]
# nobody who is seven can draw a circle. it goes around a bit too far and the ends miss
r("const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } return o; };","const o = [], big = Math.min(rx, ry) > 6, q = cx * 0.7 + cy * 1.3 + rx, k = big ? 0.055 : 0.03, full = Math.abs(a1 - a0) > 6.2; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0 + (full ? 0.16 : 0)) * i / n, z = 1 + k * Math.sin(2 * t + q) + k * 0.8 * Math.sin(3 * t + q * 1.7) + (full ? 0.03 * i / n : 0); o.push([cx + Math.cos(t) * rx * z, cy + Math.sin(t) * ry * z]); } return o; };")
# coloring in goes over the line in places and the gaps are not even
a=s.index("  function zig(box, gap, ang, rng){");b=s.index("  function bbox(pts)",a)
s=s[:a]+'''  function zig(box, gap, ang, rng){
    const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, D = Math.hypot(box[2], box[3]) / 2 + gap;
    ang += (rng() - 0.5) * 0.5; const ca = Math.cos(ang), sa = Math.sin(ang), out = []; let dir = 1;
    for (let u = -D; u <= D; u += gap * (0.7 + rng() * 0.75)) {
      const bow = (rng() - 0.5) * gap * 1.6;
      [[-D * dir, u], [0, u + gap * 0.25 + bow], [D * dir, u + gap * 0.5]].forEach(p => out.push([cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]));
      dir = -dir;
    }
    return out;
  }
'''+s[b:]
r("const path = shape instanceof Path2D ? shape : (() => { const p = new Path2D(); shape.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; })();\n    const box","const path = shape instanceof Path2D ? shape : (() => { const p = new Path2D(), b = bbox(shape), mx = b[0] + b[2] / 2, my = b[1] + b[3] / 2, sl = Math.min(2.6, Math.min(b[2], b[3]) * 0.07); shape.forEach((q, i) => { const d = Math.hypot(q[0] - mx, q[1] - my) || 1, z = sl * (0.2 + Math.sin(i * 0.9 + mx) * 0.9 + Math.sin(i * 2.3 + my) * 0.5); const X = q[0] + (q[0] - mx) / d * z, Y = q[1] + (q[1] - my) / d * z; i ? p.lineTo(X, Y) : p.moveTo(X, Y); }); p.closePath(); return p; })();\n    const box")
r("(opt.wf || 1.25), frac, { alpha: opt.alpha || 0.8","(opt.wf || 1.18), frac, { alpha: Math.min(1, (opt.alpha || 0.8) * 1.12)")
# animals stand on grass, not on a grey smudge
a=s.index("    ops.push({ fill: [[A.cx - A.rx * 1.05, A.ground]");b=s.index("\n",a)
s=s[:a]+"    { const gr = [], gy = A.ground + 3; for (let x = 8; x < 194; x += 4.2) gr.push([x, gy + (rng() - 0.5) * 2.4], [x + 2, gy + 6 + rng() * 5]); ops.push({ pts: gr, col: '#4aa352', w: 3.6, part: 'body', layer: -2 }); for (let i = 0; i < 9; i++) { const x = 12 + i * 21 + rng() * 9; ops.push({ pts: line(x, gy + 2, x + (rng() - 0.5) * 4, gy - 4 - rng() * 4), col: '#2f7a3a', w: 1.8, part: 'body', layer: -2 }); } }"+s[b:]
# bugs get legs, and every leg goes into the bug
r("    if (A.plan === 'bug') { for (let i = 1; i < 5; i++)","    if (A.plan === 'bug') { [0.2, 0.33, 0.46, 0.58, 0.7, 0.82].forEach((t, i) => { const b = A.bot(t), s = i % 2 ? 3 : -3; ops.push({ pts: [[b[0], b[1] - 4], [b[0] + s, b[1] + (A.ground - b[1]) * 0.5], [b[0] + s * 0.6, A.ground + 2], [b[0] + s * 0.6 + 5, A.ground + 2]], col: ink(bodyC), w: 3, part: 'body', layer: -1 }); }); }\n    if (A.plan === 'bug') { for (let i = 1; i < 5; i++)")
r("ground: cy + ry + 10 }; }","ground: cy + ry + 15 }; }") if "ground: cy + ry + 10 }; }" in s else None
# from the side you get one eye, and it is a big one
r("if (!hasBig) [A.eye, A.eye2].filter(Boolean).forEach(e => {","if (!hasBig) [A.eye2 || A.eye].forEach(e => {")
r("const er = mood === 'scared' ? 5.8 : 4.4, pr = mood === 'scared' ? 1.3 : 2;","const er = mood === 'scared' ? 7.4 : 6.2, pr = mood === 'scared' ? 1.6 : 2.6;")
# the cover draws itself, one thing at a time, and then the lines will not sit still
a=s.index("  function cover(canvas){\n    stop();");b=s.index("  return { start, stop, cover, P };",a)
s=s[:a]+'''  function cover(canvas){
    stop(); const w = 1000, h = 540, k = Math.min(1.7, (canvas.clientWidth || 900) * Math.min(2, window.devicePixelRatio || 1) / w), still = typeof FX !== 'undefined' && FX.reduced(), id = cover.id = (cover.id || 0) + 1;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); const out = canvas.getContext('2d');
    const page = () => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const g = c.getContext('2d'); g.scale(k, k); if (C.dark()) { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); } return [c, kidPage(g, w, h), g]; };
    const steps = Z => { const Q = Z.C; return [() => Z.grass(486, 46), () => Z.Kid.word('EXTINCTION', 36, 138, 108, Q.red, 15.5, { sq: i => Z.SQ[i], twice: 1, sp: 0.17 }), () => Z.Kid.word('RUN', 38, 286, 110, Q.blu, 16.5, { twice: 1, sp: 0.22 }), () => Z.volcano(118, 484, 0.5), () => Z.rex(712, 484, 0.55, { up: 1 }), () => Z.trilo(404, 486, 0.42, { up: 1, sad: 1 }), () => Z.me(930, 486, 0.42), () => Z.rock(886, 112, 52, -0.72, 2.2), () => { Z.Kid.word('me', 902, 316, 34, Q.blk, 6); Z.arrow([[930, 324], [934, 336], [930, 346]], Q.blk, 5); }, () => Z.Kid.word('oh no', 862, 244, 36, Q.blk, 6, { sp: 0.18 })]; };
    const alive = () => cover.id === id && canvas.isConnected, P1 = [page(), page(), page()]; let n = 0, i = 0;
    P1.forEach((p, f) => { p[1].Kid.seed(40 + f); p[1].Kid.init(p[2], w, h, 0.62); p.st = steps(p[1]); });
    const show = f => { out.setTransform(1, 0, 0, 1, 0, 0); out.clearRect(0, 0, canvas.width, canvas.height); out.drawImage(P1[f][0], 0, 0); };
    const next = () => { if (!alive()) return; if (n === 0) { P1[0].st[i](); show(0); if (!still && typeof FX !== 'undefined') try { FX.play('scribble'); } catch (e) {} } else P1[n].st[i](); if (++i >= P1[n].st.length) { i = 0; n++; if (still || n > 2) { if (!still) boil(1); return; } } setTimeout(next, n ? 60 : 130); };
    const boil = f => { if (!alive()) return; if (!document.hidden) show(f % 3); setTimeout(() => boil(f + 1), 300); };
    setTimeout(next, 60);
  }
'''+s[b:]
# crayon colored buttons, colored once
r("/* ===== Crayon disaster scenes","(() => { const mk = (c, sd) => { const v = document.createElement('canvas'); v.width = 460; v.height = 130; const x = v.getContext('2d'); x.scale(2, 2); const rn = Crayon.R(sd), pts = []; for (let i = -10; i < 262; i += 5.2 + rn() * 3) pts.push([i + rn() * 3, -4 + rn() * 9], [i - 12 + rn() * 3, 61 + rn() * 7]); Crayon.stroke(x, pts, c, 7.6, 1, { passes: 1 }); return 'url(' + v.toDataURL() + ')'; }; try { const d = document.documentElement.style; d.setProperty('--cr1', mk('#f7a044', 5)); d.setProperty('--cr2', mk('#7cc0ea', 9)); } catch (e) {} })();\n/* ===== Crayon disaster scenes")
open(p,'w').write(s);print(len(s))
