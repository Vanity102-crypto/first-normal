#!/usr/bin/env bash
# run once: bash setup.sh        (mac, linux, WSL, or a Claude Code cloud session)
set -e
W="$(cd "$(dirname "$0")" && pwd)"; cd "$W"; S=""; [ "$(id -u)" = 0 ] || S=sudo
# every script says /fnw. it is only a shortcut to this folder
if [ "$(readlink /fnw 2>/dev/null)" != "$W" ]; then $S ln -sfn "$W" /fnw 2>/dev/null || { echo "Could not make /fnw. On a Mac, add a line that says 'fnw<TAB>${W#/}' to /etc/synthetic.conf and restart."; exit 1; }; fi
# fn/ is the live site, on main
git fetch -q --depth 1 origin +main:refs/remotes/origin/main; [ -e fn/index.html ] || git worktree add -B site fn origin/main
# pages4.py reads some words out of an old commit
[ "$(git rev-parse --is-shallow-repository)" = false ] || git fetch -q --unshallow --filter=blob:none origin main workshop
npm i --no-audit --no-fund --silent; (cd eb && npm i --no-audit --no-fund --silent)
for g in bl fz; do rm -rf $g/node_modules; ln -s ../node_modules $g/node_modules; done
P="python3 -m pip install -q playwright pillow numpy scipy fonttools brotli cairocffi"; $P 2>/dev/null || $P --break-system-packages
command -v pyftsubset >/dev/null || export PATH="$PATH:$HOME/.local/bin"
command -v ffmpeg >/dev/null || { $S apt-get install -y -q ffmpeg libcairo2 >/dev/null 2>&1 || echo "Install ffmpeg to cut films."; }
if [ ! -e /usr/bin/google-chrome ]; then python3 -m playwright install chromium || true; C="$(python3 -c 'from playwright.sync_api import sync_playwright as s
with s() as p: print(p.chromium.executable_path)')"; $S ln -sf "$C" /usr/bin/google-chrome 2>/dev/null || grep -rl /usr/bin/google-chrome --include=*.py . | xargs sed -i.b "s#/usr/bin/google-chrome#$C#g"; fi
python3 - <<'P'
import glob,os;from PIL import Image
for f in glob.glob('art/*/*.webp'):
    o='po/'+f[4:-5]+'.png';os.makedirs(os.path.dirname(o),exist_ok=True)
    if not os.path.exists(o): Image.open(f).save(o,compress_level=1)
P
bash srv.sh; echo "Ready. The site is at http://localhost:8201"
