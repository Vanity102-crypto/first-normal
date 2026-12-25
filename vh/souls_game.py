p='/fnw/vh/game.js';s=open(p).read()
def R(a,b,n=1):
    global s
    assert a in s,a[:90];s=s.replace(a,b,n)
R("const SF={","const SF={glint:k=>{const p={L:-.6,R:.6}[k]||0;tone(1760,.16,.13,'triangle',2640,0,p);tone(3520,.1,.05,'sine',3520,.02,p)},parry:()=>{tone(2093,.5,.26,'triangle',1980);tone(3136,.4,.12,'sine',3000,.01);nz(4200,.12,.35,2600);tone(196,.3,.3,'square',98)},stag:()=>{tone(65,1.1,.5,'sawtooth',40);nz(500,.7,.4,120);tone(1318,.6,.1,'triangle',659,.08)},huff:()=>nz(700,.22,.2,420,1.4),drink:()=>{for(let i=0;i<4;i++)tone(240+i*30,.1,.16,'sine',420+i*30,.12+i*.21)},ah:()=>{tone(523,.3,.12,'triangle',784);nz(900,.5,.12,500)},roar:()=>{tone(58,1.3,.5,'sawtooth',44);tone(87,1.2,.3,'square',52,.05);nz(240,1.2,.5,90,.8)},")
R("const pl={act:null,","const pl={par:0,act:null,")
R("f={fuel:0,","f={st:5,stT:0,po:0,fl:2+(SV.i>3?1:0),drink:0,vul:0,gl:0,stop:0,kick:0,hpS:B.hp,crit:0,fuel:0,")
R("lights:4+(SV.tools.includes('oil')?1:0)","lights:5+(SV.tools.includes('oil')?1:0)")
i=s.index(" f.atk=function*(k,tell,o={})");j=s.index(" f.opn=function*(d)")
s=s[:i]+""" f.atk=function*(k,tell,o={}){if(f.over)return;const r=o.real||k,v=o.q||o.wait?1:.9+f.rnd()*.22;tell*=v;f.a={k,real:r,ph:'tell',t:0,d:tell,p:0,...o};if(!o.q)sfx('tell',k);if(f.tool('bell')&&!o.fake)sfx('bell',r);if(o.wait){yield tell;const t0=f.t;while(!(pl.act&&pl.t<.12&&({L:'R',R:'L',H:'D'}[r]===pl.act))&&f.t-t0<14)yield 0}
  else if(o.fake){yield tell;f.a.ph='back';yield*f.span(.28);f.a=null;return}
  else{const g=min(tell*.6,.27);if(o.hold){yield tell;f.a.ph='hang';f.a.p=1;yield*f.span(o.hold*(.75+f.rnd()*.6));f.gl=.27;f.glk=r;sfx('glint',r);yield g}else{yield tell-g;f.gl=.27;f.glk=r;sfx('glint',r);yield g}}
  f.a.ph='go';sfx('whoosh',r);f.a.t=0;f.a.d=.3;if(o.flash)f.flash=1;yield .15;f.par=0;f.impact(r);yield .15;if(!f.a)return;f.a.ph='rest';yield*f.span(f.par?.62:o.rest||.24);f.a=null};
 /* L+ is a held swing, L- is a quick one, ~L is not real */
 f.combo=function*(q,base,o={}){for(let i=0;i<q.length;i++){if(f.over||f.hp<=f.floor)return;let t=q[i],k=t.replace(/[~+-]/g,''),fk=t[0]==='~',hd=t.endsWith('+')?.42:0,fs=t.endsWith('-')?.7:1,sc=i?.88:1;yield*f.atk(k,base*fs*sc*(fk?.62:1),{fake:fk,hold:hd,...(o.x?o.x(k):{})});if(f.po>=1){yield*f.stag();return}yield fk?.1:o.gap??.12}};
 f.stag=function*(){f.po=0;f.crit=1;sfx('stag');mark('it fell over');f.kick=.6;yield*f.opn(2.5);f.crit=0};
 f.rec=function*(d){f.a=null;d*=1+.28*f.tool('hand');f.vul=f.od=d;f.talk(f.hp<f.max*.35?'low':'open',.35);while(f.vul>0&&f.hp>f.floor&&!f.over){if(f.po>=1){yield*f.stag();return}yield 0}f.vul=0;yield .12};
 f.walk=function*(d){f.a={k:'W',ph:'walk',t:0,d,p:0,dx:(f.wd=-(f.wd||1))*(.5+f.rnd()*.4)};yield d;f.a=null};
 f.roar=function*(t){f.a={k:'H',ph:'tell',t:0,d:.9,p:0};sfx('roar');f.kick=1;f.go=.3;if(t)say(t,3);yield 1;f.a.ph='back';yield*f.span(.25);f.a=null;yield .2};
 /* never the same thing twice in a row */
 f.bag=(L)=>{let i;do i=floor(f.rnd()*L.length);while(L.length>1&&i===f.li);f.li=i;return L[i]};
"""+s[j:]
R("const ok=pl.act&&pl.t<pl.d&&","if(pl.par>0&&k!=='D'&&f.k!=='ffi'){f.par=1;pl.par=0;f.po=min(1,f.po+.36);f.vul=.8;f.stop=.09;f.kick=.35;sfx('parry');buzz(40);mark('turned it');f.feed(2);return}const ok=pl.act&&pl.t<pl.d&&")
R("if(near){f.slow=.42;f.close++;","f.vul=max(f.vul,.55);if(near){f.slow=.3;f.close++;f.po=min(1,f.po+.12);")
R("f.ouch=()=>{f.go=1;","f.ouch=()=>{if(f.drink>0){f.drink=0;say('You spilled it.',1.6)}f.st=max(0,f.st-1.5);f.vul=0;f.kick=.8;f.go=1;")
R("dt*=f.speed;f.dt=dt;","if(f.stop>0){f.stop-=dt;return}dt*=f.speed;f.dt=dt;if(f.stT>0)f.stT-=dt;else f.st=min(5,f.st+dt*2.3);f.po=max(0,f.po-dt*.03);if(f.vul>0)f.vul-=dt;f.gl=max(0,f.gl-dt);f.kick=max(0,f.kick-dt*2.2);if(f.drink>0){f.drink-=dt;if(f.drink<=0){f.lights=min(f.maxL,f.lights+2);sfx('ah');hud()}}f.hpS=f.hp>f.hpS?f.hp:max(f.hp,f.hpS-dt*max(3,(f.hpS-f.hp)*1.6));bars(f);")
R("function move(dt){","function move(dt){pl.par=max(0,pl.par-dt);")
R("function act(a){","function drink(){const f=F;if(!f||f.over||paused||f.fl<1||f.drink>0||f.lights>=f.maxL||f.mode==='shots'||f.mode==='hold')return;f.fl--;f.drink=1.05;f.saw=1;sfx('drink');hud()}\nfunction act(a){if(a==='Q')return drink();")
R("if(pl.act&&pl.t<pl.d*.72)return;pl.act=a;","if(pl.act&&pl.t<pl.d*.72)return;if(F.st<.8){sfx('huff');F.dry=.5;return}F.st-=1;F.stT=.32;pl.act=a;")
i=s.index("function strike(){");j=s.index("/* ------------------------------------------------ words on the screen */")
s=s[:i]+"""function strike(){if(locks)return knock();if(!F||F.over||pl.cool>0||F.drink>0)return;if(F.mode==='shots'||F.mode==='hold'){pl.sw=1;pl.cool=.17;F.struck=1;return}const f=F,a=f.a;if(f.st<.5){sfx('huff');f.dry=.5;pl.cool=.2;return}pl.sw=1;f.st=max(0,f.st-.75);f.stT=.4;
 /* hit it right as it swings and the cane turns it */
 if(a&&!a.fake&&!a.slip&&((a.ph==='tell'||a.ph==='hang')&&f.gl>0||a.ph==='go'&&a.t<.16)){pl.par=.24;pl.cool=.34;return}
 pl.cool=.26;if((f.open>0||f.burn>0||f.vul>0)&&f.hp>f.floor){const c=f.crit&&f.open>0?3:1;f.crit=0;f.hp=max(f.floor,f.hp-c);f.po=min(1,f.po+(f.open>0?0:.07));f.talk('hurt',.16);f.hurt=c>1?1.6:1;f.stop=c>1?.12:.045;f.kick=c>1?.7:.16;f.cap--;sfx('hit');if(c>1)sfx('stag');buzz(c>1?50:18);f.hitN++;if(f.tool('lolly')&&f.hitN%6===0&&f.lights<f.maxL)f.lights++;hud()}else{sfx('clink');pl.cool=.46;if(f.k==='ffi')zero()}}
"""+s[j:]
R("const mark=n=>{const z=document.createElement('i');z.className='cc';z.textContent='close';","const mark=n=>{const z=document.createElement('i');z.className='cc';z.textContent=n;")
R("$('hp').innerHTML=f.k==='ffi'?'<b>until 6</b>':Array.from({length:n},(_,i)=>`<i class=\"${i<f.hp?'':'x'}\"></i>`).join('');","$('hp').innerHTML=f.k==='ffi'?'<b>until 6</b>':f.k==='rabies'?Array.from({length:n},(_,i)=>`<i class=\"${i<f.hp?'':'x'}\"></i>`).join(''):'<div class=\"bb\"><u></u><s></s></div><div class=\"pb\"><u></u></div>';bars(f);$('stm').hidden=f.k==='rabies';$('fk').hidden=f.k==='rabies'||f.mode==='hold';$('fk').innerHTML=FK.repeat(f.fl)||'<span>empty</span>';$('fk').classList.toggle('no',!f.fl);")
R("const lvl=()=>","const FK='<svg width=\"17\" height=\"30\" viewBox=\"0 0 17 30\"><path d=\"M6 1h5v6l5 6v15H1V13l5-6z\" fill=\"#a9d36b\" stroke=\"#17171c\" stroke-width=\"2\"/><path d=\"M4 16h9\" stroke=\"#f4efe2\" stroke-width=\"3\"/></svg>';\nfunction bars(f){const h=$('hp'),q=h.querySelector?.('.bb');if(q){q.children[0].style.transform=`scaleX(${max(0,f.hpS/f.max)})`;q.children[1].style.transform=`scaleX(${max(0,f.hp/f.max)})`;const p=h.querySelector('.pb');p.children[0].style.transform=`scaleX(${f.open>0?1:f.po})`;p.classList.toggle('f',f.open>0)}const t=$('stm');if(t){t.style.setProperty('--k',f.st/5);f.dry=max(0,(f.dry||0)-.016);t.classList.toggle('dry',f.dry>0||f.st<.8)}}\nconst lvl=()=>")
R("cam.x=pl.x*(port?.8:1)+","cam.x=(RM?0:sin(t*61)*f.kick*.035)+pl.x*(port?.8:1)+")
R("cam.y=1.55+pl.y+","cam.y=1.55+(RM?0:sin(t*53)*f.kick*.03)+pl.y+")
R("open:f.open>0||f.burn>0||f.fin>0,","open:f.open>0||f.burn>0||f.fin>0||(f.vul>0&&!f.a),")
R("if(S_.dead<1)f.B.draw(E2,S_);","if(S_.dead<1){f.B.draw(E2,S_);SWING(E2,f,t)}")
R("' ':'S',","' ':'S',q:'Q',Q:'Q',r:'Q',R:'Q',")
R("$('tb').onclick=","$('fk').onclick=e=>{e.stopPropagation();au();act('Q')};$('tb').onclick=")
R("b(3)||b(12)","b(1)?'Q':b(3)||b(12)")
i=s.index("/* red pencil. it shows");j=s.index("if(!E)card('<h2>This one needs WebGL 2.")
s=s[:i]+r"""/* a glint, right before it lets go. that is the only thing it gives you */
const star=(x,y,r,c='#fff6d8')=>`<g style="transform:translate(${x.toFixed(1)}%,${y.toFixed(1)}%)"><path d="M0 ${-r}Q${r*.09} ${-r*.09} ${r} 0Q${r*.09} ${r*.09} 0 ${r}Q${-r*.09} ${r*.09} ${-r} 0Q${-r*.09} ${-r*.09} 0 ${-r}Z" fill="${c}" stroke="#17171c" stroke-width="3" stroke-linejoin="round" transform="rotate(${(r*1.4).toFixed(0)})"/></g>`;
function over(o,as,f){const s=$('ov');let h='';if(f&&!f.over&&f.gl>0&&f.a&&!f.gone&&f.mode!=='shots'){const u=1-f.gl/.27,r=(as>1?74:52)*sin(min(1,u*1.15)*PI*.92+.12),q=(f.a.k==='L'?-1:f.a.k==='R'?1:0);h+=star(50+(q*1.25-pl.x)*(as>1?13:23)+q*(as>1?6:5),q?(as>1?33:37):(as>1?24:30),max(4,r))}
 if(f&&!f.over&&f.a&&f.a.ph==='tell'&&!f.a.fake&&(SV.show===1||f.a.wait)){const G={L:[80,46,0],R:[20,46,180],H:[50,70,90],D:[80,46,0]}[f.a.real],z=1+.1*sin(time*12);h+=`<g style="transform:translate(${G[0]}%,${G[1]}%)"><g transform="rotate(${G[2]}) scale(${z.toFixed(2)})"><circle r="42" fill="#a9d36b" stroke="#17171c" stroke-width="6"/><path d="M-20 0H18M3-17L20 0L3 17" fill="none" stroke="#17171c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g></g>`}
 if(f&&f.mode==='shots'&&!f.over&&f.ring<5){const r=34+max(-.2,f.ring)*62;h=`<circle cx="50%" cy="74%" r="34" fill="#17171caa" stroke="#f4efe2" stroke-width="5"/><circle cx="50%" cy="74%" r="${r.toFixed(1)}" fill="none" stroke="${abs(f.ring)<.085?'#a9d36b':'#f4efe2'}" stroke-width="3"/>`}
 if(f&&f.slip&&f.cap>0){const x=50+(pose(f.a?{...f.a,ph:'tell',p:1}:null).x-pl.x)*(as>1?15:27);h=star(x+2,as>1?34:38,26+8*sin(time*14),'#a9d36b')}
 if(h!==ovk){s.innerHTML=h;ovk=h}}
"""+s[j:]
R("SV.show===1?'Arrows in every room':SV.show===0?'No arrows':'Arrows in the first room'","SV.show===1?'Arrows on':'Arrows off'");R("SV.show=SV.show===1?0:SV.show===0?undefined:1","SV.show=SV.show===1?0:1")
R("'Every third hit gives you a light back.'","'Every sixth hit gives you a light back.'")
R("'Your openings last longer.'","'It stays tired longer.'")
R("window.__vh={","window.__vh={drink,")
open(p,'w').write(s);print('game ok')
