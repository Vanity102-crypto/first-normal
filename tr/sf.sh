cd /fnw
nice -n 19 python3 tr/r_sf60.py 1280 800 0 > /tmp/sf.log 2>&1; echo DONE >> /tmp/sf.log
bash tr/cutall.sh stillfall
