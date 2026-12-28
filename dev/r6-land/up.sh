# up.sh PORT ROOT : start one page and leave it up, so tests skip the start
cd /home/claude/bk; ROOT=$2/stillfall/play W=${W:-480} H=${H:-270} Q=${Q:-0} ./go.sh $1; tail -c 200 d$1.log
