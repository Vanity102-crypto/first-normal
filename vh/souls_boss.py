p='/fnw/vh/boss.js';b=open(p).read()
def B(a,c):
    global b
    assert a in b,a[:90];b=b.replace(a,c,1)
B("if(!a)return o;const p=","if(!a)return o;if(a.k==='W'){const q=sin(cl(a.p)*PI);o.x=a.dx*q;o.z=-.35*q;o.r=-.1*a.dx*q;return o}if(a.ph==='hang'){const q=pose({...a,ph:'tell',p:1});q.x+=sin(a.t*70)*.02;q.y+=sin(a.t*61)*.015;return q}const p=")
i=b.index("  while(F.hp>1){n++;const q=[['L','R']");j=b.index("  /* it only wants to stay */")
b=b[:i]+"""  if(H){F.say('It glints right before it swings. Hit it then and your cane turns it.',5)}
  while(F.hp>1){n++;const two=F.hp<8;if(two&&!F.p2){F.p2=1;yield*F.roar('It changed its mind about leaving.')}yield*F.walk(mix(.5,.95,F.rnd()));yield*F.combo(F.bag(two?[['L','R','H'],['R+','L'],['~L','R','R-'],['H','D'],['L','~R','L+'],['D','R']]:[['L','R'],['R','H'],['~R','L'],['L+'],['D'],['H','L']]),two?.74:.92);yield*F.rec(two?.9:1.15)}
"""+b[j:]
B("lv:1,hp:10","lv:1,hp:15")
i=b.index("  n++;const len=2+(n%2)");e="yield*F.opn(1.65,1)}},";j=b.index(e,i)
b=b[:i]+"""  n++;const go=q=>F.combo(q,[.74,.84,.8][ph],{x:k=>({real:F.coat?X(k):k})});yield*F.walk(.4+.4*F.rnd());if(ph===2){for(let i=0;i<3;i++){F.coat=F.rnd()<.5?0:1;F.spin=.6;F.sfx('swap');yield .34;yield*go([F.bag(['L','R','L+','R+','H'])]);if(F.open>0||F.over)break}}else yield*go(F.bag([['L','R','L-'],['R','R+'],['H','L','R'],['~L','R-','L'],['L+','L-'],['D','H'],['R','L','~R','R']]));yield*F.rec(1)}},"""+b[j+len(e):]
B("lv:4,hp:18","lv:4,hp:28");B("F.hp>12?0:F.hp>6?1:2","F.hp>19?0:F.hp>10?1:2")
B("for(const k of [['L','H'],['R','L'],['H','R'],['L','R','H'],['H','H']][n%5]){yield*F.atk(k,k==='H'?.86:.7,{flash:k==='H'});yield .18}F.aura=0;","const m2=F.hp<14;if(m2&&!F.p2){F.p2=1;yield*F.roar('Now it is behind both eyes.')}yield*F.combo(F.bag(m2?[['L','R-','H'],['H','H-'],['R+','H'],['L','~R','L-','H'],['H+','R']]:[['L','H'],['R','L+'],['H','R'],['~L','R','H'],['L','L-']]),.76,{x:k=>({flash:k==='H'})});if(F.over)return;F.aura=0;")
B("yield*F.opn(1.75);F.dk=0;yield .3}","yield*F.rec(1.5);F.dk=0;yield .3}");B("lv:9,hp:19","lv:9,hp:30")
B("const P=['L','R','L','H','R','L','R','D'];","let P=['L','R','L','H','R','L','R','D'];")
B("while(F.hp>0){const b=max(.5,.84-n*.08);","while(F.hp>0){if(F.hp<15&&!F.p2){F.p2=1;P=[...P].reverse();yield*F.roar('It is coming back the other way around.')}const b=max(.5,.84-n*.06);")
B("yield*F.atk(P[i],b-.36,{q:1});if(F.hp<=0)return}","yield*F.atk(P[i],b-.4,{q:1,rest:.1});if(F.hp<=0)return;if(F.po>=1){yield*F.stag();break}}")
B("yield*F.opn(2.3);n++}","yield*F.rec(2);n++}");B("lv:16,hp:21","lv:16,hp:32")
B("const q=[['L','R'],['H','D'],['R','R','L'],['D','H','R'],['L','H','L','D']][n%5];for(const k of q){yield*F.atk(k,mix(.66,.44,1-F.hp/24));yield .14}","const t2=F.hp<17;if(t2&&!F.p2){F.p2=1;yield*F.roar('It locked everything it has.')}if(n%2)yield*F.walk(.45);yield*F.combo(F.bag(t2?[['L','R-','L+'],['D','D-','H'],['R+','R-'],['H','L-','R-','D'],['~D','L','R+']]:[['L','R'],['H','D+'],['R','R-','L'],['D','H','R'],['L+','D']]),mix(.72,.54,1-F.hp/36));")
B("yield*F.opn(1.7,1)}},","yield*F.rec(1.15)}},");B("lv:31,hp:24","lv:31,hp:36")
B("while(F.hp>0){n++;const L=min(5,3+floor(n/2)),w=","while(F.hp>0){if(F.saw){F.saw=0;F.say('It drinks too. Do not let it finish.',2.4);F.sfx('drink');F.a={k:'L',real:'L',ph:'hang',p:1,d:1,t:0,slip:1};F.vul=1.25;const h0=F.hp;let q=0;while(q<1.2&&F.hp===h0){q+=.05;yield .05}if(F.hp===h0)F.hp=min(F.max,F.hp+2);F.a=null;yield .2}n++;const L=min(5,3+floor(n/2)),w=")
B("yield*F.atk(k,mix(.64,.44,1-F.hp/9));yield .1}}","yield*F.atk(k,mix(.68,.5,1-F.hp/16),{hold:F.rnd()<.22?.35:0});if(F.po>=1){yield*F.stag();break}yield .1}}");B("lv:0,hp:9","lv:0,hp:16")
B("const ORDERB=","""/* what it swings with. it comes from the side you see it on */
const FXK={cold:['slime','#a9d36b',.15],flu:['spike',0,.05],malaria:['leg','#17171c',.05],tetanus:['iron','#b5532a',.1],ffi:['tail','#7c93c9',.2],yours:['cane','#8d6a3f',.045]};
function SWING(E,f,t){const a=f.a,K=FXK[f.k];if(!a||!K||f.dead)return;const k=a.ph==='go'||a.ph==='rest'?a.real:a.k;if(k==='D'&&(a.ph==='tell'||a.ph==='hang'||a.ph==='go')){const p=a.ph==='tell'?ez(cl(a.p)):1;E.draw('disc',of(T(0,.012,1.05),S(.25+.75*p,1,.2+.5*p)),'#17171c')}
 if(k!=='L'&&k!=='R')return;const d=k==='L'?-1:1,P=pose(a),B=[P.x*1.0,(f.k==='yours'?1.35:1.75)+P.y*.6,-.75+P.z*.85],up=[d*2.05,2.35,.15];let tip,sw=0;if(a.ph==='tell'||a.ph==='hang'){const p=a.ph==='hang'?1:ez(cl(a.p));tip=[mix(B[0],up[0],p),mix(B[1],up[1],p)+.05*sin(t*22)*p,mix(B[2],up[2],p)]}else if(a.ph==='go'){const p=ez(cl(a.p));sw=p;const q=sin(p*PI);tip=[mix(up[0],-d*2.3,p),mix(up[1],.95,p),up[2]+q*1.35]}else if(a.ph==='rest'){const p=1-cl(a.p);tip=[mix(B[0],-d*2.3,p),mix(1.2,.95,p),mix(B[2],.15,p)]}else return;
 const n=f.k==='flu'?3:1,c=K[1]||(f.coat?'#58a6d6':'#f08a3c');for(let i=0;i<n;i++){const o=(i-1)*.32*(n>1?1:0),Tt=[tip[0],tip[1]+o,tip[2]+(n>1?(i%2)*.15:0)],lag=sw?.55:0;const pt=u=>{const w=1-u,m=[mix(B[0],Tt[0],.5)+(sw?d*lag:d*.25),mix(B[1],Tt[1],.5)+.35+(sw?.1:0),mix(B[2],Tt[2],.5)+.15];return[w*w*B[0]+2*w*u*m[0]+u*u*Tt[0],w*w*B[1]+2*w*u*m[1]+u*u*Tt[1],w*w*B[2]+2*w*u*m[2]+u*u*Tt[2]]};
  if(K[0]==='cane'){E.draw('rod',rod(pt(.35),Tt,.045),c);E.draw('ball',of(T(...Tt),S(.08)),'#c9a24a');continue}
  const nm='sw'+f.k+i;E.tube(nm,Array.from({length:13},(_,j)=>pt(j/12)),u=>K[2]*(1.25-u*.6)*(K[0]==='slime'?1+.18*sin(u*16-t*9):1),8);E.draw(nm,S(1),c);if(K[0]==='slime'){E.draw('ball',of(T(...Tt),S(.24)),c,{w:[.05,4,3]});if(sw)for(let j=0;j<4;j++)E.draw('ball',of(T(Tt[0]+d*(.3+j*.24),Tt[1]+.18*sin(j*3+t*4),Tt[2]-.1*j),S(.1-.018*j)),c)}else if(K[0]==='spike')E.draw(f.coat?'box':'ball',of(T(...Tt),S(.15)),f.coat?'#cfe6f2':'#f8d9a8');else if(K[0]==='iron'){E.draw('cone',rod(Tt,[Tt[0]-d*.1,Tt[1]-.1,Tt[2]+.5],.16),'#8d3f1f');E.draw('rod',of(T(...Tt),S(.17,.17,.17)),c)}else if(K[0]==='leg')E.draw('cone',rod(Tt,[Tt[0]-d*.25,Tt[1]-.35,Tt[2]+.2],.06),'#17171c');else E.draw('cone',rod(Tt,[Tt[0]-d*.3,Tt[1]+.1,Tt[2]+.3],.2),c)}}
const ORDERB=""")
open(p,'w').write(b);print('boss ok')
