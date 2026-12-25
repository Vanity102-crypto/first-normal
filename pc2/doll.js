/* Lihua, cut from one sheet of red paper. Every part is a silhouette minus holes, so what is behind her shows through. */
const Doll=(()=>{const {sin,cos,PI}=Math,f=n=>(+n).toFixed(1);
const circ=(x,y,r,ry=r)=>`M${f(x-r)} ${f(y)}a${r} ${ry} 0 1 0 ${2*r} 0a${r} ${ry} 0 1 0 ${-2*r} 0Z`;
/* a pointed leaf from (x,y) going angle a, length l, half width w, bend b */
const leaf=(x,y,a,l,w,b=0)=>{const c=cos(a),s=sin(a),p=(u,v)=>`${f(x+u*c-v*s)} ${f(y+u*s+v*c)}`;return `M${p(0,0)}Q${p(l*.5,-w+b)} ${p(l,b*.4)}Q${p(l*.5,w+b)} ${p(0,0)}Z`};
/* moon: crescent nick */
const moon=(x,y,a,l,w)=>{const c=cos(a),s=sin(a),p=(u,v)=>`${f(x+u*c-v*s)} ${f(y+u*s+v*c)}`;return `M${p(-l/2,0)}Q${p(0,-w*1.5)} ${p(l/2,0)}Q${p(0,-w*.35)} ${p(-l/2,0)}Z`};
const flower=(x,y,r,n=5,k=.34,a0=-PI/2)=>Array.from({length:n},(_,i)=>{const a=a0+i*2*PI/n;return leaf(x+cos(a)*r*.3,y+sin(a)*r*.3,a,r*.7,r*k)}).join('')+circ(x,y,r*.13);
/* saw: teeth along a line, the thing every paper cutter practices first */
const saw=(x1,y1,x2,y2,n,h,w=.62)=>{let d='';const dx=(x2-x1)/n,dy=(y2-y1)/n,L=Math.hypot(dx,dy),nx=-dy/L*h,ny=dx/L*h;for(let i=0;i<n;i++){const x=x1+dx*(i+.5),y=y1+dy*(i+.5);d+=`M${f(x-dx*w/2)} ${f(y-dy*w/2)}L${f(x+nx)} ${f(y+ny)}L${f(x+dx*w/2)} ${f(y+dy*w/2)}Z`}return d};
const mir=g=>g(1)+g(-1);
/* union silhouettes are separate <path>s, holes are punched with a mask */
const part=(solid,holes,keep='')=>({solid,holes,keep});
const P={};
/* HEAD, neck joint at 0,0 */
P.head=part(
 circ(-66,-132,31)+circ(66,-132,31)+circ(-66,-172,9)+circ(66,-172,9)+`M-84 -78C-90 -160 -44 -178 0 -178S90 -160 84 -78C80 -30 44 -4 0 -4S-80 -30 -84 -78Z`+`M-13 -12H13V10H-13Z`+mir(s=>`M${s*92} -118L${s*104} -58L${s*98} -50L${s*92} -58L${s*84} -110Z`),
 `M-70 -76C-72 -98 -66 -112 -60 -118L-48 -104L-40 -120L-28 -104L-18 -121L-8 -105L0 -122L8 -105L18 -121L28 -104L40 -120L48 -104L60 -118C66 -112 72 -98 70 -76C66 -38 38 -16 0 -16S-66 -38 -70 -76Z`+
 flower(-66,-132,24,6)+flower(66,-132,24,6)+mir(s=>moon(s*24,-150,s*.32,34,9)+moon(s*52,-140,s*.7,24,8)+circ(s*95,-68,2.6))+flower(0,-148,15,5)+mir(s=>saw(s*74,-96,s*78,-60,4,s*-6)),
 /* what stays in the window of the face: brows, eyes, cheeks, mouth, all held by strips */
 mir(s=>`M${s*70} -90Q${s*42} -103 ${s*16} -88Q${s*42} -96 ${s*70} -82Z`+`M${s*72} -70Q${s*52} -84 ${s*32} -78Q${s*18} -74 ${s*13} -62Q${s*32} -52 ${s*50} -62Q${s*60} -66 ${s*72} -64Z`+circ(s*49,-40,13)+`M${s*56} -34L${s*70} -28L${s*60} -20L${s*50} -30Z`)+
 `M-3 -108L3 -108L2.500 -52L7 -46Q0 -41 -7 -46L-2.500 -52Z`+`M-20 -36Q-9 -28 0 -31Q9 -28 20 -36Q13 -20 3 -19L4 -10H-4L-3 -19Q-13 -20 -20 -36Z`);
P.head.holes2=mir(s=>`M${s*26} -66Q${s*34} -76 ${s*46} -68Q${s*36} -58 ${s*26} -66Z`+flower(s*49,-40,11,5,.3))+moon(0,-27,PI,18,2.6);
P.head.keep2=mir(s=>circ(s*36,-67,4.6));
/* BODY, neck at 0,0, long coat */
P.body=part(
 `M-24 -8H24L44 10L58 60L104 246Q90 262 78 248Q65 264 52 250Q39 266 26 251Q13 266 0 252Q-13 266 -26 251Q-39 266 -52 250Q-65 264 -78 248Q-90 262 -104 246L-58 60L-44 10Z`,
 `M-14 -2Q0 12 14 -2L10 -6Q0 4 -10 -6Z`+moon(0,24,0,40,7)+mir(s=>moon(s*20,40,s*1.0,28,7)+moon(s*34,34,s*1.15,24,6)+saw(s*50,66,s*58,98,4,s*-9))+
 flower(0,62,20,8,.26)+
 /* belt */`M-52 88H-8V93H-52ZM8 88H52V93H8Z`+saw(-54,99,54,99,13,8)+
 /* peony */flower(0,172,46,8,.3)+Array.from({length:8},(_,i)=>{const a=i*PI/4+PI/8;return moon(cos(a)*52,172+sin(a)*52,a+PI/2,28,8)}).join('')+
 mir(s=>leaf(s*28,122,s>0?.5:PI-.5,40,8,s*4)+leaf(s*62,150,s>0?1.05:PI-1.05,46,8)+leaf(s*70,206,s>0?1.2:PI-1.2,24,6)+moon(s*50,214,s*-.3,30,8)+circ(s*62,140,3.4)+saw(s*66,112,s*92,214,9,s*-10))+
 saw(-92,238,92,238,22,-9)+mir(s=>`M${s*8} 224H${s*88}V227.500H${s*8}Z`));
/* arms: shoulder at 0,0 hanging down */
P.up=part(`M-15 -10Q0 -20 15 -10L22 66Q0 76 -22 66Z`,saw(-15,10,-19,52,6,-8)+saw(15,10,19,52,6,8)+leaf(0,8,PI/2,44,6));
P.lo=part(`M-15 -8Q0 -16 15 -8L34 72Q24 82 17 72Q8 84 0 73Q-8 84 -17 72Q-24 82 -34 72Z`+`M-6 70H6L8 88Q14 92 12 104Q8 112 0 112Q-8 112 -12 104Q-14 92 -8 88Z`,flower(0,38,17,6,.3)+moon(0,10,0,22,6)+saw(-26,64,26,64,9,-8)+moon(-3,100,.3,9,2));
P.leg=part(`M-13 -6H13L11 58L20 66Q22 78 6 78H-12L-11 58Z`,saw(-7,8,-6,48,6,-7,.55)+circ(3,68,2.4)+moon(3,28,PI/2,26,5));
P.boss=part(`M-26 -6H26L70 14Q92 24 96 60L112 210H-112L-96 60Q-92 24 -70 14Z`+`M-46 -86C-48 -150 48 -150 46 -86C46 -40 26 -8 0 -8S-46 -40 -46 -86Z`,
 `M-30 -84C-32 -100 -20 -112 0 -112S32 -100 30 -84C30 -52 16 -26 0 -26S-30 -52 -30 -84Z`+mir(s=>`M${s*4} 14L${s*30} 6L${s*44} 40L${s*32} 46L${s*40} 58L${s*8} 128Z`+moon(s*72,70,s*1.35,60,10)+saw(s*86,90,s*100,200,9,s*-10)+circ(s*24,150,3)+moon(s*20,-126,s*.4,26,7))+circ(0,150,3)+circ(0,176,3)+saw(-90,202,90,202,20,-8),
 `M-7 -112H7L5 -26H-5Z`+flower(0,-70,20,8,.34)+circ(0,-70,8));P.boss.holes2=circ(0,-70,3);P.boss.keep=`M-34 -73H34V-67H-34Z`+`M-6 14H6L10 24L6 36L14 104L0 124L-14 104L-6 36L-10 24Z`+P.boss.keep;
let n=0;
/* svg for one part. red: colour or paint, back: colour of a second sheet behind the holes */
const svg=(k,red='#c4271b',back='')=>{const p=P[k],i='m'+(n++),W=(d,c)=>d.split(/(?=M)/).map(x=>`<path d="${x}" fill="${c}"/>`).join('');return `${back?W(p.solid,back):''}<mask id="${i}" maskUnits="userSpaceOnUse" x="-200" y="-260" width="400" height="560">${W(p.solid,"#fff")}${W(p.holes,"#000")}${p.keep?W(p.keep,"#fff"):''}${p.holes2?W(p.holes2,"#000"):''}${p.keep2?W(p.keep2,"#fff"):''}</mask><rect x="-200" y="-260" width="400" height="560" fill="${red}" mask="url(#${i})"/>`};
const BOX={head:[-112,-190,224,206],body:[-112,-14,224,284],up:[-28,-24,56,104],lo:[-40,-20,80,138],leg:[-22,-12,48,96],boss:[-116,-146,232,362]};
/* whole figure. angles in degrees: head, body, la lb (her left arm, forearm), ra rb, ll rl legs */
const figure=(o={},red,back)=>{const{h=0,b=0,la=18,lb=10,ra=-18,rb=-10,ll=3,rl=-3}=o,g=(x,y,a,s,k=3)=>`<g transform="translate(${x} ${y}) rotate(${a})"><g class="lj" style="--k:${k};--p:${((x*7+y*13)%17)/-5}s">${s}</g></g>`,q=k=>svg(k,red,back);return `<g transform="rotate(${b})"><g class="lj" style="--k:1.6;--p:0s">${g(-28,236,ll,q('leg'))}<g transform="translate(28 236) rotate(${rl}) scale(-1 1)">${q('leg')}</g>${g(-44,20,la,q('up')+g(0,62,lb,q('lo')))}${g(44,20,ra,q('up')+g(0,62,rb,q('lo')))}${q('body')}${g(0,-2,h,q('head'))}</g></g>`};
return{P,svg,figure,BOX,flower,moon,leaf,saw,circ}})();
if(typeof module!=='undefined')module.exports=Doll;
