cd /fnw
while ! grep -q "END cartographers" /tmp/cut.log; do sleep 3; done
bash tr/cutall.sh flop-trot extinction-run kemetropolis copy-it-wrong
