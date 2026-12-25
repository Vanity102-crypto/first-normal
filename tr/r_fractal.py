import sys,re;sys.path.insert(0,'/fnw/tr');from rec import R
JS=re.search(r'def fractal.*?pts=ev\(g,"""(.*?)"""',open('/fnw/film.py').read(),16).group(1).replace('\\\\','\\')
r=R('fractal','fractal/play/',w=960,h=600)
r.css('#menu{transition:none!important}')
for n,(seed,bio) in enumerate((('41','fungal'),('7','arid'),('88','volcanic'),('19','amethyst'),('63','tundra'),('5','mesa'))):
    r.js("([s,b])=>{force=b;mode='run'}",[seed,bio]);r.js("([s,b])=>{const e=document.querySelector('#biome');e.value=b;e.dispatchEvent(new Event('change'));document.querySelector('#seed').value=s;document.querySelector('#f').requestSubmit()}",[seed,bio]);
    r.open(bio);r.go(26);pts=r.js(JS) or [];it=iter(pts[:14])
    def e(i):
        if i%3==0:
            q=next(it,None)
            if q:r.g.mouse.move(*q);r.g.mouse.down();r.g.mouse.up()
    r.go(52,1,e);r.close();r.js("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
r.end()
