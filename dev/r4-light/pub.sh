# pub.sh "message": merge main, bump cache, rebuild zip, push branch and main
set -e; cd /home/claude/first-normal; git add -A; git commit -qm "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" || true; git fetch -q origin main; git merge -q --no-edit origin/main 2>/dev/null || { git status --short | grep -E "^(UU|AA)"; echo CONFLICT; exit 1; }
for f in stillfall/play/js/*.js; do node --check $f 2>/dev/null || node --input-type=module --check < $f || { echo BAD $f; exit 1; }; done
n=$(git show origin/main:stillfall/sw.js | grep -o 'stillfall-[0-9]*' | head -1 | grep -o '[0-9]*'); sed -i "s/const C=\"stillfall-[0-9]*\"/const C=\"stillfall-$((n+1))\"/" stillfall/sw.js
python3 stillfall/tools/stamp.py --keep
(cd /home/claude/ws && python3 con/zips.py stillfall >/dev/null); git add -A; git commit -qm "$1 (cache $((n+1)))" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; git push -q origin r4-light; echo merged, cache $((n+1)), HEAD $(git log --oneline -1)
