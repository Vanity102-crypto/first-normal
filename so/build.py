"""Slightly Off, with two more chapters. base.html is the demo as Callum made it."""
s=open('/fnw/so/base.html',encoding='utf8').read()
def R(a,b,n=1):
    global s
    assert a in s,a[:100];s=s.replace(a,b,n)
# more maps
R("const twinDir = new THREE.Vector3(lowX,15,lowZ).normalize();","""const RING=[]; for(let i=0;i<10;i++){ const a=Math.PI+(i+.5)*.628; RING.push([126+Math.cos(a)*11.5,Math.sin(a)*11.5,3.2,1.2,8+i%3,{ring:a}]); }
const FARW=(d,s)=>{ const o=[]; for(let u=-14,i=0;u<140;u+=17,i++) for(const v of [-d,d]) o.push([u+(v>0?6:0),v+(i%3-1)*2,4.6,2.6,s+(i*5)%6,{far:1}]); return o; };
const COURSE2=[[3.6,0,5,.9,5.2],[9.4,3.2,1.7,.8,3],[35.6,2.4,4.2,1,4.8],[71.8,-2.6,4.2,1,4.8],[103.6,2,4.2,1,4.8],...RING,...FARW(26,9)];
const COURSE3=[[3.6,0,5,.9,5.2],[43.4,0,4.8,1,4.8],[83.4,0,4.8,1,4.8],...RING,...FARW(25,7)];
const COURSE4=[[3.6,0,5,.9,5.2]], SPOT4=[[7.6,0]]; { let u=3.6, v=0; [0,42,-48,-20,55,-35,0,48,-58,30,-30,52,-42].forEach((a,i)=>{ const d=i?10.3:8.4; u+=d*Math.cos(a*Math.PI/180); v+=d*Math.sin(a*Math.PI/180); COURSE4.push([u,v,2.5,2.5,7.2]); if(i===3||i===6||i===9) SPOT4.push([u+3.2,v]); }); }
COURSE4.push(...RING,...FARW(27,8));
const twinDir = new THREE.Vector3(lowX,15,lowZ).normalize();""")
R("const maps = [await buildAll(Object.values(MAP).flat()), await buildAll(COURSE.map(([u,v,w,d,h,o={}])=>{ const [x,z]=at2(u,v);","const course=C=>buildAll(C.map(([u,v,w,d,h,o={}])=>{ const [x,z]=at2(u,v);")
R("return [x,z,w,d,h,o.far?undefined:[0,0],ALONG,o]; }))];","return [x,z,w,d,h,o.far?undefined:[0,0],ALONG,o]; }));\nconst maps = [await buildAll(Object.values(MAP).flat()), await course(COURSE), await course(COURSE2), await course(COURSE3), await course(COURSE4)];")
R("function useMap(n){ mapNow=n;","function useMap(n){ mapNow=n;")
R("const CHECK = [[7.6,0]","const CHECK1 = [[7.6,0]");R("const OUT = at2(126,0);","let CHECK=CHECK1; const OUT = at2(126,0);\n/*MORE*/")
R("const shadeBlock=(x,z)=>{","const shadeStone=(x,z)=>{");R("[0]?.object.userData.b; }, shadeAt=","[0]?.object.userData.b; }, shadeBlock=(x,z)=>shadeStone(x,z)||(chap>1&&story.stage==='yours'?shadeBody2(x,z):null), shadeAt=")
# starting a chapter
R("function becomeShadow(at=0){ makePerson(); useMap(1);","function becomeShadow(at=0){ makePerson(); useChapter(chap);")
R("if(!at) Object.assign(you,{tries:0,leaps:0,time:0,far:0});\n","if(!at&&!you.again){ fails=0; Object.assign(you,{tries:chap>1?1:0,leaps:chap>1?1:0,time:0,far:0,sawStop:0,sawBow:0}); } you.again=0; warnT=0; heed.clear();\n") if "far:0});\n" in s else None
R("const p=at?at2(...CHECK[at]):ROUTE[0];","const hold=at>0||chap>1, p=hold?at2(...CHECK[at]):ROUTE[0];")
R("face:toSun+(at?0:-1.57)","face:toSun+(hold?0:-1.57)");R("Object.assign(him,{mind:at?'hold':'route'","Object.assign(him,{mind:hold?'hold':'route'")
R("if(at||you.leaps) say(touch?'Let go when you are ready.':'SPACE to let go.',3); else say('You are his shadow now. He walks, and you follow.',5);","reachCh(chap); if(chap>1&&!at&&!you.told){ you.told=1; say(CHAPTERS[chap].say,3.6); setTimeout(()=>{ if(story.stage==='yours'&&mode==='play') say(['','','They do not know you are here. Ride in the big shadow.','One of them has no shadow. That one is him.','Every shadow is a clock hand. Wait until yours points at the next one.'][chap],5.5); },3900); } else if(at||you.leaps) say(touch?'Let go when you are ready.':'SPACE to let go.',3); else say(CHAPTERS[1].say,5);")
R("function caught(text){ if(you.snap>0) return;","function caught(text){ if(you.snap>0) return; fails++; if(/stepped on you\\.$/.test(text)) try{ const n=localStorage['so.caught']=(+localStorage['so.caught']||0)+1; if(n>9) window.FNA?.hit('look'); }catch{}")
R("if(you.snap<=0){ st.shut=0; becomeShadow(check);","if(you.snap<=0){ st.shut=0; you.again=1; becomeShadow(check);")
R("if(u>CHECK[i][0]-2.2) check=i;","if(u>CHECK[i][0]-2.2){ check=i; window.FNA?.hit('shade'); }")
# out of one chapter, into the next
R("{ st.stage='free'; st.t=0; hush(); sound.free(); st.time=you.time; } }","{ hush(); sound.free(); const n=chap; best(n,you.time); window.FNA?.hit(['one','two','three','four'][n-1]); if(!fails) window.FNA?.hit('quick'); st.total=(n===1?0:st.total||0)+you.time; if(n<4){ reachCh(n+1); st.stage='between'; st.t=0; } else { st.stage='free'; st.t=0; st.time=you.time; } } }")
R("  else if(st.stage==='free'){","""  else if(st.stage==='between'){ uFade.value=1; you.breath=1; you.walk*=1-ease(6,dt); pitch+=(.95-pitch)*ease(.8,dt); wish={dx:0,dz:0,mag:0,speed:1};      // you are out. it is just not over
    if(t>.5&&!st.said){ st.said=1; say(['','You got out. You have nobody to be the shadow of.','You got out again. It is getting dark in there without you.','Nobody else is looking. Something bigger is.'][chap],3.6); }
    if(t>4&&st.said===1){ st.said=2; say('He found you.',2.2); sound.seen(); } if(t>5.2&&!st.shut){ st.shut=1; cover(true); }
    if(t>5.9){ st.shut=st.said=0; chap++; you.told=0; you.again=0; becomeShadow(0); setTimeout(()=>cover(false),140); } }
  else if(st.stage==='free'){""")
R("const acting=()=>['taking','person','folding','yours','free','last']","const acting=()=>['taking','person','folding','yours','between','free','last']")
R("if(mapNow===1) moveCourse(dt);","if(mapNow>0) moveCourse(dt); if(chap>1&&mapNow===chap&&(story.stage==='yours'||story.stage==='between')) moreStep(dt);")
R("st.stage='last'; st.t=0; useMap(0);","st.stage='last'; st.t=0; chap=1; useChapter(1); useMap(0);")
R("function begin(){ useMap(0);","function begin(){ chap=1; CHECK=CHECK1; bigs.forEach(r=>r.mesh.visible=false); if(folk) folk.forEach(I=>I.visible=false); aimSun(0); useMap(0);")
R("camera.position.copy(cam); camera.lookAt(eye);","camera.position.copy(cam); if(shake>0&&!matchMedia('(prefers-reduced-motion:reduce)').matches){ camera.position.y+=Math.sin(now*61)*shake*.09; camera.position.x+=Math.sin(now*47)*shake*.05; } camera.lookAt(eye);")
R("const y=story.stage==='yours'","const y=story.stage==='yours'") if 0 else None
# sounds
R("leave:go(t=>tone(t,196,98,.12,.4,2.4)),","leave:go(t=>tone(t,196,98,.12,.4,2.4)), boom:go((t,d)=>{ const v=Math.max(0,1-d/46); if(v<=0) return; tone(t,58,26,.55*v,.01,.7); hiss(t,'lowpass',220,60,.4*v,.01,.4); }), groan:go(t=>{ tone(t,70,48,.3,.3,1.8,'sawtooth'); tone(t+.1,106,71,.14,.4,1.6,'triangle'); }), groan2:go(t=>tone(t,52,66,.18,.3,1.1,'triangle')),")
# title, and picking a chapter
R("""<button data-go="shadow" id="skip" hidden>Start as the shadow</button>""","""<span id="skip" hidden><button data-ch="1">One</button><button data-ch="2">Two</button><button data-ch="3">Three</button><button data-ch="4">Four</button></span>""")
R("<small>A few minutes long. Better with sound.</small>","<small id=\"tm\">Four chapters. Better with sound.</small>")
R("<h2>He is still looking.</h2>","<h2>He is still looking.</h2>");R("""<button class="main" data-go="shadow">Escape again</button>""","""<button class="main" data-ch="1">Escape again</button><button data-ch="2">Chapter two</button><button data-ch="3">Chapter three</button><button data-ch="4">Chapter four</button>""");R("<small>This is a demo. Thank you for playing.</small>","<small>That is all four. Thank you for playing.</small>")
R("const later=()=>{ let r=false; try{ r=localStorage.getItem('slightly-off-act')==='2'; }catch{} $('skip').hidden=!r; };","""const later=()=>{ let r=0, L=[]; try{ r=+localStorage['slightly-off-ch']||(localStorage.getItem('slightly-off-act')==='2'?1:0); for(let i=1;i<5;i++){ const t=+localStorage['slightly-off-t'+i]; if(t) L.push(['One','Two','Three','Four'][i-1]+' in '+fmt(t)); } }catch{} $('skip').hidden=!r; $('skip').style.cssText='display:'+(r?'flex':'none')+';gap:10px;flex-wrap:wrap'; document.querySelectorAll('#skip [data-ch]').forEach(b=>{ b.disabled=+b.dataset.ch>r; b.style.opacity=b.disabled?.35:1; }); if(L.length) $('tm').textContent=L.join(', ')+'.'; };
for(const b of document.querySelectorAll('[data-ch]')) b.addEventListener('click',()=>{ sound.wake(); begin(); chap=+b.dataset.ch; you.told=0; you.again=0; becomeShadow(0); setMode('play'); });""")
R("$('result').textContent='You got away in '+fmt(story.time)+(best&&best<=story.time?'. Your best is '+fmt(best)+'.':'.');","$('result').textContent='You got away from him four times. It took '+fmt(story.total||story.time)+' in the shade.';")
R("function ending(){ cover(true); let best=null; try{ best=+localStorage.getItem('slightly-off-best')||null; if(!best||story.time<best) localStorage.setItem('slightly-off-best',story.time); }catch{}","function ending(){ cover(true);")
R("window.game={story,","window.game={get chap(){return chap},set chap(n){chap=n},get bigs(){return bigs},get folk(){return folkNow},lanes,laneV,shadeBody2,get GT(){return GT},set GT(v){GT=v},get gLook(){return gLook},heed,get fails(){return fails},get pitch(){return pitch},story,")
R('sun.position.set(S1.x-42,45,S1.z+33);','sun.position.set(S1.x+sunDir.x*69.84,sunDir.y*69.84,S1.z+sunDir.z*69.84);')
R('window.game={','window.game={COURSE4,SPOT4,aimSun,get sunA(){return sunA},shadeStone,slide,')
R('else if(you.gone>2.5&&you.leap<=0','else if(chap!==4&&you.gone>2.5&&you.leap<=0')
s=s.replace("/*MORE*/",open('/fnw/so/more.js',encoding='utf8').read())
open('/fnw/fn/slightly-off/play/index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
