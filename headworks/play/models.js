/* Everything you can pick up in Headworks, built from simple solids with slightly wrong corners. */
const Kit = (() => {
  const T = THREE;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const G = {
    box: (x, y, z) => new T.BoxGeometry(x, y, z),
    cyl: (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n),
    cone: (r, h, n = 10) => new T.ConeGeometry(r, h, n),
    ball: (r, w = 10, h = 7) => new T.SphereGeometry(r, w, h),
    dome: (r, w = 12, h = 5) => new T.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2),
    ring: (r, t, a = Math.PI * 2, s = 14) => new T.TorusGeometry(r, t, 6, s, a),
    lathe: (pts, n = 12) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n),
    slab: (pts, d) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; },
    tube: (pts, r, n = 16, s = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, s, false)
  };
  // parts: [geometry, colour, [x,y,z], [rx,ry,rz], scale]
  function merge(parts, slip = 0.012) {
    const P = [], N = [], C = [], m = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion();
    for (const [geo, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1] of parts) {
      let g = geo.clone();
      const s = Array.isArray(sc) ? new T.Vector3(...sc) : new T.Vector3(sc, sc, sc);
      g.applyMatrix4(m.compose(new T.Vector3(...pos), q.setFromEuler(e.set(...rot)), s));
      if (slip) { // nudge matching corners together so seams stay shut
        const p = g.attributes.position, seen = {};
        for (let i = 0; i < p.count; i++) {
          const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
          const o = seen[k] || (seen[k] = [(rnd() - .5) * slip, (rnd() - .5) * slip, (rnd() - .5) * slip]);
          p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]);
        }
      }
      if (g.index) g = g.toNonIndexed();
      const c = new T.Color(col), a = g.attributes;
      for (let i = 0; i < a.position.count; i++) {
        P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i));
        N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
        C.push(c.r, c.g, c.b);
      }
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    out.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    out.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    return out;
  }
  // stand on the floor at y=0, fit in a cell of about .52
  function fit(g, size = .52) {
    g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new T.Vector3()), k = size / Math.max(s.x, s.y, s.z * .9);
    g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(k, k, k); return g;
  }
  const PI = Math.PI, { box, cyl, cone, ball, dome, ring, lathe, slab, tube } = G;
  const gear = (r, n) => { const p = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * PI * 2, k = (i % 4 < 2) ? r : r * .76; p.push([Math.cos(a) * k, Math.sin(a) * k]); } return p; };
  const coil = (turns, r0, k, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * turns * PI * 2; p.push([Math.cos(a) * (r0 + k * a), Math.sin(a) * (r0 + k * a), 0]); } return p; };

  const models = {
    beetle: () => { const p = [[dome(.5), '#5d6b2c', [0, .16, 0], [0, 0, 0], [.8, .8, 1.1]], [ball(.24), '#2f2a22', [0, .24, .6]], [box(.03, .03, 1), '#2f2a22', [0, .56, -.02], [0, 0, 0]], [ball(.09, 6, 5), '#d8b24a', [.2, .42, .25]], [ball(.09, 6, 5), '#d8b24a', [-.2, .42, .25]], [ball(.09, 6, 5), '#d8b24a', [.2, .38, -.25]], [ball(.09, 6, 5), '#d8b24a', [-.2, .38, -.25]]];
      for (const s of [-1, 1]) for (const z of [-.3, .05, .36]) p.push([box(.42, .06, .07), '#2f2a22', [s * .5, .12, z], [0, 0, s * -.35]]);
      for (const s of [-1, 1]) p.push([box(.04, .04, .34), '#2f2a22', [s * .13, .36, .84], [-.5, s * .4, 0]]); return p; },
    snail: () => [[tube([[-.75, .1, 0], [-.2, .12, 0], [.4, .13, 0], [.72, .4, 0], [.8, .62, 0]], .15, 14, 7), '#c9b98a'], [tube(coil(2.4, .05, .034, 40), .1, 44, 6), '#8f5b34', [-.08, .66, 0], [0, 0, -.6]], [ball(.36, 12, 8), '#b98050', [-.08, .66, 0], [0, 0, 0], [1.1, 1.1, .3]], [ball(.17, 8, 6), '#c9b98a', [.82, .64, 0]], [box(.04, .3, .04), '#c9b98a', [.88, .86, .09], [.25, 0, -.2]], [box(.04, .3, .04), '#c9b98a', [.88, .86, -.09], [-.25, 0, -.2]], [ball(.06, 6, 5), '#2f2a22', [.92, 1.02, .13]], [ball(.06, 6, 5), '#2f2a22', [.92, 1.02, -.13]]],
    fish: () => [[ball(.5, 12, 8), '#c9743f', [0, .5, 0], [0, 0, 0], [1.25, .85, .42]], [slab([[0, 0], [.5, .42], [.4, 0], [.5, -.42]], .08), '#a4512c', [-.52, .5, 0], [0, PI, 0]], [slab([[-.3, 0], [.1, .32], [.3, 0]], .06), '#a4512c', [0, .86, 0]], [ball(.09, 7, 5), '#efe5cf', [.36, .6, .17]], [ball(.09, 7, 5), '#efe5cf', [.36, .6, -.17]], [ball(.05, 6, 4), '#2f2a22', [.39, .6, .23]], [ball(.05, 6, 4), '#2f2a22', [.39, .6, -.23]], [slab([[0, 0], [-.3, -.18], [-.05, -.22]], .05), '#a4512c', [.08, .42, .24], [.3, 0, 0]], [cyl(.22, .3, .08), '#6d7a5a', [0, .02, 0]], [box(.05, .2, .05), '#6d7a5a', [0, .1, 0]]],
    planet: () => [[ball(.42, 14, 9), '#c98f4d', [0, .6, 0]], [ring(.68, .07, PI * 2, 20), '#35486b', [0, .6, 0], [PI / 2 - .35, .25, 0], [1, 1, .35]], [ring(.4, .035), '#8f5b34', [0, .7, 0], [PI / 2, 0, 0]], [cyl(.05, .05, .2, 6), '#2f2a22', [0, .12, 0]], [cyl(.24, .28, .08), '#2f2a22', [0, .04, 0]]],
    rocket: () => { const p = [[lathe([[0, 1.5], [.14, 1.3], [.27, .95], [.3, .6], [.24, .22], [0, .22]]), '#e4dac6'], [lathe([[0, 1.53], [.15, 1.3], [.25, 1.02], [0, 1.02]]), '#35486b'], [cyl(.16, .22, .16), '#2f2a22', [0, .16, 0]], [ring(.11, .035), '#a5402f', [0, .82, .27]], [ball(.1, 8, 5), '#7fa0a8', [0, .82, .25], [0, 0, 0], [1, 1, .3]]]; for (let i = 0; i < 3; i++) p.push([slab([[0, .55], [.36, .12], [.36, 0], [0, .2]], .06), '#a5402f', [Math.cos(i * 2.09 + .5) * .24, 0, -Math.sin(i * 2.09 + .5) * .24], [0, i * 2.09 + .5, 0]]); return p; },
    scope: () => { const p = [[cyl(.15, .19, .8, 12), '#35486b', [0, .98, 0], [0, 0, -1.05]], [cyl(.21, .21, .1, 12), '#c99b3f', [.34, 1.18, 0], [0, 0, -1.05]], [cyl(.1, .1, .3, 10), '#c99b3f', [-.44, .73, 0], [0, 0, -1.05]], [ball(.1, 7, 5), '#2f2a22', [0, .84, 0]]]; for (let i = 0; i < 3; i++) p.push([cyl(.03, .045, .9, 6), '#8f6a42', [Math.cos(i * 2.09) * .2, .42, Math.sin(i * 2.09) * .2], [Math.sin(i * 2.09) * -.45, 0, Math.cos(i * 2.09) * .45]]); return p; },
    guitar: () => [[cyl(.36, .36, .2, 14), '#b8693a', [0, .36, 0], [PI / 2, 0, 0]], [cyl(.27, .27, .2, 14), '#b8693a', [0, .8, 0], [PI / 2, 0, 0]], [cyl(.12, .12, .02, 12), '#2f2a22', [0, .66, .105], [PI / 2, 0, 0]], [box(.11, .85, .08), '#5a3524', [0, 1.35, .07]], [box(.17, .24, .07), '#2f2a22', [0, 1.86, .05]], [box(.24, .06, .05), '#2f2a22', [0, .3, .11]], [box(.015, 1.4, .015), '#e4dac6', [-.025, 1.05, .125]], [box(.015, 1.4, .015), '#e4dac6', [.025, 1.05, .125]]],
    drum: () => { const p = [[cyl(.5, .5, .56, 16), '#a5402f', [0, .32, 0]], [cyl(.53, .53, .08, 16), '#e4dac6', [0, .62, 0]], [cyl(.53, .53, .07, 16), '#c99b3f', [0, .05, 0]], [cyl(.03, .03, .8, 6), '#8f6a42', [.05, .72, .1], [0, .5, 1.35]], [cyl(.03, .03, .8, 6), '#8f6a42', [0, .74, -.1], [0, -.6, 1.4]]]; for (let i = 0; i < 8; i++) p.push([box(.035, .56, .035), '#e4dac6', [Math.cos(i * .785) * .51, .32, Math.sin(i * .785) * .51], [0, -i * .785, i % 2 ? .3 : -.3].map((v, j) => j == 2 ? 0 : v)]); return p; },
    trumpet: () => [[lathe([[.36, 0], [.24, .1], [.1, .3], [.06, .6]], 14), '#c99b3f', [.75, .5, 0], [0, 0, PI / 2]], [cyl(.05, .05, .95, 7), '#c99b3f', [-.2, .5, 0], [0, 0, PI / 2]], [tube([[-.3, .5, 0], [.28, .5, .02], [.42, .34, .02], [.28, .18, .02], [-.3, .18, .02], [-.44, .34, .02], [-.3, .5, 0]], .045, 26, 6), '#a87a2c'], [cyl(.06, .06, .4, 7), '#e4dac6', [-.13, .42, .02]], [cyl(.06, .06, .4, 7), '#e4dac6', [.02, .42, .02]], [cyl(.06, .06, .4, 7), '#e4dac6', [.17, .42, .02]], [cone(.09, .12, 8), '#2f2a22', [-.72, .5, 0], [0, 0, -PI / 2]]],
    pan: () => [[lathe([[0, 0], [.46, 0], [.58, .16], [.52, .16], [.43, .05], [0, .05]], 16), '#3a3432'], [box(.75, .07, .13), '#5a3524', [.9, .16, 0], [0, 0, .12]], [cyl(.32, .36, .04, 9), '#f0e8d6', [-.05, .08, .02], [0, 0, 0], [1, 1, .85]], [dome(.15, 10, 4), '#d99a2b', [-.02, .1, 0], [0, 0, 0], [1, .8, 1]]],
    pot: () => [[lathe([[0, 0], [.42, 0], [.5, .1], [.5, .6], [.46, .6], [0, .58]], 16), '#4d6f6b'], [dome(.5, 14, 3), '#3c5754', [0, .6, 0], [0, 0, 0], [1, .35, 1]], [ball(.08, 7, 5), '#c99b3f', [0, .83, 0]], [ring(.12, .04, PI, 8), '#2f2a22', [.52, .4, 0], [PI / 2, 0, -PI / 2]], [ring(.12, .04, PI, 8), '#2f2a22', [-.52, .4, 0], [PI / 2, 0, PI / 2]]],
    chili: () => [[tube([[-.6, .75, 0], [-.35, .5, 0], [.05, .34, 0], [.45, .34, 0]], .17, 12, 8), '#b23a25'], [cone(.17, .45, 8), '#b23a25', [-.72, .92, 0], [0, 0, .75]], [ball(.18, 8, 6), '#b23a25', [.46, .34, 0]], [cone(.2, .16, 7), '#5f7a35', [.58, .35, 0], [0, 0, 1.45]], [tube([[.6, .35, 0], [.76, .4, 0], [.86, .56, 0]], .04, 6, 5), '#5f7a35']],
    book: () => [[box(.8, .16, 1), '#6d3d50', [0, .08, 0], [0, .1, 0]], [box(.76, .11, .96), '#efe5cf', [.05, .08, .01], [0, .1, 0]], [box(.74, .14, .92), '#c99b3f', [.02, .23, 0], [0, -.2, 0]], [box(.7, .1, .88), '#efe5cf', [.07, .23, .01], [0, -.2, 0]], [box(.66, .15, .84), '#4d6f6b', [0, .375, 0], [0, .28, 0]], [box(.62, .1, .8), '#efe5cf', [.05, .375, .01], [0, .28, 0]], [box(.08, .02, .5), '#a5402f', [.02, .46, .2], [0, .28, 0]]],
    typer: () => { const p = [[slab([[-.45, 0], [.5, 0], [.5, .16], [.1, .42], [-.45, .42]], 1), '#4a3a44', [0, 0, 0], [0, -PI / 2, 0]], [cyl(.11, .11, 1.12, 10), '#2f2a22', [0, .5, -.28], [0, 0, PI / 2]], [box(.62, .5, .03), '#efe5cf', [0, .78, -.34], [-.18, 0, 0]], [cyl(.09, .09, .06, 8), '#c99b3f', [.62, .5, -.28], [0, 0, PI / 2]]]; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) p.push([cyl(.05, .05, .06, 6), '#e4dac6', [-.33 + c * .13, .24 + r * .07, .4 - r * .12], [.5, 0, 0]]); return p; },
    ink: () => [[lathe([[0, 0], [.32, 0], [.36, .1], [.32, .36], [.15, .44], [.15, .56], [0, .56]], 9), '#2f2f45'], [box(.36, .16, .02), '#efe5cf', [0, .22, .33], [-.06, 0, 0]], [slab([[0, 0], [.13, .25], [.17, .6], [.06, .95], [-.1, .62], [-.09, .22]], .03), '#d9c9a0', [.14, .62, 0], [0, .4, -.38]], [cyl(.018, .018, .7, 5), '#8f6a42', [.07, .6, 0], [0, .4, -.38]]],
    hammer: () => [[cyl(.06, .085, 1.05, 8), '#b98050', [0, .55, 0]], [box(.44, .22, .22), '#5b6466', [.06, 1.08, 0]], [cyl(.14, .14, .14, 10), '#5b6466', [.36, 1.08, 0], [0, 0, PI / 2]], [slab([[0, .11], [0, -.11], [-.34, .02], [-.34, .08]], .2), '#5b6466', [-.16, 1.08, 0]], [cyl(.09, .095, .3, 8), '#a5402f', [0, .16, 0]]],
    gear: () => [[slab(gear(.5, 9), .2), '#c08a3a', [0, .5, 0]], [cyl(.22, .22, .28, 10), '#8f6a42', [0, .5, 0], [PI / 2, 0, 0]], [cyl(.09, .09, .3, 6), '#2f2a22', [0, .5, 0], [PI / 2, 0, 0]], [slab(gear(.28, 7), .16), '#3f7470', [.62, .82, 0], [0, 0, .2]], [cyl(.07, .07, .2, 6), '#2f2a22', [.62, .82, 0], [PI / 2, 0, 0]]],
    boat: () => [[slab([[-.62, .3], [-.42, 0], [.42, 0], [.72, .32]], .4), '#3f7470'], [box(1.1, .05, .3), '#b98050', [.03, .3, 0]], [cyl(.03, .03, 1.1, 6), '#8f6a42', [0, .85, 0]], [slab([[.05, .45], [.05, 1.36], [.62, .45]], .03), '#efe5cf'], [slab([[-.05, .5], [-.05, 1.2], [-.48, .5]], .03), '#d99a2b']],
    cactus: () => { const p = [[lathe([[0, 0], [.26, 0], [.36, .38], [.4, .38], [.4, .46], [0, .46]], 12), '#b5633c'], [cyl(.2, .2, .7, 8), '#4e7d46', [0, .8, 0]], [dome(.2, 8, 4), '#4e7d46', [0, 1.15, 0]], [tube([[.15, .78, 0], [.38, .8, 0], [.42, 1.08, 0]], .09, 8, 6), '#5d8f4e'], [ball(.09, 6, 5), '#5d8f4e', [.42, 1.1, 0]], [tube([[-.15, .92, 0], [-.34, .94, 0], [-.37, 1.2, 0]], .08, 8, 6), '#5d8f4e'], [ball(.08, 6, 5), '#5d8f4e', [-.37, 1.22, 0]], [cone(.1, .12, 6), '#c9504a', [0, 1.38, 0], [PI, 0, 0]]]; return p; },
    shroom: () => [[lathe([[0, 0], [.2, 0], [.15, .3], [.17, .6], [0, .6]], 10), '#e8dcc0'], [lathe([[0, .98], [.26, .9], [.48, .66], [.5, .54], [.18, .56], [0, .56]], 14), '#a5402f'], [ball(.08, 6, 4), '#efe5cf', [.2, .88, .16], [0, 0, 0], [1, .5, 1]], [ball(.1, 6, 4), '#efe5cf', [-.2, .84, .2], [0, 0, 0], [1, .5, 1]], [ball(.08, 6, 4), '#efe5cf', [.02, .92, -.24], [0, 0, 0], [1, .5, 1]], [lathe([[0, 0], [.09, 0], [.08, .28], [0, .28]], 8), '#e8dcc0', [.42, 0, .15]], [dome(.19, 9, 4), '#c0623f', [.42, .25, .15]]],
    can: () => [[lathe([[0, 0], [.36, 0], [.32, .58], [.28, .58], [0, .5]], 14), '#6f8f8a'], [tube([[.3, .14, 0], [.6, .36, 0], [.8, .66, 0]], .055, 8, 6), '#6f8f8a'], [cone(.14, .13, 9), '#c99b3f', [.85, .73, 0], [0, 0, 2.45]], [tube([[-.3, .5, 0], [-.6, .55, 0], [-.62, .22, 0], [-.34, .12, 0]], .045, 12, 5), '#4d6f6b'], [ring(.24, .035, PI, 10), '#4d6f6b', [0, .58, 0]]],
    parcel: () => [[box(.8, .62, .7), '#d8b07a', [0, .31, 0]], [box(.83, .65, .1), '#a5402f', [0, .31, 0]], [box(.1, .65, .73), '#a5402f', [0, .31, 0]], [ring(.14, .045, PI * 2, 9), '#a5402f', [.14, .72, 0], [0, .3, .5]], [ring(.14, .045, PI * 2, 9), '#a5402f', [-.14, .72, 0], [0, -.3, -.5]]]
  };
  const cache = {};
  const get = n => cache[n] || (cache[n] = fit(merge(models[n](), .02)));
  return { G, merge, fit, get, rnd, gear, coil };
})();

/* The seven sections. Station angles run clockwise from the eyes at the front. */
const SECTIONS = [
  { id: 'creatures', name: 'Small creatures', col: '#6d7a33', at: -90, kinds: ['beetle', 'snail', 'fish'], hook: 'Something is moving under that rock.',
    qa: [['Can a beetle steer by the Milky Way?', 'Yes. Dung beetles do. Researchers put them in a planetarium to check.'], ['How many teeth does a snail have?', 'Thousands, all on a ribbon of a tongue.'], ['Do fish close their eyes to sleep?', 'They rest with them open. Almost no fish have eyelids.']],
    life: ['{n} keeps a snail in a shoebox and tells it about school.', '{n} knows which creek rocks to turn over, and always turns them back.', '{n} still stops on walks to move beetles off the path.'],
    work: 'counts river insects for a living', eve: 'keeps a tank of ugly, beloved fish', late: 'has just learned the names of six beetles' },
  { id: 'sky', name: 'The night sky', col: '#35486b', at: 90, kinds: ['planet', 'rocket', 'scope'], hook: 'One of those stars is not twinkling.',
    qa: [['How old is the sunlight on your hand?', 'About eight minutes. It left the Sun before you asked.'], ['Would Saturn float in a bathtub?', 'It is less dense than water, so yes. Finding the bathtub is the hard part.'], ['What were the dots Galileo saw beside Jupiter?', 'Moons. Four of them, and they moved every night he looked.']],
    life: ['{n} stays up to find the star that does not twinkle. It is Jupiter.', '{n} saves a whole summer for a secondhand telescope.', '{n} drives two hours to somewhere dark, with a thermos and no signal.'],
    work: 'runs the small planetarium two towns over', eve: 'leaves the porch light off to see better', late: 'has just found Saturn alone for the first time' },
  { id: 'music', name: 'Music', col: '#a5402f', at: 130, kinds: ['guitar', 'drum', 'trumpet'], hook: 'Someone next door is practicing.',
    qa: [['How long have people been making flutes?', 'At least 35,000 years. One was carved from a vulture wing bone.'], ['Why do frets crowd together up the neck?', 'Each one shortens the string by the same share, not the same distance.'], ['What note is a trumpet with no buttons pressed?', 'Several. Your lips choose which one.']],
    life: ['{n} drums on every table in the house.', '{n} learns four chords and plays them until the neighbors know them too.', '{n} plays badly at a friend\'s wedding and nobody minds.'],
    work: 'teaches trumpet to loud children', eve: 'plays the same four chords after dinner', late: 'has just bought a drum and warned everyone' },
  { id: 'cooking', name: 'Cooking', col: '#d2942c', at: -130, kinds: ['pan', 'pot', 'chili'], hook: 'The whole house smells like onions.',
    qa: [['Why does a chili feel hot when it is not?', 'It sets off the same nerve that reports real heat.'], ['Why does an egg go solid when you heat it?', 'Its proteins unfold, tangle up, and cannot untangle.'], ['Why does browned food taste like more?', 'Sugars and proteins react and make hundreds of new flavors.']],
    life: ['{n} makes an egg alone for the first time and burns it proudly.', '{n} ruins one pot and learns soup in the other.', '{n} makes a stew that people ask for by name.'],
    work: 'cooks lunch for ninety people a day', eve: 'always makes too much on purpose', late: 'has just got the rice right' },
  { id: 'stories', name: 'Stories', col: '#6d3d50', at: 180, kinds: ['book', 'typer', 'ink'], hook: 'The book is still open where it was left.',
    qa: [['Who is the first author we know by name?', 'Enheduanna, a priestess in Ur, more than 4,000 years ago.'], ['How did anyone print a book before Gutenberg?', 'Carved wooden blocks. One surviving scroll is dated 868.'], ['What did they make the ink in old manuscripts from?', 'Often oak galls, the lumps that tiny wasps leave on oak trees.']],
    life: ['{n} reads under the blanket with a flashlight. Same book. Again.', '{n} fills a notebook and shows it to exactly one person.', '{n} finishes a draft. It is not good yet. It is finished.'],
    work: 'writes books, slowly', eve: 'reads out loud to whoever is around', late: 'has just started a notebook' },
  { id: 'making', name: 'Making things', col: '#3f7470', at: 50, kinds: ['hammer', 'gear', 'boat'], hook: 'The clock has screws on the back.',
    qa: [['Why do two touching gears turn opposite ways?', 'Where the teeth meet they move together, so the wheels have to disagree.'], ['How does a boat sail into the wind?', 'It zigzags. The sail pulls like a wing and the keel stops the sideways slide.'], ['Why does a longer hammer hit harder?', 'The same swing moves the head faster.']],
    life: ['{n} takes the kitchen clock apart. Most of it goes back.', '{n} builds a boat that sinks, then one that does not.', '{n} fixes the chair instead of buying a new one.'],
    work: 'repairs wooden boats', eve: 'fixes the neighbors\' chairs for free', late: 'has just built one crooked shelf' },
  { id: 'growing', name: 'Growing things', col: '#4e7d46', at: -50, kinds: ['cactus', 'shroom', 'can'], hook: 'A crack in the sidewalk has a leaf in it.',
    qa: [['How big can a mushroom get?', 'One honey fungus in Oregon spreads under nearly four square miles.'], ['What are cactus spines, really?', 'Leaves. They save water, give a little shade and keep mouths away.'], ['How does a buried seed know which way is up?', 'Tiny starch grains sink inside its root cells, and it feels which way.']],
    life: ['{n} plants a bean in a paper cup and checks it every hour.', '{n} keeps one cactus alive through three bedrooms.', '{n} gives away tomatoes because there are too many.'],
    work: 'looks after the town\'s oldest trees', eve: 'waters everything before breakfast', late: 'has just sprouted an avocado pit' }
];
