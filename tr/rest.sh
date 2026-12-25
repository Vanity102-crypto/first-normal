cd /fnw
while ! grep -q DONE /tmp/flat.log; do sleep 3; done
(timeout 900 python3 tr/r_ciw60.py; timeout 2400 python3 tr/r_vh60.py; timeout 1200 python3 tr/r_bl.py; timeout 2400 python3 tr/r_hw60.py; timeout 2400 python3 tr/r_so60.py) > /tmp/gl.log 2>&1; echo DONE >> /tmp/gl.log
