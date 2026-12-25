cd /fnw
for k in "$@"; do nice python3 tr/edl.py $k; LOOP=1 nice python3 tr/edl.py $k; done >> /tmp/cut.log 2>&1; echo "END $*" >> /tmp/cut.log
