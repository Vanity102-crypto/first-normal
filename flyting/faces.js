/* Every poet is drawn from seven digits: hat, nose, beard, eye, collar, coat, skin.
   They face right; flip them with CSS to face left. mood: shout, shut or hurt. */
(function(){
const INK='#1b120d',SKIN=['#f0cfa6','#dba877','#bd8252','#94603a','#6b4229','#f3dcc4'],COAT=['#a3271f','#1f4a60','#6b5a2a','#47324f','#2c5145','#b9772b'];
const PARTS=[['Hat',['Bare','Bonnet','Topknot','Wild mane','Jester','Laurel','Pointed hat','Flowers','Hood']],['Nose',['Straight','Hooked','Bulb','Snub','Long']],['Beard',['None','Stubble','Goatee','Great beard','Moustache']],['Eye',['Wide','Narrow','Shut','Patch']],['Collar',['Plain','Ruff','Fur','Scarf']],['Coat',['Madder','Woad','Weld','Plum','Pine','Ochre']],['Skin',['1','2','3','4','5','6']]];
const s=(d,f='none',w=4,x='')=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" ${x}/>`;
const cuts=(a,w=3)=>`<path d="${a}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
const NOSE=['L177 122Q180 134 153 135','C168 88 190 108 183 139Q172 130 153 135','C160 106 164 106 171 106C194 106 194 138 171 136Q162 134 153 135','C158 114 168 112 181 101Q184 122 153 135','L207 128Q186 138 153 135'];
const NOSTRIL=['M166 129q4-5 8-1','M170 130q4-6 9 1','M170 129q5-6 10-1','M166 122q5-4 9-6','M178 129q5-4 10-2'];
let uid=0;
function face(code,mood){
  const c=String(code||'0000000').split('').map(n=>parseInt(n,36)||0),[hat,nose,beard,eye,collar,coat,skin]=PARTS.map((p,i)=>c[i]%p[1].length),K=SKIN[skin],C=COAT[coat],C2=COAT[(coat+3)%6],id='wc'+(++uid),m=mood||'shout';
  const lips=m==='shut'?'C160 138 167 143 164 149Q160 152 163 157C162 164 156 165 153 168':m==='hurt'?'C160 138 167 144 163 150Q159 153 162 158C161 164 156 167 153 169':'C158 137 169 138 167 145L136 150L158 178C160 184 155 185 152 186';
  const jaw=m==='shout'?'C158 196 152 207 140 209C130 211 124 208 118 204':'C160 178 157 190 144 195C132 199 124 198 116 194';
  const head=`M58 270C62 236 62 214 52 192C26 154 30 82 68 55C102 32 142 42 150 74Q158 84 151 97${NOSE[nose]}${lips}${jaw}C114 218 116 244 126 270Z`;
  // everybody who is not bald on purpose has some hair under the hat
  const HC=['#3a2417','#b5642a','#8c8a80','#1f1713'][(c[0]*3+c[1]+c[5])%4];
  const hair=hat===5?s('M152 74C126 36 70 32 46 74C28 112 32 160 52 196Q64 200 70 186C62 166 60 146 64 126C62 108 74 98 92 94C108 90 122 74 152 74Z',HC)+cuts('M46 104q-4 34 10 74M56 98q-6 34 4 72M70 64q26-18 54-8',2.6):[1,4,6].includes(hat)?s('M44 82C28 116 32 160 52 196Q64 200 70 186C62 166 60 146 64 126C62 108 70 96 84 94L90 74Z',HC)+cuts('M46 104q-4 34 10 74M56 98q-6 34 4 72',2.6):'';
  // hair and hats that sit behind the head
  const back={2:s('M58 60C20 70 14 150 30 206Q44 216 58 200C48 160 52 110 74 84Z',INK),3:s('M96 40C40 24 8 70 16 120L4 136L18 146L6 168L22 176L12 200L34 202L36 220L60 208C60 170 60 120 86 84Z',C2===INK?C:'#b5642a')+cuts('M30 80q-10 40-4 70M46 74q-14 50-4 110M62 74q-14 50-6 96'),7:s('M100 46C40 30 14 80 28 128C10 140 16 172 40 170C44 176 54 176 60 170C56 140 60 110 84 86Z','#2a1a14'),8:''}[hat]||'';
  const top={
    0:cuts('M52 78q-8-10-16-8M48 92q-10-6-18 0M46 108q-10-2-16 6')+s('M92 42q-8-20 10-26q-4 12 6 14q6-10 14-8q-10 10-6 22z','#8a4a22'),
    1:s('M28 78C18 48 60 18 104 24C150 28 172 52 162 66Q100 52 40 88Z',C)+s('M36 90Q100 54 160 72L158 82Q100 68 42 102Z',INK)+s('M60 40C40 10 30 4 14 6C24 20 28 44 50 54Z','#f2e6cd',3)+cuts('M52 48Q38 24 20 10M104 34q18 2 32 14M84 34q-16 4-26 12'),
    2:s('M44 104C40 60 84 40 118 44C144 48 154 66 152 80C120 66 92 74 78 96C70 108 66 124 60 136Q46 124 44 104Z','#1b120d')+s('M78 48C66 28 80 8 100 10C122 12 128 34 112 46Z','#1b120d')+s('M58 24L136 14','none',5)+`<circle cx="138" cy="14" r="6" fill="${C2}" stroke="${INK}" stroke-width="3"/>`+`<path d="M70 66q20-14 44-12M66 78q18-14 40-16" stroke="${K}" stroke-width="2.5" fill="none"/>`,
    3:s('M44 116C36 66 78 34 118 40C140 44 152 56 154 72C124 66 100 72 86 92C76 108 74 124 64 138Z','#b5642a')+s('M42 86Q96 50 156 74L155 85Q98 62 46 98Z','#8c8a80')+cuts('M58 100q6-20 20-30M70 104q6-16 18-26M120 52q10 2 20 10'),
    4:s('M42 100C40 58 84 38 116 42C140 44 152 58 154 76Q100 58 42 100Z',C)+s('M52 78C20 60 10 20 34 6C44 30 66 40 84 46Z',C2)+s('M104 42C106 14 132 -2 156 10C140 22 142 40 140 52Z',C2)+`<circle cx="33" cy="8" r="8" fill="#d9a441" stroke="${INK}" stroke-width="3"/><circle cx="156" cy="12" r="8" fill="#d9a441" stroke="${INK}" stroke-width="3"/>`+cuts('M60 74L72 60M84 62L94 50M112 56L118 46'),
    5:cuts('M52 84q-10-6-18 0M48 100q-10-2-16 6')+Array.from({length:9},(_,i)=>{const a=-2.9+i*.27,x=100+58*Math.cos(a),y=94+50*Math.sin(a),r=a*57.3+66;return`<path d="M0 0C6-10 20-12 28-4C20 6 8 8 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})" fill="#4d6b2f" stroke="${INK}" stroke-width="3"/>`}).join(''),
    6:s('M14 92Q90 44 178 70L172 82Q92 62 24 106Z',C)+s('M44 80C52 40 40 14 60 -2C80 12 124 30 142 62Q92 54 44 80Z',C)+s('M46 70Q92 46 138 54L142 64Q92 54 44 82Z','#d9a441',3)+cuts('M64 20q12 10 14 26M58 40q8 6 10 16'),
    7:s('M46 116C40 68 80 40 118 44C142 48 152 60 152 74C126 66 104 74 90 92C78 106 74 118 64 132Z','#2a1a14')+[[58,66,C],[84,44,'#f2e6cd'],[114,36,C2]].map(([x,y,f])=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-10}" rx="7" ry="10" transform="rotate(${a} ${x} ${y})" fill="${f}" stroke="${INK}" stroke-width="2.5"/>`).join('')+`<circle cx="${x}" cy="${y}" r="5" fill="#d9a441" stroke="${INK}" stroke-width="2.5"/>`).join(''),
    8:s('M160 76C152 34 110 6 68 20C18 38 2 98 12 158C17 196 12 236 0 272L106 272C108 246 100 218 90 200C70 168 66 112 84 86C100 64 132 62 160 76Z',C)+cuts('M30 104q-8 50 2 96q4 34-6 60M52 84q-12 54 4 108q12 34 8 66M78 48q18-16 44-14',3)
  }[hat];
  const bd={0:'',1:[[118,0],[127,2],[136,1],[145,-3],[123,8],[132,9],[141,6],[149,2],[128,15],[137,14],[145,9],[114,7],[119,14],[133,-5],[124,-4]].map(([x,y])=>`<path d="M${x} ${(m==='shout'?191:178)+y}l1.5 3.5" stroke="${INK}" stroke-width="2"/>`).join(''),
    2:s(m==='shout'?'M160 174C172 196 166 226 146 242C136 232 128 218 124 206Q144 200 150 182Z':'M158 160C171 182 165 212 146 228C136 218 127 206 122 195Q142 188 148 168Z','#4a2c18')+cuts(m==='shout'?'M154 192q4 18-8 36M146 202q2 12-6 20':'M153 178q4 18-7 36M145 190q2 10-6 18',2.6),
    3:s((m==='shout'?'M160 174C176 206 166 250 128 262':'M156 166C172 200 164 246 128 258')+'C92 252 72 216 74 136C84 134 92 142 96 156C108 176 134 184 '+(m==='shout'?'160 174Z':'156 166Z'),hat===3?'#b5642a':'#6b3b1c')+cuts('M90 170q4 44 30 74M108 184q4 30 20 54M126 188q4 24 10 40M144 188q4 18 2 34'),
    4:s('M160 136C150 134 134 140 122 156C134 156 150 150 164 143Z','#4a2c18')}[beard];
  const ey={0:s('M122 100Q134 88 146 98Q136 110 122 100Z','#fbf3e0',3)+`<circle cx="139" cy="99" r="4.5" fill="${INK}"/>`,1:s('M120 102L147 98Q136 108 120 102Z','#fbf3e0',3)+`<circle cx="138" cy="101" r="3.4" fill="${INK}"/>`,2:cuts('M122 98Q134 108 147 98M126 104l-3 5M134 106l0 6M142 104l3 5'),3:s('M118 90L150 86L150 106Q134 116 122 106Z',INK)+cuts('M50 84L120 92M150 88L154 84',4)}[m==='hurt'&&eye!==3?2:eye];
  const brow=m==='shut'?'M116 88Q132 78 150 88':m==='hurt'?'M116 90Q130 74 148 78':'M116 80Q134 80 152 93';
  // coats go over the neck, with the inside of the collar behind it
  const shade=['#6d1712','#122f3f','#463a17','#2c1d33','#1a342c','#7d4d17'][coat];
  const inside=hat===8?'':s('M46 240C62 226 116 226 134 240C130 262 110 270 90 270C68 268 52 258 46 240Z',shade);
  const body=s('M46 240C34 244 12 256 0 294L200 294C194 260 156 246 134 240C126 256 108 266 90 266C70 264 54 254 46 240Z',C);
  const co={0:body+cuts('M90 266L93 294M40 262q-8 14-10 32M152 260q10 14 14 34')+`<circle cx="101" cy="280" r="3.4" fill="#f2e6cd" stroke="${INK}" stroke-width="2.4"/>`,
    1:body+s('M40 232Q50 218 62 230Q74 216 86 230Q98 218 110 230Q122 216 134 230Q148 226 148 240Q150 254 134 252Q122 264 110 253Q98 266 86 254Q74 266 62 254Q48 262 40 250Q30 240 40 232Z','#fbf3e0')+cuts('M62 232v20M86 232v20M110 232v20M133 232v18',2.6),
    2:body+s('M40 236L50 228L62 238L72 228L82 240L94 230L104 240L116 230L126 240L140 232L146 248L154 260L140 262L136 274L120 266L108 276L98 266L84 276L74 266L58 272L54 260L36 260L44 250Z','#7a5636')+cuts('M66 246l4 12M88 248l2 12M110 248l-2 12M128 248l-4 10',2.6),
    3:body+s('M112 252L134 248L142 294L108 294Z',C2)+s('M44 226Q86 250 132 226L142 250Q92 276 40 248Z',C2)+cuts('M58 244q30 14 68 0M116 268l18-4M116 282l20-4',2.6)}[collar];
  const mouth=m==='shout'?`<path d="M167 145L132 149L159 180Q164 164 167 145Z" fill="${INK}"/><path d="M142 159C150 155 158 160 161 168Q160 175 157 177Z" fill="#a8606a"/><path d="M150 148L164 146.500L163 152L151 153Z" fill="#fbf3e0"/>`:'';
  // a shut mouth gets one line. shading only goes where a shadow would fall, under the jaw
  const line=m==='shout'?'':m==='shut'?cuts('M161 153Q150 151 140 155',3.4):cuts('M160 154Q148 152 138 162',3.4);
  const lines=line+(beard===3||hat===8?'':cuts(m==='shout'?'M112 208l-14 8M112 218l-18 10M114 228l-20 11M116 238l-18 10':'M110 200l-14 8M110 210l-18 10M112 220l-20 11M114 230l-18 10',2.6))+(m==='hurt'?'':cuts('M124 122Q134 131 146 128',2.6));
  return`<svg viewBox="-6 -14 216 314" class="face" aria-hidden="true"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${c.reduce((a,b)=>a*3+b,1)%97}"/><feDisplacementMap in="SourceGraphic" scale="4.5"/></filter></defs><g filter="url(#${id})" stroke-linejoin="round" stroke-linecap="round">${back}${inside}${s(head,K,4.5)}${lines}${mouth}${co}${hair}${hat===8?'':s('M76 106C62 100 60 128 74 134C84 136 88 118 84 110Q82 104 76 106Z',K,3.5)+cuts('M74 114q6 2 2 12',2.6)}${ey}${cuts(brow,6)}${cuts(NOSTRIL[nose],3)}${bd}${top}</g></svg>`;
}
const random=()=>PARTS.map(p=>Math.floor(Math.random()*p[1].length)).join('');
window.Faces={face,PARTS,random,RIVAL:{rab:'1210200',hotaru:'2300005',hrafn:'3131215',ligaya:'7001034',laureate:'5424043'}};
})();
