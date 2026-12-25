p='/fnw/vh/game.html';h=open(p).read()
def R(a,b):
    global h
    assert a in h,a[:60];h=h.replace(a,b,1)
R("#hp b{","#hp .bb{width:min(74vw,620px);height:20px;background:#17171c;border:3px solid #17171c;box-shadow:0 0 0 2px #f4efe2;position:relative;margin-top:3px}#hp .bb>*{position:absolute;inset:0;transform-origin:0 50%;background:#e9c35c}#hp .bb s{background:#c8321f}#hp .pb{width:min(48vw,400px);height:8px;background:#17171c;border:2px solid #17171c;position:relative;margin-top:3px}#hp .pb u{position:absolute;inset:0;background:#f4efe2;transform-origin:50% 50%}#hp .pb.f u{background:#a9d36b}#stm{width:150px;height:16px;background:#17171c;border:4px solid #17171c;position:relative;align-self:center}#stm:before{content:\"\";position:absolute;inset:0;background:#a9d36b;transform:scaleX(var(--k,1));transform-origin:0 50%}#stm.dry:before{background:#c8321f}#fk{position:absolute;right:max(16px,3vw);bottom:calc(16px + env(safe-area-inset-bottom));min-width:64px;min-height:56px;background:#17171c;border:0;padding:8px 12px;display:flex;gap:4px;align-items:center;justify-content:center;pointer-events:auto;font-size:18px;color:#f4efe2}#fk.no{opacity:.5}#fk svg{display:block}#hp b{")
R('<div id="bt"><div id="lt" aria-label="Lights left"></div>','<button id="fk" aria-label="Drink. It takes a second."></button><div id="bt"><div id="lt" aria-label="Lights left"></div><div id="stm" aria-hidden="true"></div>')
R("Red is where it swings. Move away from it with a swipe or the arrows. Tap or press space to hit.","Watch its body. Step away from the side it winds up on, with the arrows or a swipe. Tap or press space to hit.")
R("@media(max-width:620px){","@media(max-width:620px){#stm{width:84px}#me{display:none!important}#bt{padding:0 86px;gap:8px}#lt{padding:5px 7px;gap:2px}#lt svg{width:12px}#hp .bb{height:16px}")
R("#hp{display:flex;gap:5px;","#hp{display:flex;gap:5px;")
open(p,'w').write(h);print('html ok')
