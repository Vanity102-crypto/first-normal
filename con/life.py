"""What each game does when nobody is touching it. One small script per game, added by pack."""
Q="const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)return;"
LIFE={
# pen lines that never sit still, the way a drawing does when you draw it three times
'novares':"if(innerWidth>1240)setTimeout(()=>window.FNA&&FNA.hang(document.body,'position:fixed;right:max(14px,calc(50vw - 610px));bottom:-26px;width:150px;rotate:5deg;z-index:50;padding:8px 8px 34px;background:#e9d7b2;box-shadow:0 10px 24px #000a','#1f3687','#e9d7b2'),900);"+Q+"const T=[...document.querySelectorAll('filter[id^=pen] feTurbulence')],b=T.map(t=>+t.getAttribute('seed'));let i=0;setInterval(()=>{if(document.hidden)return;i=(i+1)%3;T.forEach((t,j)=>t.setAttribute('seed',b[j]+i*9))},210)",
}
def add(k,h):
    import re
    h=re.sub(r'<script id="fn-lf">.*?</script>','',h,flags=re.S)
    if k not in LIFE: return h
    i=h.rindex('</body>');return h[:i]+'<script id="fn-lf">(()=>{'+LIFE[k]+'})()</script>'+h[i:]
