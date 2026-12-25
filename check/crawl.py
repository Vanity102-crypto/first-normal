import re,os,html,urllib.parse as U
R='/fnw/fn/';bad={};n=0;pages=[]
for d,_,fs in os.walk(R):
    if '.git' in d or 'store-backend' in d: continue
    for f in fs:
        if f.endswith('.html'): pages.append(os.path.join(d,f))
for p in pages:
    s=open(p,encoding='utf8',errors='ignore').read();t=re.sub(r'<script.*?</script>','',s,flags=re.S);ids=set(re.findall(r'\bid=["\']?([\w-]+)',s))
    for m in re.findall(r'(?:href|src|poster)=["\']([^"\'${}]+)["\']',t):
        m=html.unescape(m)
        if re.match(r'(https?:|data:|mailto:|javascript:|blob:|//)',m): continue
        n+=1;path,_,frag=m.partition('#');path=path.split('?')[0];q=os.path.normpath(os.path.join(os.path.dirname(p),U.unquote(path))) if path else p
        if os.path.isdir(q): q=os.path.join(q,'index.html')
        if not os.path.exists(q): bad.setdefault(p[len(R):],set()).add(m)
print(len(pages),'pages',n,'links');[print(k,sorted(v)[:6]) for k,v in bad.items()]
vis=re.compile(r'<(script|style).*?</\1>',re.S)
for p in pages:
    if '/play/' in p: continue
    t=html.unescape(re.sub(r'<[^>]+>',' ',vis.sub('',open(p,encoding='utf8',errors='ignore').read())))
    if '\u2014' in t or '\u2013' in t: print('dash',p[len(R):],t[max(0,t.find('\u2014')-40):t.find('\u2014')+40] if '\u2014' in t else 'en '+t[t.find('\u2013')-30:t.find('\u2013')+30])
    for w in ('504','lorem','TODO','undefined','NaN'):
        if w in t: print(w,p[len(R):],repr(t[t.find(w)-40:t.find(w)+40]))
