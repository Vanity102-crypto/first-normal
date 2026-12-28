# ps.sh PORT 'opts json' : fly the bird with the test pilot
echo "const opt=$2;" > /tmp/o$1.js; cat pp.js /tmp/o$1.js psim.js > /tmp/ps$1.js; W=${W:-320} H=${H:-180} Q=0 timeout 500 ./go.sh $1 /tmp/ps$1.js > /tmp/ps$1.out 2>&1; python3 - $1 <<'P'
import sys,json; t=open(f'/tmp/ps{sys.argv[1]}.out').read()
try: d=json.loads(t); print('\n'.join(d.pop('L'))); print(d)
except Exception: print(t[:1500])
P
