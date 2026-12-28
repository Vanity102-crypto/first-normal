// Names and lines that strangers will read. Plain Latin letters, numbers and simple marks only, so the filter can read everything a player can.
// Add a word to ANY to stop it wherever it hides, or to WHOLE to stop it only as a word of its own (so "grape" and "class" stay fine).
const ANY=['fuck','shit','cunt','bitch','nigg','faggot','hitler','porn','penis','vagin','slut','whore','dildo','blowjob','handjob','jizz','retard','tranny','molest','cumshot','asshole','dickhead','kkk','hentai','masturb','orgasm','nazi','titties','bastard','suicid','wetback'];
const WHOLE=['ass','arse','asses','rape','raped','rapes','raping','rapist','cock','cocks','dick','dicks','cum','tit','tits','sex','sexy','anal','anus','coon','coons','spic','spics','chink','chinks','fag','fags','dyke','dykes','homo','kys','sieg','heil','piss','twat','prick','boob','boobs','nude','nudes','milf','incest','semen','clit','paki','kike','kikes','gook','gooks','beaner','fuk','fuks','fuking','wank','wanker','pedo','pedos','paedo','pedophile'];
const SWAP={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','!':'i','$':'s','@':'a'},SMALL=new Set('a i is it in on of to me my no so up we be by do go he or at as an am ah oh us if ox'.split(' '));
const plain=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const bad=w=>{const one=w.replace(/(.)\1+/g,'$1'),two=w.replace(/(.)\1{2,}/g,'$1$1');return WHOLE.includes(w)||WHOLE.includes(one)&&w!==one&&!/^[a-z]*(ss|tt|nn)$/.test(w)||ANY.some(x=>w.includes(x)||two.includes(x)||/(.)\1/.test(w)&&one.includes(x))};
export function rude(text){
  const low=plain(text);
  for(const t of[low,low.replace(/[01345789!$@]/g,c=>SWAP[c])]){
    const words=t.split(/\s+/).map(w=>w.replace(/[^a-z]/g,'')).filter(Boolean),bits=t.split(/[^a-z]+/).filter(Boolean); // f.u.c.k is one word, and so are the two sides of a dash
    if(words.some(bad)||bits.some(bad))return true;
    // letters spaced out are read together: f u c k, fu ck. Small everyday words end the run
    let run='';for(const w of[...words,'---']){if(w.length<3&&!SMALL.has(w)||w.length===1)run+=w;else{if(run.length>2&&bad(run))return true;run=''}}
  }
  return false;
}
// a way to reach or find somebody has no place in a level's name: links, mail, numbers to call, handles
export const contact=t=>/https?:|www\.|\b[\w-]+\s?(\.|dot)\s?(com|net|org|gg|io|co|me|tv|xyz|app|link|ly|dev|info|ru|uk|us)\b/i.test(t)||/@/.test(t)||/(\d[\s().-]*){7,}/.test(t)||/\b(discord|snapchat|insta(gram)?|whats\s?app|telegram|tik\s?tok|onlyfans)\b/i.test(t);
const OK=/^[\p{Script=Latin}\p{Nd} .,'’!?&:()+-]*$/u;
export const tidy=v=>String(v??'').normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g,' ').replace(/\s+/g,' ').trim();
// what is wrong with a line of text, in words the player reads, or nothing
export function wrong(text,what){
  if(!OK.test(text))return`${what} can use letters, numbers and simple marks.`;
  if(contact(text))return`${what} can't have links, handles or numbers to call.`;
  if(rude(text))return`Pick different words for ${what.toLowerCase()}.`;return'';
}
