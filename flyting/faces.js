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
  const lips=m==='shut'?'C157 139 166 142 165 148Q160 151 164 157C163 164 156 165 153 168':m==='hurt'?'C158 139 164 143 161 149L150 152L160 158C162 164 156 167 153 169':'C158 137 169 138 167 145L136 150L158 178C160 184 155 185 152 186';
  const jaw=m==='shout'?'C158 194 154 207 140 209C128 211 122 206 114 202':'C160 176 157 190 144 194C130 198 122 198 112 194';
  const head=`M64 238C70 214 64 200 54 184C28 146 32 78 70 54C102 34 142 42 150 74Q158 84 151 97${NOSE[nose]}${lips}${jaw}C114 214 118 226 122 238Z`;
  // hair and hats that sit behind the head
  const back={2:s('M58 60C20 70 14 150 30 206Q44 216 58 200C48 160 52 110 74 84Z',INK),3:s('M96 40C40 24 8 70 16 120L4 136L18 146L6 168L22 176L12 200L34 202L36 220L60 208C60 170 60 120 86 84Z',C2===INK?C:'#b5642a')+cuts('M30 80q-10 40-4 70M46 74q-14 50-4 110M62 74q-14 50-6 96'),7:s('M100 46C40 30 14 80 28 128C10 140 16 172 40 170C44 176 54 176 60 170C56 140 60 110 84 86Z','#2a1a14'),8:s('M104 22C36 10 4 70 16 140C20 180 30 214 26 238L82 238C62 196 60 130 88 90Z',C)+cuts('M36 90q-10 50 0 110M54 74q-16 60-4 130')}[hat]||'';
  const top={
    0:cuts('M52 78q-8-10-16-8M48 92q-10-6-18 0M46 108q-10-2-16 6')+s('M92 42q-8-20 10-26q-4 12 6 14q6-10 14-8q-10 10-6 22z','#8a4a22'),
    1:s('M28 78C18 48 60 18 104 24C150 28 172 52 162 66Q100 52 40 88Z',C)+s('M36 90Q100 54 160 72L158 82Q100 68 42 102Z',INK)+s('M60 40C40 10 30 4 14 6C24 20 28 44 50 54Z','#f2e6cd',3)+cuts('M52 48Q38 24 20 10M104 34q18 2 32 14M84 34q-16 4-26 12'),
    2:s('M44 104C40 60 84 40 118 44C144 48 154 66 152 80C120 66 92 74 78 96C70 108 66 124 60 136Q46 124 44 104Z','#1b120d')+s('M78 48C66 28 80 8 100 10C122 12 128 34 112 46Z','#1b120d')+s('M58 24L136 14','none',5)+`<circle cx="138" cy="14" r="6" fill="${C2}" stroke="${INK}" stroke-width="3"/>`+`<path d="M70 66q20-14 44-12M66 78q18-14 40-16" stroke="${K}" stroke-width="2.5" fill="none"/>`,
    3:s('M44 116C36 66 78 34 118 40C140 44 152 56 154 72C124 66 100 72 86 92C76 108 74 124 64 138Z','#b5642a')+s('M42 86Q96 50 156 74L155 85Q98 62 46 98Z','#8c8a80')+cuts('M58 100q6-20 20-30M70 104q6-16 18-26M120 52q10 2 20 10'),
    4:s('M42 100C40 58 84 38 116 42C140 44 152 58 154 76Q100 58 42 100Z',C)+s('M52 78C20 60 10 20 34 6C44 30 66 40 84 46Z',C2)+s('M104 42C106 14 132 -2 156 10C140 22 142 40 140 52Z',C2)+`<circle cx="33" cy="8" r="8" fill="#d9a441" stroke="${INK}" stroke-width="3"/><circle cx="156" cy="12" r="8" fill="#d9a441" stroke="${INK}" stroke-width="3"/>`+cuts('M60 74L72 60M84 62L94 50M112 56L118 46'),
    5:cuts('M52 84q-10-6-18 0M48 100q-10-2-16 6')+Array.from({length:9},(_,i)=>{const a=-2.9+i*.27,x=100+58*Math.cos(a),y=94+50*Math.sin(a),r=a*57.3+66;return`<path d="M0 0C6-10 20-12 28-4C20 6 8 8 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})" fill="#4d6b2f" stroke="${INK}" stroke-width="3"/>`}).join(''),
    6:s('M14 92Q90 44 178 70L172 82Q92 62 24 106Z',C)+s('M44 80C52 40 40 14 60 -2C80 12 124 30 142 62Q92 54 44 80Z',C)+s('M46 70Q92 46 138 54L142 64Q92 54 44 82Z','#d9a441',3)+cuts('M64 20q12 10 14 26M58 40q8 6 10 16'),
    7:s('M46 116C40 68 80 40 118 44C142 48 152 60 152 74C126 66 104 74 90 92C78 106 74 118 64 132Z','#2a1a14')+[[58,66,C],[84,44,'#f2e6cd'],[114,36,C2]].map(([x,y,f])=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-10}" rx="7" ry="10" transform="rotate(${a} ${x} ${y})" fill="${f}" stroke="${INK}" stroke-width="2.5"/>`).join('')+`<circle cx="${x}" cy="${y}" r="5" fill="#d9a441" stroke="${INK}" stroke-width="2.5"/>`).join(''),
    8:s('M46 150C30 80 66 26 116 30C146 32 160 52 158 76C126 60 100 72 88 96C78 118 82 160 96 204L76 220C60 200 50 174 46 150Z',C)+cuts('M66 160q-14-50 4-90M84 60q14-14 36-16')
  }[hat];
  const bd={0:'',1:Array.from({length:16},(_,i)=>`<path d="M${112+(i*17)%42} ${(m==='shout'?186:170)+(i*7)%18}l3 4" stroke="${INK}" stroke-width="2.6"/>`).join(''),
    2:s(m==='shout'?'M158 180C166 200 156 226 140 236C138 220 132 208 130 200Q146 196 158 180Z':'M154 170C164 190 156 220 142 230C140 214 132 202 130 192Q146 188 154 170Z','#4a2c18'),
    3:s((m==='shout'?'M160 174C176 206 166 250 128 262':'M156 166C172 200 164 246 128 258')+'C92 252 72 216 74 136C84 134 92 142 96 156C108 176 134 184 '+(m==='shout'?'160 174Z':'156 166Z'),hat===3?'#b5642a':'#6b3b1c')+cuts('M90 170q4 44 30 74M108 184q4 30 20 54M126 188q4 24 10 40M144 188q4 18 2 34'),
    4:s('M160 136C150 134 134 140 122 156C134 156 150 150 164 143Z','#4a2c18')}[beard];
  const ey={0:s('M122 100Q134 88 146 98Q136 110 122 100Z','#fbf3e0',3)+`<circle cx="139" cy="99" r="4.5" fill="${INK}"/>`,1:s('M120 102L147 98Q136 108 120 102Z','#fbf3e0',3)+`<circle cx="138" cy="101" r="3.4" fill="${INK}"/>`,2:cuts('M122 98Q134 108 147 98M126 104l-3 5M134 106l0 6M142 104l3 5'),3:s('M118 90L150 86L150 106Q134 116 122 106Z',INK)+cuts('M50 84L120 92M150 88L154 84',4)}[m==='hurt'&&eye!==3?2:eye];
  const brow=m==='shut'?'M116 88Q132 78 150 88':m==='hurt'?'M116 90Q130 74 148 78':'M116 80Q134 80 152 93';
  const co={0:s('M58 236C40 240 14 252 4 290L190 290C184 258 150 240 122 234Q92 252 58 236Z',C)+cuts('M92 250l6 40M40 258q-8 14-10 30M150 254q10 14 14 34'),
    1:s('M54 246C36 250 14 260 4 290L190 290C184 262 156 250 128 244Z',C)+s('M40 226Q52 214 62 226Q74 212 86 226Q98 214 110 226Q124 214 134 226Q148 222 148 236Q150 250 134 248Q122 260 110 249Q98 262 86 250Q74 262 62 250Q48 258 40 246Q30 236 40 226Z','#fbf3e0')+cuts('M62 228v20M86 228v20M110 228v20M133 228v18',2.6),
    2:s('M54 240C30 246 10 262 4 290L190 290C184 258 156 246 126 238Z',C)+s('M44 228L52 220L62 230L72 220L82 232L94 222L104 232L116 222L126 232L138 226L142 242L150 254L138 256L134 268L120 260L108 270L98 260L84 270L74 260L58 266L54 254L38 254L46 242Z','#7a5636')+cuts('M66 238l4 12M88 240l2 12M110 240l-2 12M128 240l-4 10',2.6),
    3:s('M56 240C34 246 12 260 4 290L190 290C184 258 156 246 126 238Z',C)+s('M50 222Q88 246 128 224L136 244Q92 268 46 242Z',C2)+s('M112 250L132 246L140 290L108 290Z',C2)+cuts('M62 236q26 12 60 0M118 262l14-3M118 276l16-3',2.6)}[collar];
  const mouth=m==='shout'?`<path d="M167 145L132 149L159 180Q164 164 167 145Z" fill="${INK}"/><path d="M142 159C150 155 158 160 161 168Q160 175 157 177Z" fill="#a8606a"/><path d="M150 148L164 146.500L163 152L151 153Z" fill="#fbf3e0"/>`:'';
  const lines=cuts('M80 150q8 22 24 34M72 158q8 24 26 36M66 172q8 18 20 28M112 124q10 10 22 10M110 132q8 8 18 9')+cuts('M74 206l14 24M86 208l12 22M98 210l10 18',2.6);
  return`<svg viewBox="-4 -14 216 304" class="face" aria-hidden="true"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${c.reduce((a,b)=>a*3+b,1)%97}"/><feDisplacementMap in="SourceGraphic" scale="4.5"/></filter></defs><g filter="url(#${id})" stroke-linejoin="round" stroke-linecap="round">${back}${co}${s(head,K,4.5)}${lines}${mouth}${s('M76 106C62 100 60 128 74 134C84 136 88 118 84 110Q82 104 76 106Z',K,3.5)}${cuts('M74 114q6 2 2 12',2.6)}${ey}${cuts(brow,6)}${cuts(NOSTRIL[nose],3)}${bd}${beard===3&&collar?'':''}${top}</g></svg>`;
}
const random=()=>PARTS.map(p=>Math.floor(Math.random()*p[1].length)).join('');
window.Faces={face,PARTS,random,RIVAL:{rab:'1210200',hotaru:'2300005',hrafn:'3131215',ligaya:'7001034',laureate:'5424043'}};
})();
