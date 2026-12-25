import re,sys
f,pat=sys.argv[1:3];n=int(sys.argv[3]) if len(sys.argv)>3 else 12;a=int(sys.argv[4]) if len(sys.argv)>4 else 120
s=open(f,errors='replace').read();last=-999
for m in re.finditer(pat,s):
    if m.start()-last<a: continue
    last=m.start();print(f'[{m.start()}]',s[max(0,m.start()-a):m.end()+a].replace('\n','⏎'));print();n-=1
    if not n:break
