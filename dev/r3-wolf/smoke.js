return 'w0 '+GO(0,200,10);
//SHOT s0
NR(60,1/30); return 'w0b '+__sf.s.mode;
//SHOT s0b
return 'w10 '+GO(10,3000,10)+' '+JSON.stringify({hp:__sf.warden&&__sf.warden.hp});
//SHOT s10
NR(150,1/30); const w=__sf.warden; return 'w10b '+__sf.s.mode+' '+(w&&JSON.stringify({hp:w.hp,ph:w.phase,mv:w.move&&w.move.k}));
//SHOT s10b
SH(1,2);
//SHOT r3-wolf-play
const w2=__sf.warden; __sf.V.setQuality(0); w2.cmd&&w2.cmd('idle',__sf.s.p); NR(60,1/20); w2.seeCam={a:0.75,e:0.12,d:620,ty:-10}; SH(1,2);
//SHOT r3-wolf-34
__sf.warden.seeCam={a:Math.PI/2,e:0.06,d:640,ty:-10}; SH(1,2);
//SHOT r3-wolf-side
__sf.warden.seeCam={a:0.02,e:0.08,d:640,ty:-10}; SH(1,2);
//SHOT r3-wolf-front
