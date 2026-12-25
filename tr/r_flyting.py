import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('flyting','flyting/play/',w=960,h=600);r.click('Rab Gallow','.rival,button');r.live(900);r.open('fight')
L=['You reek so bad the fleas on you all itch','Your singing sticks like gravel in your throat','You talk so slow my beard began to grow','Your brother sold your wits to buy some bread','You brag and bleat and badly miss the beat']
for k in range(3):
    w=(r.js("[...document.querySelectorAll('mark')].pop()?.textContent") or '').strip(' .,!?').lower();t={'ditch':L[0],'goat':L[1],'ago':L[2],'head':L[3]}.get(w,L[4]);r.js("document.querySelector('textarea').focus()")
    for i in range(0,len(t),3): r.g.keyboard.type(t[i:i+3]);r.go(1)
    r.go(4);r.g.keyboard.press('Enter');r.go(42)
r.close();r.end()
