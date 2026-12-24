/* Flyting's rules: the verse engine, the daily lines and how a duel is scored.
   The page and the server both run this exact file. */
(function(){
'use strict';
// ================= VERSE ENGINE =================
const STOP = new Set(("a an the and or but nor of to in on at by for with as is are was were be been being am it its i me my mine we us our ours you your yours ye thou thee thy thine he him his she her hers they them their theirs this that these those so if then than too very not no do does did have has had will would shall should can could may might must from up down out off into onto upon over under just like what who whom which there here when where how why oh o yet some each such also im ive id ill youre youve youll youd hes shes theyre weve dont cant wont isnt arent wasnt didnt doesnt aint s t d ll re ve m").split(" "));
const LIGHT = new Set("a an the of to and or in on at is as".split(" "));
const BARB = new Set("you your yours yourself ye thou thee thy thine youre youve youll youd".split(" "));
const CONNECT = new Set("but yet so because though although if since therefore thus unless still whereas hence".split(" "));

function words(line){
  return (String(line).toLowerCase().replace(/[’'`]/g,"").match(/[a-z]+/g) || []);
}

// ---------- syllables ----------
const SYL = {ago:2,any:2,ego:2,icy:2,ivy:2,via:2,era:2,duo:2,boa:2,emu:2,couldnt:2,wouldnt:2,shouldnt:2,didnt:2,doesnt:2,isnt:2,wasnt:2,hasnt:2,hadnt:2,havent:2,arent:1,werent:1,wont:1,dont:1,cant:1,aint:1,theyre:1,youre:1,ive:1,id:1,youve:1,weve:1,theyve:1,theyll:1,youll:1,tongue:1,tongues:1,creating:3,every:2,everywhere:3,fire:1,fires:1,hour:1,hours:1,our:1,power:2,flower:2,flowers:2,tower:2,heaven:2,poem:2,poems:2,poet:2,poets:2,poetry:3,quiet:2,being:2,idea:3,ideas:3,create:2,created:3,creates:2,area:3,real:1,people:2,business:2,different:3,evening:2,family:3,laureate:3,hrafn:1,ligaya:3,hotaru:3,cicada:3,cicadas:3,naive:2,lion:2,lions:2,giant:2,giants:2,science:2,violent:3,violence:3,diamond:3,riot:2,diet:2,fuel:2,duel:2,duels:2,cruel:2,chaos:2,orange:2,whole:1,once:1,lyre:1,tired:1,fired:1,hired:1,inspired:2,liar:2,higher:2,are:1,were:1,where:1,there:1,here:1,more:1,whose:1,courage:2,ocean:2,oceans:2,somewhere:2,someone:2,everyone:3,anyone:3,everything:3,maybe:2,forever:3,beautiful:3,recipe:3,lute:1,smile:1,mile:1,while:1,simile:3,epitaph:3,rhyme:1,rhymes:1,rhymed:1,crime:1,whatever:3,toward:1,towards:1,naked:2,wicked:2,beloved:3,blessed:2,cursed:1,learned:1,aged:1,ragged:2,jagged:2,sacred:2,hundred:2,kindred:2,wretched:2,crooked:2,dogged:2,rugged:2,used:1,raised:1,closed:1,poured:1,wanted:2,ended:2,hated:2,faded:2};
function syl1(w){
  if(!w) return 0;
  if(SYL[w]!=null) return SYL[w];
  if(w.length<=3) return 1;
  let s=w, extra=0;
  if(/[^aeiouy]les$/.test(s)) s=s.slice(0,-1);
  else if(/(ses|xes|zes|ches|shes|ges|ces)$/.test(s)) {}
  else if(/[^aeiouy]es$/.test(s)) s=s.slice(0,-2);
  else if(/s$/.test(s) && !/(ss|us|is)$/.test(s)) s=s.slice(0,-1);
  if(/[^td]ed$/.test(s) && s.length>4) s=s.slice(0,-2);
  if(/[^aeiouy]le$/.test(s)) {}
  else if(/e$/.test(s) && !/(ee|ye|oe|ie)$/.test(s) && s.length>2) s=s.slice(0,-1);
  const groups = s.match(/[aeiouy]+/g) || [];
  let n = groups.length;
  if(/^y[aeiou]/.test(s) && groups[0] && groups[0][0]==="y") {} // yes, young: single group, fine
  n += (s.match(/(?<![ct])(ia|iu)|(?<![qg])(ua|uo|uu)|eo(?!u)/g)||[]).length;
  n += (s.match(/(?<![cstx])io/g)||[]).length;
  n += (s.match(/(?<![ct])ie(?=t|nt|nce)/g)||[]).length;
  n += (s.match(/oe(?=[mt])/g)||[]).length;
  if(/[aeiouy]ing$/.test(s)) n+=1;
  return Math.max(1,n);
}
function syllables(line){ return words(line).reduce((a,w)=>a+syl1(w),0); }

// ---------- rhyme ----------
// Uppercase tokens: A=ay E=ee I=eye O=oh U=oo W=aw V=ow(cow) Y=oy R=er Q=oo(book)
const IRR = {dead:"ded",head:"hed",bread:"bred",dread:"dred",spread:"spred",thread:"thred",tread:"tred",instead:"insted",ahead:"ahed",breath:"breth",death:"deth",threat:"thret",sweat:"swet",deaf:"def",health:"helth",wealth:"welth",stealth:"stelth",realm:"relm",breast:"brest",meant:"ment",dealt:"delt",ready:"redy",steady:"stedy",heavy:"hevy",weapon:"wepon",heaven:"heven",leather:"lether",feather:"fether",weather:"wether",said:"sed",says:"sez",again:"agen",against:"agenst",friend:"frend",friends:"frends",
great:"grAt",break:"brAk",steak:"stAk",they:"thA",grey:"grA",prey:"prA",obey:"obA",whey:"wA",convey:"convA",survey:"survA",hey:"hA",ballet:"balA",
heart:"hart",hearth:"harth",earth:"Rth",heard:"hRd",learn:"lRn",earn:"Rn",yearn:"yRn",search:"sRch",pearl:"pRl",early:"Rly",word:"wRd",world:"wRld",work:"wRk",worm:"wRm",worse:"wRs",worst:"wRst",worth:"wRth",were:"wR",beard:"bErd",
sword:"sOrd",war:"wOr",warm:"wOrm",swarm:"swOrm",ward:"wOrd",reward:"rewOrd",toward:"tOrd",door:"dOr",floor:"flOr",four:"fOr",pour:"pOr",your:"yOr",court:"kOrt",course:"kOrs",source:"sOrs",poor:"pOr",
are:"ar",bear:"bAr",pear:"pAr",wear:"wAr",swear:"swAr",tear:"tAr",there:"thAr",where:"whAr",their:"thAr",heir:"Ar",prayer:"prAr",ere:"Ar",liar:"lIr",choir:"kwIr",buyer:"bIr",
eye:"I",aye:"I",i:"I",buy:"bI",guy:"gI",bye:"bI",dye:"dI",eight:"At",weight:"wAt",freight:"frAt",height:"hIt",sleight:"slIt",
one:"wun",done:"dun",none:"nun",won:"wun",son:"sun",ton:"tun",gone:"gon",someone:"sumwun",anyone:"enywun",everyone:"evrywun",shone:"shon",come:"kum",some:"sum",become:"bekum",love:"luv",above:"abuv",glove:"gluv",dove:"duv",shove:"shuv",of:"uv",from:"frum",was:"wuz",what:"wut",
move:"mUv",prove:"prUv",remove:"remUv",approve:"aprUv",lose:"lUz",whose:"hUz",choose:"chUz",tomb:"tUm",womb:"wUm",comb:"kOm",climb:"klIm",
blood:"blud",flood:"flud",good:"gQd",wood:"wQd",stood:"stQd",could:"kQd",would:"wQd",should:"shQd",understood:"understQd",withstood:"withstQd",foot:"fQt",put:"pQt",full:"fQl",pull:"pQl",bull:"bQl",wolf:"wQlf",push:"pQsh",bush:"bQsh",
through:"thrU",threw:"thrU",you:"yU",do:"dU",to:"tU",too:"tU",two:"tU",who:"hU",shoe:"shU",canoe:"kanU",view:"vyU",adieu:"adU",sew:"sO",
laugh:"laf",tough:"tuf",rough:"ruf",enough:"enuf",cough:"kof",trough:"trof",though:"thO",dough:"dO",bough:"bV",plough:"plV",thought:"thWt",brought:"brWt",fought:"fWt",sought:"sWt",ought:"Wt",bought:"bWt",nought:"nWt",naught:"nWt",drought:"drVt",
now:"nV",how:"hV",cow:"kV",vow:"vV",brow:"brV",allow:"alV",wow:"wV",plow:"plV",prow:"prV",thou:"thV",endow:"endV",avow:"avV",somehow:"sumhV",eyebrow:"Ibrv",
own:"On",known:"nOn",grown:"grOn",shown:"shOn",thrown:"thrOn",flown:"flOn",blown:"blOn",sown:"sOn",mown:"mOn",bowl:"bOl",soul:"sOl",doll:"dol",
most:"mOst",post:"pOst",ghost:"gOst",host:"hOst",almost:"WlmOst",utmost:"utmOst",
give:"giv",live:"liv",forgive:"forgiv",young:"yung",among:"amung",tongue:"tung",unique:"unEk",touch:"tuch",double:"dubl",trouble:"trubl",country:"kuntry",couple:"kupl",
shall:"shal",want:"wont",wash:"wosh",watch:"woch",swan:"swon",squad:"skwod",
lower:"lOR",slower:"slOR",mower:"mOR",grower:"grOR",
the:"thu",a:"u",be:"bE",he:"hE",me:"mE",she:"shE",we:"wE"};

const VT = "aeiouAEIOUWVYRQ";
const isV = c => VT.includes(c);
function pseudo(w){
  if(IRR[w]) return IRR[w];
  let s = w;
  // past tense
  if(/ied$/.test(s)){ s = /^[^aeiou]*ied$/.test(s) ? s.slice(0,-3)+"Id" : s.slice(0,-3)+"Ed"; return norm(s); }
  if(/[td]ed$/.test(s) && /[aeiouy]/.test(s.slice(0,-2))){ const st=s.slice(0,-2); return norm(stemFix(st))+"id"; }
  if(/[^aeiou]ed$/.test(s) && /[aeiouy]/.test(s.slice(0,-2)) && s.length>4){ const st=s.slice(0,-2); return pseudo(stemFix(st))+"d"; }
  if(/[^aeiou]ing$/.test(s) && /[aeiouy]/.test(s.slice(0,-3))){ const st=s.slice(0,-3); return pseudo(stemFix(st))+"ing"; }
  return norm(s);
}
function stemFix(st){
  // named -> name, faded -> fade (single vowel + single consonant, not doubled)
  if(/^[^aeiouy]*[aeiou][^aeiouywx]$/.test(st)) return st+"e";
  if(/([^aeiou])\1$/.test(st) && !/(ll|ss)$/.test(st)) return st.slice(0,-1);
  return st;
}
function norm(s){
  s = s.replace(/ique$/,"Ek").replace(/que$/,"k").replace(/qu/g,"kw").replace(/ph/g,"f").replace(/ck/g,"k").replace(/tch/g,"ch").replace(/dge$/,"j");
  s = s.replace(/tion$/,"shun").replace(/sion$/,"zhun");
  s = s.replace(/eigh/g,"A").replace(/igh/g,"I").replace(/ough/g,"O").replace(/augh/g,"W");
  s = s.replace(/hood$/,"hQd").replace(/ook$/,"Qk").replace(/ower$/,"VR");
  s = s.replace(/cei/g,"sE");
  s = s.replace(/ear(?=[bcdfghjklmnpqrtvwxz])/g,"R");
  s = s.replace(/ee|ea/g,"E");
  s = s.replace(/ie(?=[^aeious])/g,"E");
  s = s.replace(/ai|ay|ei|ey/g,"A");
  s = s.replace(/oa/g,"O");
  s = s.replace(/oo/g,"U");
  s = s.replace(/ew(?=[^aeiou]|$)/g,"U").replace(/ue$/,"U").replace(/ui/g,"U");
  s = s.replace(/oi|oy/g,"Y");
  s = s.replace(/ou/g,"V");
  s = s.replace(/ow$/,"O").replace(/ow(?=[^aeiou])/g,"V");
  s = s.replace(/aw(?=[^aeiouAEIOUWVYRQ]|$)|au/g,"W").replace(/all/g,"Wl").replace(/alk/g,"Wk");
  s = s.replace(/oll$/,"Ol").replace(/old$/,"Old");
  s = s.replace(/or(?=[^aeiouy]|$)/g,"Or");
  s = s.replace(/(er|ir|ur)(?=[^aeiouAEIOUWVYRQ]|$)/g,"R");
  s = s.replace(/mb$/,"m");
  // magic e
  s = s.replace(/a(ng|st|[^aeiouAEIOUWVYRQ])e$/,"A$1").replace(/i([^aeiouAEIOUWVYRQ])e$/,"I$1").replace(/o([^aeiouAEIOUWVYRQ])e$/,"O$1").replace(/u([^aeiouAEIOUWVYRQ])e$/,"U$1").replace(/e([^aeiouAEIOUWVYRQ])e$/,"E$1").replace(/y([^aeiouAEIOUWVYRQ])e$/,"I$1");
  s = s.replace(/oe$/,"O").replace(/ie$/,"I").replace(/ye$/,"I");
  if(/^[^aeiouyAEIOUWVYRQ]*e$/.test(s)) s = s.replace(/e$/,"E");
  s = s.replace(/([^aeiouAEIOUWVYRQ])e$/,"$1");
  if(/^[^aeiouAEIOUWVYRQ]*y$/.test(s)) s = s.replace(/y$/,"I");
  else s = s.replace(/([^aeiouAEIOUWVYRQ])y$/,"$1E");
  s = s.replace(/(?<=.)y(?=[^aeiouAEIOUWVYRQ]|$)/g,"i");
  s = s.replace(/([^aeiou])o$/,"$1O").replace(/u$/,"U");
  s = s.replace(/(ll|ss|tt|dd|ff|zz|nn|mm|pp|gg|bb|rr)$/,m=>m[0]);
  s = s.replace(/IR$/,"Ir").replace(/VR$/,"Vr").replace(/OR$/,"Or");
  return s;
}
const WEAK = /^(E|R|ing|id|ish|ic|ul|us|ness|less|ful|li|ed|en|on|um|et|el|al|an|in|ER|it|ant|ent|unt|est|Ez|Es|iz|is|ilE|lE)$/;
function rime(word){
  let w = String(word||"").toLowerCase().replace(/[^a-z]/g,"");
  if(!w) return null;
  let suf = "";
  if(!IRR[w]){
    if(/ies$/.test(w) && w.length>3){ const base=w.slice(0,-3); w = base+"y"; suf="z"; }
    else if(/(ses|xes|zes|ches|shes)$/.test(w)){ w=w.slice(0,-2); suf="iz"; }
    else if(/[^s]s$/.test(w) && !/(us|is|ss)$/.test(w) && w.length>2){ w=w.slice(0,-1); suf="z"; }
  }
  const p = pseudo(w) + (suf==="z" ? "s" : suf==="iz" ? "is" : "");
  // locate vowel groups
  const idx=[]; for(let i=0;i<p.length;i++){ if(isV(p[i]) && (i===0 || !isV(p[i-1]))) idx.push(i); }
  if(!idx.length) return {key:p, v:"", coda:p};
  let start = idx[idx.length-1];
  const lastSyl = p.slice(start);
  const finalStress = idx.length===2 && /^(be|re|un|for|a|de|con|com|dis|mis|out|up|with|in|ex|pre|pro)/.test(w);
  if(idx.length>1 && !finalStress && (WEAK.test(lastSyl.replace(/s$/,"")) || /(shun|zhun)s?$/.test(p))) start = idx[idx.length-2];
  const key = p.slice(start);
  let vEnd = start; while(vEnd<p.length && isV(p[vEnd])) vEnd++;
  const v = p.slice(start,vEnd);
  const coda = p.slice(p.length - (p.length-idx[idx.length-1]) ).replace(/^[aeiouAEIOUWVYRQ]+/,"");
  return {key, v, coda, p};
}
function rhymeKind(a,b){
  const wa=String(a).toLowerCase().replace(/[^a-z]/g,""), wb=String(b).toLowerCase().replace(/[^a-z]/g,"");
  if(!wa||!wb) return "none";
  if(wa===wb) return "echo";
  const ra=rime(wa), rb=rime(wb);
  if(!ra||!rb) return "none";
  if(ra.key===rb.key) return "perfect";
  if(ra.v && ra.v===rb.v) return "slant";
  if(ra.coda.length>=2 && ra.coda===rb.coda) return "slant";
  return "none";
}

// ---------- onset (alliteration) ----------
function onset(w){
  if(/^(hour|honor|honour|honest|heir)/.test(w)) return "V";
  if(/^y[aeiou]/.test(w)) return "y";
  if(/^[aeiouy]/.test(w)) return "V";
  if(/^(kn|gn)/.test(w)) return "n";
  if(/^wr/.test(w)) return "r";
  if(/^wh/.test(w)) return "w";
  if(/^ph/.test(w)) return "f";
  if(/^ch/.test(w)) return "ch";
  if(/^sh/.test(w)) return "sh";
  if(/^th/.test(w)) return "th";
  if(/^c[eiy]/.test(w)) return "s";
  if(/^ps/.test(w)) return "s";
  if(/^[ckq]/.test(w)) return "k";
  return w[0];
}
const ONSET_LABEL = {V:"any vowel",k:"K / hard C",ch:"CH",sh:"SH",th:"TH",y:"Y"};
function onsetLabel(o){ return ONSET_LABEL[o] || o.toUpperCase(); }

// ---------- lexicons ----------
const ELEM = {
  fire:"fire flame flames flaming burn burns burning burnt burned blaze blazing ash ashes ember embers spark sparks smoke smoking cinder cinders coal coals forge forged kindle scorch scorched sear seared inferno pyre torch torches molten furnace heat flare singe singed",
  frost:"frost frosty frozen freeze freezing ice icy snow snowy sleet hail cold colder chill chilled chilly winter glacier rime numb shiver shivering blizzard frigid icicle icicles",
  storm:"storm storms stormy thunder lightning gale gales wind winds windy tempest squall gust gusts rain raining cloud clouds hurricane typhoon cyclone bolt bolts downpour",
  stone:"stone stones rock rocks boulder granite iron mountain mountains earth dust grave graves clay bone bones cliff cliffs quarry flint marble ore mud gravel",
  tide:"sea seas tide tides wave waves salt brine drown drowned drowning ocean flood deep wreck shipwreck anchor harbor harbour river current reef foam surf undertow whale",
  night:"night nights midnight moon moonlight shadow shadows dark darkness black raven ravens crow crows ghost ghosts void star stars dusk owl owls nightmare gloom"
};
const SEASON = {
  spring:"spring blossom blossoms cherry plum plums petal petals bud buds mist misty haze thaw warbler swallow swallows sprout sprouts frog frogs willow lark april bloom blooms blooming seedling butterfly butterflies nightingale shoot shoots",
  summer:"summer cicada cicadas firefly fireflies heat noon lotus iris sweat cuckoo june july august midsummer sunburn swelter sweltering dragonflies",
  autumn:"autumn maple maples leaves harvest moon geese goose cricket crickets chrysanthemum deer persimmon scarecrow dragonfly dew september october november equinox acorn acorns",
  winter:"winter snow snowfall snowflake snowflakes frost frozen ice icy hearth sleet december january february freeze chill bare solstice blizzard icicle icicles cold"
};
const ELEM_SET = Object.fromEntries(Object.entries(ELEM).map(([k,v])=>[k,new Set(v.split(" "))]));
const SEASON_SET = Object.fromEntries(Object.entries(SEASON).map(([k,v])=>[k,new Set(v.split(" "))]));
function inSet(set,w){ return set.has(w) || set.has(w.replace(/s$/,"")) || set.has(w.replace(/es$/,"")) || set.has(w.replace(/(ing|ed)$/,"")) || set.has(w.replace(/(ing|ed)$/,"e")); }
function seasonOf(w){ for(const k in SEASON_SET) if(inSet(SEASON_SET[k],w)) return k; return null; }
function elemHits(ws, el){ return [...new Set(ws.filter(w=>inSet(ELEM_SET[el],w)))]; }

// ---------- scoring ----------
// ctx: {rule, line:{text,end,stave,season}, usedWords:Set, usedEnds:Set, momentum, names:[]}
function analyze(text, ctx){
  const ws = words(text);
  const res = {ws, ok: ws.length>=3, syl: ws.reduce((a,w)=>a+syl1(w),0), parts:[], mults:[], parry:{kind:"none",block:0,label:""}, dmg:0, newMom:0};
  const rule = ctx.rule, rl = ctx.line;
  if(!ws.length || !rl) return res;
  const end = ws[ws.length-1];
  const content = [...new Set(ws.filter(w=>!STOP.has(w)))];
  res.end = end;
  const parts = [{label:"Base", v:5}];

  // parry
  let p = {kind:"none", block:0};
  if(rule.parry==="open") p.label="Opening line";
  if(rule.parry==="rhyme" || rule.parry==="mono"){
    let k = rhymeKind(end, rl.end);
    if(rule.parry==="mono" && k!=="echo" && ctx.usedEnds.has(end)) k = "echo";
    p.kind = k;
    p.label = k==="perfect" ? `Perfect rhyme on “${rl.end}”` : k==="slant" ? `Slant rhyme on “${rl.end}”` : k==="echo" ? `“${end}” is already spent` : `No rhyme for “${rl.end}”`;
  } else if(rule.parry==="stave"){
    const hits = [...new Set(ws.filter(w=>!LIGHT.has(w) && onset(w)===rl.stave))];
    p.kind = hits.length>=2 ? "perfect" : hits.length===1 ? "slant" : "none";
    p.hits = hits;
    p.label = `${hits.length} on the ${onsetLabel(rl.stave)} stave`;
  } else if(rule.parry==="season"){
    const seen = new Set(); const kigo=[];
    ws.forEach(w=>{ const s=seasonOf(w); if(s){ seen.add(s); if(s===rl.season) kigo.push(w);} });
    p.kind = seen.has(rl.season) ? "perfect" : seen.size ? "clash" : "none";
    p.label = p.kind==="perfect" ? `Kept ${rl.season}: “${kigo[0]}”` : p.kind==="clash" ? `Wrong season (${[...seen][0]})` : `No ${rl.season} image`;
  }
  p.block = p.kind==="perfect" ? 1 : p.kind==="slant" ? 0.5 : 0;
  res.parry = p;
  if(p.kind==="perfect") parts.push({label:"Riposte", v:4});
  if(p.kind==="echo") parts.push({label:"Echo", v:-3});
  if(p.kind==="clash") parts.push({label:"Clash", v:-3});

  // alliteration
  const groups = {};
  content.forEach(w=>{ const o=onset(w); (groups[o]=groups[o]||[]).push(w); });
  let al=0, best=null;
  for(const o in groups){ const n=groups[o].length; if(n>=2){ al+=2*(n-1); if(!best||n>best.n) best={o,n}; } }
  if(al){ al = Math.min(al,8)*(rule.allit||1); parts.push({label:`Alliteration ×${best.n} (${onsetLabel(best.o)})`, v:al}); }

  // barb
  if(rule.barb && ws.some(w=>BARB.has(w) || (ctx.names||[]).includes(w))){
    parts.push({label: rule.barb>0 ? (rule.barb>1?"Barb, stings double":"Barb") : "Vulgar address", v: 3*rule.barb});
  }
  // elements
  if(rule.weak){ const h=elemHits(ws,rule.weak).slice(0,2); if(h.length) parts.push({label:`${cap(rule.weak)} image ×${h.length}`, v:4*h.length}); }
  if(rule.resist){ const h=elemHits(ws,rule.resist).slice(0,2); if(h.length) parts.push({label:`${cap(rule.resist)} fizzles ×${h.length}`, v:-3*h.length}); }

  // turnabout
  const rivalWords = new Set(words(rl.text).filter(w=>!STOP.has(w) && w!==rl.end && w.length>2).map(stem));
  const stolen = content.filter(w=>rivalWords.has(stem(w)));
  if(stolen.length) parts.push({label:`Turnabout, “${stolen[0]}”`, v:4*(rule.turn||1)});
  // rebuttal
  if(rule.rebuttal){ const c = ws.find(w=>CONNECT.has(w)); if(c) parts.push({label:`Rebuttal, “${c}”`, v:4}); }
  // stale
  const stale = content.filter(w=>ctx.usedWords.has(stem(w)) && !rivalWords.has(stem(w)));
  if(stale.length) parts.push({label:`Stale ×${stale.length}`, v:-2*Math.min(stale.length,4)});

  // multipliers
  let meterM=1, meterLabel="Free meter";
  if(rule.target){
    const d=Math.abs(res.syl-rule.target);
    const tbl = rule.strict ? [1.5,1.1,0.9,0.6] : [1.3,1.15,1.0,0.75];
    meterM = tbl[Math.min(d,3)];
    meterLabel = d===0 ? "True meter" : d===1 ? "Near meter" : d===2 ? "Loose meter" : "Off meter";
  }
  res.mults.push({label:meterLabel, v:meterM});
  /* in the hall a line that ignores the rule barely lands. the daily and the duels are scored the way they always were */
  if(ctx.hall && (p.kind==="none"||p.kind==="echo") && rule.parry!=="open") res.mults.push({label: p.kind==="echo"?"Heard it already":"It glances off", v:p.kind==="echo"?.55:.35});
  const mom = p.kind==="perfect" ? Math.min(3,(ctx.momentum||0)+1) : p.kind==="slant" ? (ctx.momentum||0) : 0;
  res.newMom = mom;
  if(mom>0) res.mults.push({label:`Momentum ${mom}`, v:+(1+0.1*mom).toFixed(2)});
  res.parts = parts;
  res.sum = parts.reduce((a,b)=>a+b.v,0);
  res.mult = res.mults.reduce((a,b)=>a*b.v,1);
  res.dmg = Math.max(1, Math.round(res.sum*res.mult));
  return res;
}
function withWit(res, wit){
  const r = {...res, parts:[...res.parts, {label:`Wit ${wit}/5`, v:wit*3}]};
  r.sum = r.parts.reduce((a,b)=>a+b.v,0);
  r.dmg = Math.max(1, Math.round(r.sum*r.mult));
  return r;
}
function stem(w){ return (w.length>3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) ? w.slice(0,-1) : w; }
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

// ================= THE DAILY LINE =================
// One line a day, the same for everyone, changing at midnight UTC. Ten syllables, and an end word that rhymes.
const DAILY = `Your wit arrives as late as last year's snow.
I've heard more music from a rusty gate.
You sing as though the tune had done you wrong.
Your finest verse would make a statue yawn.
The moths have eaten better words than yours.
You rhyme the way a donkey climbs a stair.
Your pen is dry and so is all it said.
A goose could write it, and a goose would blush.
You brought a spoon to stir a thunderstorm.
Your boasts are big, your boots are full of rain.
I've buried better poems in the yard.
You bark all night and never catch a thief.
Your cleverest remark was made by me.
The candle quit when you began to read.
You sail a bathtub and you call it sea.
Your thoughts are few and none of them can dance.
I'd call you dull, but dull has got an edge.
You talk in circles till the circles tire.
Your song would send the sirens back to school.
The mirror asked for someone else today.
You wear your learning like a borrowed coat.
A snail has passed you twice and waved goodbye.
Your jokes are bread that no one thought to bake.
You lost a staring contest with a wall.
The echo heard your verse and stayed at home.
You guard an empty purse with all your might.
Your grand designs arrive without a cart.
You fell asleep inside your own first line.
The crows have met and voted for a hush.
Your voice could strip the varnish from a chair.
You climbed a hill and called yourself a king.
I asked for flame and you have brought me smoke.
Your rhymes hold hands because they fear the dark.
You drew your sword and out there came a fish.
The scholars weep whenever you take note.
You plant a stone and wait for it to bloom.
Your courage leaves a little after noon.
The rain applauds since no one else will clap.
You lead the band by falling down the stairs.
Your shadow walks ahead to save its name.
You bought your wisdom at a closing sale.
The bell was cracked and still outsang your best.
You swing at bees and only hit the hive.
Your letters lean as if they need a drink.
I've seen a turnip hold a deeper thought.
You chase the moon and trip upon the ground.
Your tale is long, and so is my regret.
The kettle has more passion and more steam.
You fold like paper left out in the damp.
Your compass points wherever there is cake.
You knock on doors that opened long ago.
The judge has slept, the jury took a boat.
You juggle words and every one has dropped.
Your crown is tin and slightly out of shape.
You came to roar and managed half a squeak.
The river laughed and ran the other way.
Your proudest moment was a minute long.
You read the room and read it upside down.
A broken clock is right more times than you.
Your last good line is still upon its way.`.split("\n");
const FEARS=[["frost","fire"],["fire","frost"],["storm","stone"],["tide","fire"],["night","stone"],["stone","tide"]];
const dayNumber = d => Math.floor(Date.UTC(+d.slice(0,4), +d.slice(4,6)-1, +d.slice(6,8))/864e5);
const dayOf = ms => new Date(ms).toISOString().slice(0,10).replace(/-/g,"");
function lineFrom(t, extra){ const ws=words(t); return Object.assign({text:t, end:ws[ws.length-1]||"", stave:null, season:null}, extra||{}); }
function daily(day){
  const n = dayNumber(day), i = ((n*7)%DAILY.length+DAILY.length)%DAILY.length, f = FEARS[((n%6)+6)%6];
  return { day, line: lineFrom(DAILY[i]), rule:{parry:"rhyme", target:10, weak:f[0], resist:f[1], barb:1} };
}
const fresh = () => ({usedWords:new Set(), usedEnds:new Set(), momentum:0, names:[]});
function scoreDaily(day, text){ const d=daily(day); return analyze(text, Object.assign(fresh(), {rule:d.rule, line:d.line})); }

// ================= DUELS BETWEEN PEOPLE =================
const FORMS = {
  rhyme:{name:"Rhyme", how:"Rhyme their last word. Ten syllables.", rule:{parry:"rhyme", target:10, barb:1, turn:1}},
  stave:{name:"Stave", how:"Start two words with their loudest sound. Any length.", rule:{parry:"stave", target:null, barb:1, allit:1.5, turn:1}}
};
const DUEL = {nerve:50, lines:5, parry:.75, near:.4, days:3};
// the sound a line leans on hardest, first come first served on a tie
function staveOf(text){
  const n={}, order=[]; words(text).filter(w=>!STOP.has(w)).forEach(w=>{ const o=onset(w); if(!n[o]){ n[o]=0; order.push(o); } n[o]++; });
  return order.sort((a,b)=>n[b]-n[a])[0] || onset(words(text)[0]||"a");
}
/* Plays a whole duel from its lines. Every line parries the one before it and strikes with its own weight.
   The very last line can't be answered, so it lands as if it had been parried. */
function replay(form, texts){
  const rule=FORMS[form].rule, nerve=[DUEL.nerve,DUEL.nerve], mom=[0,0], used=[new Set(),new Set()], ends=new Set(), out=[];
  let prev=null, pending=0, over=false, winner=null;
  for(let i=0;i<texts.length && !over;i++){
    const side=i%2, text=texts[i];
    const a=analyze(text, {rule: prev?rule:Object.assign({},rule,{parry:"open"}), line: prev||lineFrom(""), usedWords:used[side], usedEnds:ends, momentum:mom[side], names:[]});
    const k=a.parry.kind, stop = k==="perfect"?DUEL.parry : k==="slant"?DUEL.near : 0;
    const took = prev ? Math.round(pending*(1-stop)) : 0;
    nerve[side]=Math.max(0,nerve[side]-took); mom[side]=a.newMom; pending=a.dmg;
    words(text).filter(w=>!STOP.has(w)).forEach(w=>used[side].add(stem(w)));
    prev=lineFrom(text, {stave:staveOf(text)}); ends.add(prev.end);
    const row={text, side, dmg:a.dmg, took, parry:k, label:a.parry.label, parts:a.parts, mults:a.mults, syl:a.syl, ok:a.ok}; out.push(row);
    if(nerve[side]<=0){ over=true; winner=1-side; }
    else if(i===DUEL.lines*2-1){ const last=Math.round(pending*(1-DUEL.parry)); nerve[1-side]=Math.max(0,nerve[1-side]-last); row.last=last; over=true; winner = nerve[0]===nerve[1] ? -1 : nerve[0]>nerve[1] ? 0 : 1; }
  }
  return {rows:out, nerve, momentum:mom, over, winner, turn:texts.length%2, prev, pending,
    ctx(){ const s=texts.length%2; return {rule: prev?rule:Object.assign({},rule,{parry:"open"}), line: prev||lineFrom(""), usedWords:used[s], usedEnds:ends, momentum:mom[s], names:[]}; }};
}

// ================= HOUSE RULES =================
// Insult the verse, not the person. This catches the obvious; reports from readers catch the rest.
const BANNED = /^(fuck\w*|\w*fucker\w*|shit\w*|bullshit|cunt\w*|bitch\w*|nigg\w*|fagg?(s|ot\w*)?|dyke\w*|trann(y|ies)|kike\w*|spic|spics|chink|chinks|gook\w*|wetback\w*|paki|pakis|retard\w*|rape|raped|raper|raping|rapes|rapist\w*|molest\w*|pedo\w*|nazi\w*|hitler|holocaust|porn\w*|penis\w*|vagina\w*|dick|dicks|cock|cocks|pussy|pussies|slut\w*|whore\w*|tits|boobs?|cum|jizz|blowjob\w*|dildo\w*|suicid\w*|kys|lynch\w*|terrorist\w*)$/;
function checkVerse(raw){
  const text=String(raw==null?"":raw).normalize("NFKC").replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,", ").replace(/\s+/g," ").trim();
  const ws=words(text);
  if(ws.length<3) return {error:"A line needs at least three words."};
  if(text.length>120) return {error:"Keep it to one line, 120 characters at most."};
  if(!/^[A-Za-z\u00c0-\u017f '",.!?;:()&-]+$/.test(text) || /\w\.\w/.test(text)) return {error:"Letters and punctuation only. No numbers, links or symbols."};
  const plain=text.toLowerCase().normalize("NFD").replace(/[^a-z ]/g,"").split(" ").filter(Boolean);
  const spaced=(plain.join(" ").match(/\b(?:[a-z] ){3,}[a-z]?\b/g)||[]).map(x=>x.replace(/ /g,""));
  if([].concat(ws,plain).some(w=>BANNED.test(w)) || spaced.some(x=>/fuck|shit|cunt|bitch|nigg|fag|rape|kys/.test(x)) || /\b(kill|hang|hurt|cut) (yourself|urself)\b/.test(plain.join(" "))) return {error:"The house won't print that. Insult the verse, not the person."};
  const seen={}; for(const w of ws){ seen[w]=(seen[w]||0)+1; if(seen[w]>(STOP.has(w)?4:2)) return {error:'You leaned on "'+w+'" too many times. Find another word.'}; }
  return {text};
}

globalThis.Verse = {words, syllables, syl1, analyze, rhymeKind, onset, onsetLabel, seasonOf, elemHits, stem, cap, STOP, LIGHT, ELEM, SEASON, DAILY, daily, dayOf, dayNumber, scoreDaily, FORMS, DUEL, staveOf, replay, checkVerse, lineFrom, BANNED};

})();
