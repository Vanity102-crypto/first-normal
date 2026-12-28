# all runs a..b, 4 at once, summary line
seq $2 $3 | xargs -P 4 -I{} sh -c 'RUN={} timeout 100 node fight.mjs '$1' $(({}+1)) | grep "^{"' | python3 -I -c "
import sys,json
R=[json.loads(l) for l in sys.stdin]; print(len(R),'won',sum(r['done'] for r in R),'hits',sum(len(r['hits'].split()) for r in R),'miss',sum(r['misses'] for r in R),'T',min(r['fightT'] or 0 for r in R),max(r['fightT'] or 0 for r in R)); print(*[(r['run'],r['done'],r['hl'][:260]) for r in R if r['hits']],sep='\n')"
