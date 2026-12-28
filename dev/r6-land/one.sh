# one.sh PORT NAME 'opt' FILE : run one test in a page that is already up
cd /home/claude/bk; echo "const opt=$3;" > /tmp/o_$2.js; cat pp.js /tmp/o_$2.js $4 > /tmp/t_$2.js; T=${L:-100} ./js.sh $1 < /tmp/t_$2.js
