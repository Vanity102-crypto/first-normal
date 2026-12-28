#!/bin/sh
# run.sh NAME script.mjs args: with the virtual screen the software graphics need. Output in /tmp/o/NAME
mkdir -p /tmp/o; n=$1; shift; W=${W:-160} H=${H:-90} timeout ${T:-110} xvfb-run -a node --expose-gc "$@" >/tmp/o/$n 2>&1
