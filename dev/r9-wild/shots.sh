#!/bin/sh
# shots.sh SHEET COLS script.js ... : runs the scripts side by side (3 at most) and puts their pictures on one sheet
S=$1; C=$2; shift 2; export OUT=/home/claude/out W=${W:-960} H=${H:-540}; for f in "$@"; do /home/claude/rig/run.sh /home/claude/rig/$f "${QS:-?rare=fetch}" > /tmp/log_$f & done; wait; L=""; for f in "$@"; do grep -v "^shot\|^up" /tmp/log_$f; for n in $(grep "^shot" /tmp/log_$f | awk '{print $2}'); do L="$L $OUT/$n.png"; done; done; python3 -I /home/claude/rig/sheet.py $OUT/$S.jpg $C $L; echo $L
