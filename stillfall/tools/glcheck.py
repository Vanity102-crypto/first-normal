#!/usr/bin/env python3
# Run before every publish:  python3 stillfall/tools/glcheck.py   (stamp.py runs it too)
# Shader rules that a real Windows graphics card enforces and a test browser does not. Breaking one can lose the
# whole graphics on that card, and then Chrome blocks 3D for the site. Each vertex shader (a shader text with
# gl_Position in it) must not read the cast shadows (cloudSh, shMap, shT, uSh0, uSh1) or use dFdx, dFdy or fwidth.
# Use cloudS0 (clouds only) in a vertex shader, and read shadows in the fragment shader.
import os, re, sys
js = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'play', 'js')
BAD = re.compile(r'\b(cloudSh|shMap|shT|dFdx|dFdy|fwidth)\s*\(|\buSh[01]\b')
bad = 0
for f in sorted(os.listdir(js)):
    if not f.endswith('.js') or f.startswith('three'): continue
    s = open(os.path.join(js, f), encoding='utf-8').read()
    for m in re.finditer(r'`((?:\\.|[^`\\])*)`', s, re.S):
        t = m.group(1)
        if 'gl_Position' not in t: continue
        t2 = re.sub(r'\bfloat\s+(cloudSh|shMap|shT)\s*\(', '', t)  # a definition is not a read
        for b in BAD.finditer(t2):
            line = s.count('\n', 0, m.start()) + t[:max(0, b.start())].count('\n') + 1
            print(f'{f}:{line}: vertex shader uses {b.group(0).strip()}'); bad += 1
# one class with the same method twice: the second silently replaces the first (cache 75 lost every creature that way)
for f in sorted(os.listdir(js)):
    if not f.endswith('.js') or f.startswith('three'): continue
    cls, seen = None, set()
    for n, l in enumerate(open(os.path.join(js, f), encoding='utf-8'), 1):
        m = re.match(r'(?:export )?class (\w+)', l)
        if m: cls, seen = m.group(1), set()
        m = re.match(r'  (?:static |async )*(\w+)\([^)]*\) \{', l)
        if m and cls and m.group(1) not in ('if', 'for', 'while', 'switch', 'catch'):
            if m.group(1) in seen: print(f'{f}:{n}: {cls}.{m.group(1)}() is there twice'); bad += 1
            seen.add(m.group(1))
print('glcheck:', 'clean' if not bad else f'{bad} problem(s)')
sys.exit(1 if bad else 0)
