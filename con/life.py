"""What each game does when nobody is touching it. One small script per game, added by pack."""
Q="const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)return;"
LIFE={
# pen lines that never sit still, the way a drawing does when you draw it three times
'novares':"if(innerWidth>1240)setTimeout(()=>window.FNA&&FNA.hang(document.body,'position:fixed;right:max(14px,calc(50vw - 610px));bottom:-26px;width:150px;rotate:5deg;z-index:50;padding:8px 8px 34px;background:#e9d7b2;box-shadow:0 10px 24px #000a','#1f3687','#e9d7b2'),900);"+Q+"const T=[...document.querySelectorAll('filter[id^=pen] feTurbulence')],b=T.map(t=>+t.getAttribute('seed'));let i=0;setInterval(()=>{if(document.hidden)return;i=(i+1)%3;T.forEach((t,j)=>t.setAttribute('seed',b[j]+i*9))},210)",
# the slider shows you what it does, once, unless you got there first
'the-draw':Q+"let stop=0;for(const e of['pointerdown','keydown','wheel'])addEventListener(e,()=>stop=1,{once:true,passive:true});const go=()=>{if(typeof setP!=='function'||typeof pathEls==='undefined'||!Object.keys(pathEls).length)return setTimeout(go,400);if(location.hash)return;const to=+document.getElementById('pct').value||50;let t0=0,l=-1;const f=t=>{if(stop)return;t0=t0||t;const k=Math.min(1,(t-t0)/3200),e=k<.62?k/.62:1-(k-.62)/.38,a=k<.62?5+90*(1-Math.pow(1-e,2)):to+(95-to)*e*e,p=Math.round(a);if(Math.abs(p-l)>=3||k===1){l=p;setP(k===1?to:p)}if(k<1)requestAnimationFrame(f)};setTimeout(()=>requestAnimationFrame(f),900)};go()",
}
def add(k,h):
    import re
    h=re.sub(r'<script id="fn-lf">.*?</script>','',h,flags=re.S)
    if k not in LIFE: return h
    i=h.rindex('</body>');return h[:i]+'<script id="fn-lf">(()=>{'+LIFE[k]+'})()</script>'+h[i:]
