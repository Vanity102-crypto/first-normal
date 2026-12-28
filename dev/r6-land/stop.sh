#!/bin/bash
# stop.sh PORT : stop my page server on that port and the browser it started
for d in $(pgrep -f "^node daemon.mjs $1 "); do k=$(pgrep -P $d); g=$(for c in $k; do pgrep -P $c; done); kill -9 $d $k $g 2>/dev/null; done; true
