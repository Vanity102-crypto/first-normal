#!/bin/sh
# run.sh script.js [query]: OUT W H from the env
cat /home/claude/rig/lib.js "$1" > /tmp/_$$.js; export PLAYJS=/home/claude/first-normal/stillfall/play/js; Q="$2" timeout 280 xvfb-run -a -s "-screen 0 1280x1024x24" node /home/claude/rig/game.mjs /tmp/_$$.js 2>&1 | grep -v "^$" | tail -${TAIL:-40}
