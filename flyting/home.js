'use strict';
{
const today=V.dayOf(Date.now()),D=V.daily(today),cast=Object.values(Faces.RIVAL),rival=cast[V.dayNumber(today)%4],res=$('#result');
const put=(id,code,m)=>$(id).replaceChildren(drawn(code,m));
put('#ha',rival);put('#hb',myFace(),'shut');
$('#them').append(ribbon(D.line.text,{who:"Today's insult",line:D.line,rule:D.rule}));
const ctx=()=>({rule:D.rule,line:D.line,usedWords:new Set(),usedEnds:new Set(),momentum:0,names:[]});
const comp=Composer($('#comp'),{ctx,label:'Strike',placeholder:'Answer it',hint:c=>`Rhyme with “${c.line.end}” in ten syllables`,onStrike:async t=>{
  const a=V.analyze(t,ctx()),k=a.parry.kind;put('#hb',myFace());put('#ha',rival,k==='perfect'?'hurt':k==='slant'?'shut':'shout');
  $('#comp').hidden=true;res.hidden=false;
  res.replaceChildren(ribbon(t,{who:'You',blue:true}),el('p','tally',el('b',null,'Hits for '+a.dmg),el('span',k==='perfect'?'ok':k==='slant'?'':'no',a.parry.label+'. '),sum(a)),
    el('div','row',el('a',{class:'btn main',href:'play/index.html'},'Fight a rival'),el('button',{class:'btn',on:{click(){res.hidden=true;$('#comp').hidden=false;put('#hb',myFace(),'shut');put('#ha',rival);comp.value=t;comp.focus()}}},'Try another')));
  return true}});
$('#them .rib+*')?.remove();
$('#lineup').append(...['4020310','1310022','7001234','3133115','6212003'].map((c,i)=>drawn(c,i===1?'shut':'shout',i>2)));
const T=[['rab','Scotland','Around 1500 William Dunbar and Walter Kennedy traded insults in verse, most likely in front of King James IV. A printed copy from 1508 still survives, one of the first things ever printed in Scotland.'],['hrafn','The Norse world','Old Norse verse binds a line by its opening sounds instead of rhyme. In the poem Lokasenna, Loki walks into a feast and insults the gods one after another.'],['hotaru','Japan','Court poets were split into two sides at uta-awase, poetry matches where a judge scored their verses pair by pair, often on the seasons.'],['ligaya','The Philippines','The balagtasan is a debate argued in verse for a crowd. The first was held in Manila on April 6, 1924, and it is named for the poet Francisco Balagtas.']];
$('#trad').append(...T.map(([id,h,t])=>el('div',null,el('div','pic',drawn(Faces.RIVAL[id])),el('h3',null,h),el('p',null,t))));
}
