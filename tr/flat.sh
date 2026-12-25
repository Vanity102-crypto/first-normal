cd /fnw
for k in carto dept draw er flop fractal fz model nov owl pc sw ob kem; do timeout 1500 python3 tr/r_$k.py; done > /tmp/flat.log 2>&1; echo DONE >> /tmp/flat.log
