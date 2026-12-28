#!/usr/bin/env python3
# Stall finder for Stillfall: flies worlds with the autopilot in a headless browser and lists every frame that built a shader program
# inside a draw (a stall on any card), uploaded a texture or a big buffer, or ran long. The work itself is stalls.js, run in the page.
#   python3 stillfall/tools/stalls.py WORLD:FRAMES[:AT] ...      e.g.  python3 stillfall/tools/stalls.py 4:3000 3:600:3000
# Needs playwright for Python and a chromium. Settings, all optional:
#   URL=http://127.0.0.1:8213/stillfall/play/   the game, served from this tree (python3 -m http.server from the repo root)
#   CHROMIUM=/path/to/chromium                  the browser (default: playwright's own)
#   K=15     draw one frame in K, the rest run their script only (a software renderer draws a frame in seconds)
#   WAIT=0   seconds on the start screen first (the shaders built in the background after the start)
#   Q=0      picture quality; W, H the window size (default 320x180)
# Read the rows by what happens in them: prog (programs built inside the frame, should be 0), async (started on the side by the game,
# view.js gate), tex/up (textures and bytes uploaded), buf (buffer bytes), geo (geometries drawn the first time), js (ms of script).
import sys, json, time, os
from playwright.sync_api import sync_playwright
url = os.environ.get('URL', 'http://127.0.0.1:8213/stillfall/play/'); W = int(os.environ.get('W', '320')); H = int(os.environ.get('H', '180'))
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stalls.js')).read()
args = ['--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None, args=args, headless=True); pg = b.new_page(viewport={'width': W, 'height': H}); logs = []
    pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('ERR ' + str(e)))
    pg.add_init_script('window.__test=true;'); pg.goto(url); pg.wait_for_selector('#boot.off', state='attached', timeout=300000)
    pg.add_script_tag(content=js); pg.set_default_timeout(3000000); time.sleep(float(os.environ.get('WAIT', '0')))
    pg.evaluate(f"()=>__sf.V.setQuality({int(os.environ.get('Q', '0'))})"); print('programs at the start', pg.evaluate('()=>__sf.V.r.info.programs.length'))
    for a in sys.argv[1:] or ['4:3000']:
        w, fr, at = (a.split(':') + ['0'])[:3]; t = time.time()
        r = pg.evaluate(f"()=>__stalls({w},{{frames:{fr},at:{at},every:{os.environ.get('K', '15')}}})")
        print('WORLD', w, 'in', round(time.time() - t), 's, reached', r['end'], 'm, drawn', r['drawn'], 'avg', r['avg'], 'worst', r['worst'], 'programs', r['progs'], 'built between frames', r['bg'])
        for x in r['rows']: print('  ', json.dumps(x)[:500])
        print('   programs built inside frames:', sum(x.get('prog', 0) for x in r['rows'])); sys.stdout.flush()
    for l in logs:
        if 'AudioContext' not in l: print(l[:300])
    b.close()
