const sf=__sf, w=sf.warden; sf.V.setQuality(0); NR(30,1/20);
w.cmd('idle', sf.s.p); NR(110,1/20);
return JSON.stringify({st:w.st, anim:w.anim, b:w.b && {x:Math.round(w.b.x), s:Math.round(w.b.s-sf.s.s0), g:Math.round(w.b.g)}, p: Math.round(sf.s.p.s - sf.s.s0)});
//SHOT see_a
SH(1,1);
