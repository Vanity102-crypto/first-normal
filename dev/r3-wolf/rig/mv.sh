# sh mv.sh move N ST [A] [D] [RG]: a contact sheet of a move
cd /home/claude/rig; Q='?see=warden' W=480 H=270 MV=$1 N=$2 ST=$3 A=${4:-0.75} D=${5:-4200} RG=${6:-0} timeout 150 node game.mjs m1.js > /tmp/mv_$1.log 2>&1; grep -v shot /tmp/mv_$1.log | cut -c1-600; python3 -I sheet.py /tmp/w/mv_$1.png 4 $(for i in $(seq 0 $(($2-1))); do printf "m_$1_%02d " $i; done)
