cd /fnw
bash tr/cutall.sh visiting-hours blot headworks
while ! grep -q DONE /tmp/gl.log; do sleep 3; done
bash tr/cutall.sh slightly-off
