#!/usr/bin/env python3
# Run this once before every publish of Stillfall:  python3 stillfall/tools/stamp.py
# It gives every game file an address with its own content in it (an import map in play/index.html),
# so a browser can never mix a new file with an old one from its cache, and it raises the cache number in sw.js.
# Pass --keep to stamp without raising the cache number.
import hashlib, json, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# the shader rules a real Windows card enforces come first: a publish with a broken one is refused
if subprocess.run([sys.executable, os.path.join(root, 'tools', 'glcheck.py')]).returncode: sys.exit('stamp: fix the shader problems above first')
js = os.path.join(root, 'play', 'js')
h = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]
files = sorted(f for f in os.listdir(js) if f.endswith('.js'))
imp = {f'./js/{f}': f'./js/{f}?h={h(os.path.join(js, f))}' for f in files}
page = os.path.join(root, 'play', 'index.html'); s = open(page, encoding='utf-8').read()
tag = '<script type="importmap" id="sf-map">' + json.dumps({'imports': imp}, separators=(',', ':')) + '</script>'
s, n = re.subn(r'<script type="importmap" id="sf-map">.*?</script>', lambda m: tag, s, flags=re.S)
if not n: s = s.replace('<script>(()=>{const E=[];window.__sfE=E;', tag + '\n<script>(()=>{const E=[];window.__sfE=E;', 1)
s = re.sub(r'<script type="module" src="js/main\.js[^"]*"></script>', f'<script type="module" src="{imp["./js/main.js"]}"></script>'.replace('src="./js/', 'src="js/'), s)
# every file the game imports from the start is asked for at once, instead of one level of imports after another (files loaded later, like buddata.js and the workers, are left out)
need, todo = set(), ['main.js']
while todo:
    f = todo.pop()
    if f in need or not os.path.exists(os.path.join(js, f)): continue
    need.add(f); src = open(os.path.join(js, f), encoding='utf-8').read()
    todo += re.findall(r"""^\s*import\s+(?:[^'";]*?\s+from\s+)?['"]\./([\w.-]+\.js)['"]""", src, flags=re.M) + re.findall(r"""^\s*export\s+[^'";]*?\s+from\s+['"]\./([\w.-]+\.js)['"]""", src, flags=re.M)
    todo += re.findall(r"""[;}]\s*import\s+(?:[^'";()]*?\s+from\s+)?['"]\./([\w.-]+\.js)['"]""", src)
pre = '<!--sf-preload-->' + ''.join(f'<link rel="modulepreload" href="{imp["./js/" + f]}">' for f in sorted(need) if f != 'main.js') + '<!--/sf-preload-->'
s = re.sub(r'<!--sf-preload-->.*?<!--/sf-preload-->', '', s, flags=re.S)
s = s.replace(tag, tag + pre, 1)
open(page, 'w', encoding='utf-8').write(s)
sw = os.path.join(root, 'sw.js'); t = open(sw).read(); c = int(re.search(r'stillfall-(\d+)', t).group(1))
if '--keep' not in sys.argv: t = t.replace(f'stillfall-{c}"', f'stillfall-{c + 1}"', 1); c += 1
open(sw, 'w').write(t)
print(f'stamped {len(files)} files, cache stillfall-{c}')
