import json,glob,os,sys
key,out=sys.argv[1:3];f=max(glob.glob('/root/.claude/projects/-home-claude/*.jsonl'),key=os.path.getmtime);best=None
for l in open(f):
    if key in l and '"tool_use"' in l:
        for c in json.loads(l)['message']['content']:
            if c.get('type')=='tool_use' and c['name']=='Bash' and key in c['input']['command'] and 'in/again.py' not in c['input']['command']: best=c['input']['command']
s=best;a=s.index("python3 - <<'E'\n")+16;open(out,'w').write(s[a:s.index('\nE\n',a)+1]);print(len(best))
