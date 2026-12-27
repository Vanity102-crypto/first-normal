window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
const lv=JSON.parse(JSON.stringify(L.STARTS[3])); lv.things=[['O',-40,700,200,1.6,10]];
L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at:300}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.near=(k,ds,dx,dy)=>{ const o=SL.lay.B.find(b=>b.k===k&&b.mine!=null); const p=__sf.s.p; p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05); __sf.frame(0.05); p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; return o; };
F(2,0.05); near('pl',260,-150,-60);
const P=__sf.V.deep.cos.pl.find(q=>q.u.uC.value.w>90); const m=P.a.material; m.fragmentShader=m.fragmentShader.replace(/gl_FragColor=vec4\(c,0\.\);/, 'gl_FragColor=vec4(c*20.+vec3(.3,0.,0.),0.);'); m.needsUpdate=true; F(3,0.05); return m.fragmentShader.includes('c*20.');
//SHOT dbg
