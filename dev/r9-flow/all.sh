# every world at once, on all cores. sh all.sh [verbose 0/1] [json name]
cd "$(dirname "$0")"; for g in 0,9 6,1 2,7 3,8,4,5; do V=${1:+$1} node flow.mjs $g ${2:+/tmp/$2.$g.json} > /tmp/flow.$g.txt 2>&1 & done; wait; head -1 /tmp/flow.0,9.txt; cat /tmp/flow.0,9.txt /tmp/flow.6,1.txt /tmp/flow.2,7.txt /tmp/flow.3,8,4,5.txt | grep -v "^world"
