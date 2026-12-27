#!/bin/bash
# go.sh PORT file : restart the page server with fresh code, then run a file of code
P=$1; pkill -9 -f "daemon.mjs $P "; sleep 1; rm -f /home/claude/bk/d$P.log; cd /home/claude/bk; (setsid nohup node daemon.mjs $P ${W:-960} ${H:-540} ${Q:-1} $URL > d$P.log 2>&1 &); for i in $(seq 160); do grep -q ready d$P.log && break; sleep 0.5; done; [ -n "$2" ] && ./js.sh $P < $2
