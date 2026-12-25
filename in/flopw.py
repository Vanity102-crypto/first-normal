import sys;sys.path.insert(0,'/fnw/tr');from rec import R;from PIL import Image;import io
r=R('flop-trot','flop-trot/play/#debug',w=1920,h=1080,init="localStorage.setItem('flop-trot-dolls',JSON.stringify({bt:9999,own:{},dares:{},look:'calico',walked:0,total:9999,taught:1}))");r.click('^Play');r.live(500);r.js("()=>{__ft.SHOP.forEach(w=>__ft.save.own[w.key]=1);__ft.setTool('stretch')}")
r.css('#hint,.hint,.toast{display:none!important}');r.click('^World');r.click('^Day$');r.js("()=>{__ft.setTool('drop')}");r.js("(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}})()")
r.js("()=>{Object.defineProperty(__ft.view,'ax',{get:()=>.66,set(){}});const X=__ft.buildSet(__ft.hero().pos().x+30,'roofs');__ft.go(X+2);__ft.setWalk('ninja');__ft.hero().say=()=>{}}");r.g.mouse.move(2,2);r.skip(84)
o=Image.new('RGB',(5*386,4*220));k=0
for i in range(20):
    r.skip(4);im=Image.open(io.BytesIO(r.g.screenshot(type='png'))).convert('RGB');im.save(f'/tmp/fw{i}.png');o.paste(im.resize((384,216)),(i%5*386,i//5*220))
o.save('/tmp/zz.png');r.end()
