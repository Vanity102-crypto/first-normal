// How the way through the soul stage looks: the ground (soulland.js) drawn from its own table, the stone it is built of (soulkit.js) put where soulrun.js says, the river over your head,
// the water that falls off the walls, the mist, and the light of each stretch. Run by soul.js. Nothing is built in the middle of a flight: early() makes it all while you are still in Cinder.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { S as L, SL, STEP, N, U0, U1, SOLAND, AT, mid, half, floor, curl, lip, wallW } from './soulland.js';
import { KIT } from './soulkit.js';
import { handVS, handFS } from './soulhands.js';
import { RIDE, RQ } from './soulreach.js';
import { SLAB, TILE, FR, DOOR, BELL, BEARERS, BK, HANDS, GAP } from './soulrun.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, rnd = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
// ---- the light of each stretch: [from here on, horizon, middle, top, light of the air, sun, the river, the warm light in the cracks, how thick the air is]. Every number is melted into the next over 420 m
const LIGHT = [
  [-500, [0.10, 0.18, 0.29], [0.020, 0.045, 0.095], [0.003, 0.006, 0.020], [0.080, 0.105, 0.17], [0.42, 0.50, 0.60], [0.16, 0.44, 0.95], [1.5, 0.75, 0.28], 0.00022],
  [500, [0.10, 0.30, 0.40], [0.025, 0.085, 0.14], [0.004, 0.012, 0.030], [0.095, 0.15, 0.20], [0.45, 0.66, 0.74], [0.14, 0.62, 0.92], [1.5, 0.80, 0.30], 0.00040],
  [2650, [0.25, 0.17, 0.38], [0.060, 0.038, 0.115], [0.010, 0.007, 0.028], [0.125, 0.105, 0.19], [0.62, 0.48, 0.76], [0.34, 0.42, 1.15], [2.0, 0.78, 0.22], 0.00046],
  [4950, [0.07, 0.30, 0.25], [0.016, 0.085, 0.080], [0.003, 0.018, 0.022], [0.070, 0.150, 0.135], [0.40, 0.72, 0.60], [0.16, 0.92, 0.70], [1.7, 0.95, 0.35], 0.00050],
  [6350, [0.46, 0.27, 0.46], [0.110, 0.070, 0.190], [0.010, 0.010, 0.045], [0.150, 0.120, 0.210], [0.95, 0.62, 0.74], [0.52, 0.52, 1.20], [1.8, 0.8, 0.4], 0.00024],
  [7680, [0.44, 0.255, 0.115], [0.120, 0.066, 0.036], [0.020, 0.010, 0.010], [0.170, 0.120, 0.080], [1.00, 0.66, 0.34], [1.05, 0.62, 0.22], [2.2, 1.1, 0.35], 0.00050],
  [9260, [0.42, 0.50, 0.62], [0.085, 0.115, 0.185], [0.008, 0.012, 0.034], [0.130, 0.150, 0.200], [0.86, 0.92, 1.02], [0.30, 0.50, 1.00], [1.5, 0.9, 0.5], 0.00020],
  [10400, [1.05, 0.66, 0.44], [0.300, 0.220, 0.330], [0.025, 0.030, 0.085], [0.220, 0.180, 0.200], [1.60, 1.10, 0.74], [0.95, 0.80, 0.95], [2.2, 1.3, 0.6], 0.00017],
];
export function lightAt(u) { let i = 0; while (i < LIGHT.length - 1 && LIGHT[i + 1][0] <= u) i++; const a = LIGHT[Math.max(0, i - 1)], b = LIGHT[i], k = i ? ss((u - b[0]) / 420) : 1, m = (x, y) => (typeof x === 'number' ? lerp(x, y, k) : x.map((v, j) => lerp(v, y[j], k))); return b.slice(1).map((v, j) => m(a[j + 1], v)); }
// ---- shaders. What stone and water take from the river, the souls, you, and the light in the cracks
const COM = `${S.HEAD}${SOLAND}`;
const LITE = `${S.HIDE}uniform vec3 uRvC,uWmC; uniform vec4 uCk[8]; uniform float uFl;
// cracks lit from inside: where they are (u along, side, how bright), jagged lines out of the cracks of the rock itself
float crackK(float u,float side){ float k=0.; for(int i=0;i<8;i++){ vec4 c=uCk[i]; if(c.w<=0.) continue; float e=(u-c.x)/c.z; k+=c.w*exp(-e*e)*(c.y==0.?1.:smoothstep(-.4,.4,side*c.y)); } return min(k,1.6); }
// the lines themselves: long torn ones that branch, thin at their ends. p: a flat way of laying the rock out, y the up of it
float tear(vec2 p){ vec2 w=(tx(p*.0061).rg-.5)*46.+(tx(p*.031).gb-.5)*9.; vec2 q=p+w; float a=abs(tx(q*vec2(.0071,.0029)).r-.5), b=abs(tx(q*vec2(.0163,.0091)+.37).g-.5), m=smoothstep(.40,.62,tx(p*.0043+.6).b); return smoothstep(.022,.0,a)+smoothstep(.017,.0,b)*m*.8+smoothstep(.07,.0,a)*.05; }
// stone under this light. al: its colour, ao: how open it lies, A and B: the rows of the ground here
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 al,float ao,vec4 A,vec4 B){ float d=P.x-A.x, h=P.y-A.y, r=min(B.w,60.); vec2 t=vec2(-sign(d)*max(abs(d)-r*.6,0.),-h-2.); float l=length(t)+.01; t/=l;
  vec3 c=al*(uAmb*(.62+.42*N.y)+uHor*.16*(1.-abs(N.y)))*ao+al*uSunC*(max(dot(N,uSun),0.)*.95)*mix(.35,1.,ao);
  c+=al*uRvC*(.35+.65*max(dot(N.xy,t),0.))*1.7*exp(-l*.021)*smoothstep(-30.,4.,h); // up from the river
  c+=al*soulLit(P,N)*1.3; { vec3 q=uShip.xyz-P; float e=dot(q,q); if(e<20000.) c+=(al+.02)*uShipL*4./(1.+e*.022)*max(.2,dot(N,q/sqrt(e+.01))); }
  float rim=pow(1.-max(dot(N,V),0.),3.); c+=(uHor*.42+uMid*.4+uSunC*.30*pow(max(dot(-V,uSun),0.),3.))*rim*(al+.14)*ao; return c; }
`;
const landVS = `${COM}uniform float uBase,uEdge; varying vec3 vP,vN; varying vec4 vQ;
float hAt(vec2 q,vec4 A,vec4 B,vec4 C){ return soulG(q,A,B,C); }
void main(){ float t=abs(position.x), sg=position.x<0.?-1.:1., u=clamp(uBase+position.y,0.,${(SL - 1).toFixed(1)}); vec4 A=soR(u,0),B=soR(u,1),C=soR(u,2); float w=A.z, d;
  if(t<=1.) d=w*pow(t,1.+1.2*smoothstep(160.,700.,w)); else if(t<=2.) d=w+B.y*(t-1.); else d=w+B.y+pow(t-2.,2.4)*2900.+.01; vec2 q=vec2(A.x+sg*d,u); float h=hAt(q,A,B,C);
  float e=t<=1.?1.2:t<2.?max(.8,B.y*.05):mix(6.,60.,t-2.); vec4 A1=soR(u+3.,0),B1=soR(u+3.,1),C1=soR(u+3.,2),A0=soR(u-3.,0),B0=soR(u-3.,1),C0=soR(u-3.,2);
  float hx=(hAt(q+vec2(e,0.),A,B,C)-hAt(q-vec2(e,0.),A,B,C))/(2.*e), hs=(hAt(q+vec2(0.,3.),A1,B1,C1)-hAt(q-vec2(0.,3.),A0,B0,C0))/6.; vN=normalize(vec3(-hx,1.,hs));
  // the walls are cliffs, not slopes: pushed in and out in tall broken faces, with ledges
  float wk=smoothstep(1.02,1.12,t)*smoothstep(2.6,1.9,t)*(1.-C.y); if(wk>0.){ float H=abs(B.x-A.y); vec2 z=vec2(u*.0061,h*.0023); float n=ts(z).r*.62+ts(z*3.1+.3).g*.3, st=ts(vec2(u*.0021+.4,h*.0187)).b; q.x+=sg*(max(n-.27,0.)*min(H,90.)*.34+st*6.)*wk; }
  vP=vec3(q.x,h,-(u+uSoA.x)); vQ=vec4(sg*t,u,d/max(B.w,.1),C.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const landFS = `${COM}${S.GROUND}${LITE}varying vec3 vP,vN; varying vec4 vQ;
void main(){ float t=abs(vQ.x), u=vQ.y; if(vQ.w>.5&&t>1.02&&t<2.02) discard; vec3 P=vP, rp=P-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec4 A=soR(u,0),B=soR(u,1); vec2 p=vec2(P.x,-P.z); float d=P.x-A.x, side=sign(d), H=B.x-A.y, dep=clamp((P.y-A.y)/max(abs(H),20.),0.,1.);
  vec3 N=normalize(vN); vec3 fN=normalize(cross(dFdx(P),dFdy(P))); if(fN.y<0.&&t<1.1) fN=-fN; if(dot(fN,N)<0.) fN=-fN; float wall=smoothstep(1.0,1.08,t); N=normalize(mix(N,fN,wall*.75));
  vec4 big=tx(vec2(P.x+P.z,u)*.0021), md=tx(vec2(u,P.y+P.x*.4)*.0127);
  // ---- stone: laid down in bands, darker the deeper, split by tall cracks
  // beds of rock, each one its own thickness and colour, bent and broken; streaks where water has run down it; grain close by. The cells of the rock picture only show here and there
  vec4 h1=hid(P,N,.0091), h2=mix(vec4(.4,.5,0.,.5),hid(P+7.,N,.083),smoothstep(260.,50.,D)); float y=P.y+7.*sin(u*.0137+1.3*sin(P.y*.011))+5.*sin(u*.031+P.x*.017)+2.2*sin(u*.083+P.y*.05)+(md.r-.5)*5.+(tx(vec2(u,P.y)*.061).g-.5)*2.2, b1=tx(vec2(y*.0113,u*.00023+.3)).r, b2=tx(vec2(y*.047,u*.0007)).g, b3=tx(vec2(y*.19,u*.0019+.1)).b, cel=smoothstep(.45,.7,big.r*.6+md.g*.4), plate=mix(1.,smoothstep(.0,.16,h1.r),cel*.7), run=tx(vec2(u*.031+big.b*.6,P.y*.0024)).g;
  float bd=b1*.5+b2*.32+b3*.18, edge=smoothstep(.02,.0,abs(b1-.52))*.8;
  vec3 al=mix(vec3(.10,.11,.14),vec3(.46,.46,.50),smoothstep(.32,.68,bd))*(.70+.40*h1.a)*mix(.62,1.,plate)*(.72+.56*h2.a); al=mix(al,al*vec3(1.22,1.02,.84),smoothstep(.5,.66,b1)*.6); al*=1.-.42*smoothstep(.50,.74,run)*wall; al*=1.-.5*min(edge,1.); al*=mix(vec3(1.),vec3(.80,.9,1.15),smoothstep(.3,.8,big.b));
  vec3 g=hgr(P,N,.0091,vec2(.55*cel,.9)*smoothstep(900.,120.,D))+hgr(P+7.,N,.083,vec2(.10,.14)*smoothstep(260.,50.,D)); N=bumq(N,P,DH(g,P)+DS((b2*.9+b3*.5)*5.)*smoothstep(1100.,150.,D)*wall,1.1);
  float ao=mix(mix(.42,1.,pow(dep,.7)),1.,1.-smoothstep(60.,130.,abs(H)))*mix(.7,1.,plate); vec3 c=lit(P,N,V,al,ao,A,B);
  { float ck=crackK(u,side); if(ck>.01&&t<2.05){ float ln=tear(t<1.02?vec2(u,d*1.4):vec2(u,P.y*1.5+side*211.)); c+=uWmC*ln*2.6*ck*(.8+.2*sin(uTime*23.+u*.3))*smoothstep(1.2,.2,dep); } }
  // ---- the river
  float rx=vQ.z+(tx(vec2(u*.011,side*.3+P.x*.004)).r-.5)*.34*(1.-smoothstep(200.,500.,B.w)), rv=(1.-smoothstep(.90,1.03,rx))*(1.-smoothstep(1.,1.01,t)); float eg=smoothstep(.72,.98,rx)*rv*(1.-smoothstep(120.,300.,B.w));
  if(rv>.003){ float lake=smoothstep(200.,520.,B.w)*smoothstep(.25,.05,abs(vN.z/max(vN.y,.2))), sl=clamp(-vN.z/max(vN.y,.2)*-1.,-2.,2.); vec3 w; float steep=smoothstep(.22,.95,abs(vN.z/max(vN.y,.2)));
    float fl=uFl, nd=d*.017; vec2 f1=vec2(nd+.35*(tx(vec2(u*.0031,.2)).r-.5),(u-fl*.9)*.0026), f2=vec2(d*.052+tx(f1).g*.22,(u-fl*1.25)*.0072), f3=vec2(d*.17,(u-fl*1.6)*.021); float a=tx(f1).r, b=tx(f2).g, e=tx(f3).b;
    float th=1.-abs(a*.62+b*.38-.5)*9.; th=max(th,0.); float th2=max(1.-abs(b*.7+e*.3-.5)*8.,0.); vec2 gr=vec2(tx(f2+vec2(.006,0.)).g-b,tx(f2+vec2(0.,.006)).g-b)*2.2+vec2(tx(f3+vec2(.01,0.)).b-e,tx(f3+vec2(0.,.01)).b-e)*.7*smoothstep(220.,40.,D);
    vec3 T=vec3(0.); { vec2 q=abs(p-vec2(uShip.x,-uShip.z)); float k=1.-smoothstep(48.,60.,max(q.x,q.y)); if(k>0.) T=textureLod(uTrk,p/128.,0.).rgb*k; }
    vec3 Nw=normalize(normalize(vN)+vec3(-gr.x,0.,gr.y)*mix(1.6,.5,smoothstep(100.,600.,D))), R=reflect(-V,Nw); R.y=abs(R.y)+.002; float fr=.05+.95*pow(1.-max(dot(Nw,V),0.),4.); float cr=exp(-rx*rx*3.2);
    w=uRvC*(.030+.11*a*a*(.5+cr)+.62*th*th*th*(.25+.75*cr)+.30*pow(th2,4.)*(.4+cr))+min(skyMap(normalize(R)),vec3(6.))*fr*.75;
    w+=(uRvC*.75+vec3(.22,.26,.30))*steep*(smoothstep(.40,.72,b*.55+e*.5)*.95+.10); // where it falls it goes white
    { vec2 z=vec2(d*.30,(u-fl)*.13), id=floor(z), fz=fract(z)-.5; float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453); vec2 o=vec2(fract(h*13.13),fract(h*7.77))-.5; w+=(uRvC*.6+.55)*smoothstep(.16,.0,length(fz-o*.6))*step(.80,h)*smoothstep(700.,60.,D)*(.75+.45*sin(uTime*2.7+h*60.))*1.3; } // souls in it
    w+=uRvC*eg*(.35+.5*b); w+=soulLit(P,Nw)*.05+uShipL*.9*exp(-dot(uShip.xyz-P,uShip.xyz-P)*.012);
    float op=smoothstep(.08,.5,T.r*1.2+T.b*.35); if(op>.002) w=mix(w,uWmC*(.35+.5*T.r)+soulUnder(refract(-V,vec3(0.,1.,0.),.75),p)*.35,op*.85);
    if(lake>.001) w=mix(w,soulWater(w,p,P,V,D,T)+uRvC*(.05+.35*th*th*th)*exp(-d*d*.0006),lake); c=mix(c,w,rv); }
  if(t>1.9&&u<880.) c=mix(c,soulWater(c,p,P,V,D,vec3(0.)),smoothstep(880.,800.,u)*smoothstep(1.95,2.02,t)); // the lake goes on on both sides of the falls
  // the edge of the high river: a curb of worn stone with the light of the water on it
  if(vQ.w>.5&&t<1.03){ float k=smoothstep(.955,.975,t); vec3 s=lit(P,normalize(vec3(-side*.5,1.,0.)),V,vec3(.5,.5,.54)*(.6+.5*h2.a),1.,A,B)+uRvC*.25; c=mix(c,s,k); }
  gl_FragColor=vec4(fogged(c,rp,P.y-A.y+18.),0.); }`;
// stone pieces: iQ how bright its light is, how much it is cracking, a number of its own, how far it is let into shadow (0 none)
const kitVS = `${COM}attribute float aE; attribute vec4 iQ; varying vec3 vP,vN,vL,vH; varying float vE; varying vec4 vI; void main(){ vec4 q=instanceMatrix*vec4(position,1.); vL=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vH=normal; vP=(modelMatrix*q).xyz; mat3 m=mat3(instanceMatrix); vN=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); vE=aE; vI=iQ; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const kitFS = `${COM}${S.GROUND}${LITE}varying vec3 vP,vN,vL,vH; varying float vE; varying vec4 vI;
void main(){ vec3 P=vP, rp=P-cameraPosition; float D=length(rp); { vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv), k=smoothstep(4.,15.,D); if(sl<90.&&D<sl-1.) k=min(k,mix(.12,1.,smoothstep(.985,.93,dot(rp,sv)/(D*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; } // never between you and the droplet
  vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; float u=clamp(-P.z-uSoA.x,0.,${(SL - 1).toFixed(1)}); vec4 A=soR(u,0),B=soR(u,1); vec3 L0=vL+vI.z*31.;
  float cl=vE<-.1?1.:0.; vec4 h1=hid(L0,vH,.021), h2=mix(vec4(.4,.5,0.,.5),hid(L0,vH,.14),smoothstep(260.,50.,D)); vec3 gn=tx(L0.xy*.061+L0.z*.043).rgb*.5+tx(L0.zy*.23+L0.x*.17).gbr*.5; h1.g=mix(gn.r,h1.g,.12); h1.a=gn.g; h2.a=mix(gn.b,h2.a,.15); float plate=1., rain=tx(vec2((L0.x+L0.z)*.043,L0.y*.0061)).b;
  vec3 al=mix(vec3(.34,.35,.39),vec3(.66,.65,.66),smoothstep(.25,.8,h1.g*.5+tx(vec2(L0.x+L0.z,L0.y)*.0051).r*.6))*(.60+.55*h1.a)*(.72+.52*h2.a)*mix(.62,1.,plate)*mix(1.,.62,smoothstep(.45,.75,rain)); al*=1.-.45*vI.w; if(cl>.5){ float an=atan(vL.z,vL.x)*9., wv=tx(vec2(an*.21,L0.y*.0031)).r; al=mix(vec3(.20,.215,.26),vec3(.44,.45,.52),smoothstep(.25,.75,wv))*(.75+.4*h2.a); }
  vec3 g=hgr(L0,vH,.021,vec2(.0,.16)*(1.-cl)*smoothstep(700.,90.,D))+hgr(L0,vH,.14,vec2(.05,.05)*smoothstep(200.,40.,D)); N=bumq(N,P,DH(g,vL),1.);
  float hgt=P.y-A.y, ao=mix(.55,1.,smoothstep(0.,60.,hgt))*(1.-.45*vI.w); if(vE<-.5){ gl_FragColor=vec4(fogged(uRvC*.02,rp,60.),0.); return; } vec3 c=lit(P,N,V,al,ao,A,B);
  if(vI.y>.01){ float k=tear(abs(vH.y)>.6?L0.xz*2.2:abs(vH.z)>.6?L0.xy*2.2:L0.yz*2.2); c+=uWmC*k*vI.y*2.6*(.8+.2*sin(uTime*23.+L0.x)); }
  if(vE>1.5) c+=uWmC*(.55+.45*tx(vec2(uTime*.05+vI.z,vI.z)).r)*.62*smoothstep(-.2,.5,vI.x+.3); // someone's lamp
  else if(vE>.02){ float r=L0.y*.021+L0.x*.013+L0.z*.017, n=tx(vec2(r*.23+vI.z,uTime*.021)).r, rn=pow(.5+.5*sin(r*3.1-uTime*1.9+n*5.),6.); vec3 gc=mix(uRvC,uWmC,clamp(vI.y,0.,1.)*.8); c=mix(c*.4,c,.3)+gc*vE*(.10+.62*vI.x)*(.30+.75*n+1.5*rn)+vec3(.5,.6,.7)*rn*vE*vI.x*.5; } // light that runs along the groove like water, never a flat strip
  gl_FragColor=vec4(fogged(c,rp,hgt+30.),0.); }`;
// strips of falling and flying water: aF across (-1 to 1), metres along, kind (0 the river overhead, 1 a fall), how strong
const wetVS = `${COM}attribute vec4 aF; attribute vec3 aN; varying vec3 vP,vN; varying vec4 vF; void main(){ vP=vec3(position.x,position.y,-(position.z+uSoA.x)); vN=vec3(aN.x,aN.y,-aN.z); vF=aF; vP+=vN*(ts(vec2(aF.x*.3,(aF.y-uTime*60.)*.006)).r-.5)*3.; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const wetFS = `${COM}uniform vec3 uRvC; varying vec3 vP,vN; varying vec4 vF;
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN); float bk=dot(N,V)<0.?1.:0.; if(bk>.5) N=-N; float ax=abs(vF.x), sp=vF.z>.5?95.:70., y=vF.y-uTime*sp; float k0=vF.z>.5?1.9:1.;
  float a=ts(vec2(vF.x*.45*k0+.1,y*.0033)).r, b=tx(vec2(vF.x*1.3*k0+a*.2,y*.0091)).g, e=tx(vec2(vF.x*3.7*k0,y*.027)).b, th=max(1.-abs(a*.6+b*.4-.5)*8.,0.), edge=1.-smoothstep(.55,1.,ax+(b-.5)*.8);
  float fr=pow(1.-max(dot(N,V),0.),2.5), al, near=smoothstep(3.,26.,D); vec3 c; if(vF.z>.5){ float v=smoothstep(.30,.72,b*.55+e*.5); al=edge*(.25+.75*v)*vF.w; c=(uRvC*.55+vec3(.20,.24,.30)+uHor*.25)*(.25+v); }
  else { al=(1.-smoothstep(.86,1.,ax))*.93; c=uRvC*(.10+.16*a+.95*th*th*th+.42*pow(max(1.-abs(b*.7+e*.3-.5)*8.,0.),4.))+uHor*.30*fr+uRvC*1.1*smoothstep(.80,.97,ax)*(.4+b); }
  al*=near*exp(-D*.00035); vec4 o=vec4(fogged(c,rp,200.)*al,al); gl_FragColor=o; }`;
// mist: soft banks of it. iP where and how big, iK how thick, which kind, its own number
const mistVS = `${COM}attribute vec4 iP,iK; varying vec2 vU; varying vec4 vK; varying vec3 vW; void main(){ vec3 c=vec3(iP.x,iP.y,-(iP.z+uSoA.x)); c.x+=sin(uTime*.05+iK.z*9.)*iP.w*.12; vec3 f=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z)), r=vec3(f.z,0.,-f.x); vec3 w=c+r*position.x*iP.w*1.5+vec3(0.,1.,0.)*position.y*iP.w*iK.y; vU=position.xy; vK=iK; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const mistFS = `${COM}uniform vec3 uRvC; varying vec2 vU; varying vec4 vK; varying vec3 vW; void main(){ vec3 rp=vW-cameraPosition; float D=length(rp), r=length(vU); if(r>1.) discard; float n=ts(vU*.21+vK.z*3.1+vec2(uTime*.006,-uTime*.011)).r*.6+ts(vU*.53+vK.z*7.7+vec2(-uTime*.013,-uTime*.017)).g*.4, a=smoothstep(1.,.15,r+(n-.5)*.7)*smoothstep(.24,.72,n)*vK.x*smoothstep(12.,120.,D)*smoothstep(5200.,2200.,D); if(a<.003) discard; vec3 c=uHor*.62+uMid*.4+uRvC*(.10+.10*vK.w)+uSunC*.10*pow(max(dot(rp/D,uSun),0.),4.); gl_FragColor=vec4(fogged(c,rp,120.)*a,a); }`;

export class SoulView {
  constructor(V, run) { this.V = V; this.run = run; this.made = false; this.on = false; this.fl = 0; const v = (x) => ({ value: x }); const t = this.tex = new THREE.DataTexture(new Float32Array(N * 12), N, 3, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; this.O = { uSoT: v(t), uSoA: v(new V4(1e7, 0, 0, 0)), uSoRg: v(Array.from({ length: 6 }, () => new V4())), uSoHole: v(new THREE.Vector2(1e9, 1e9)) };
    this.own = { uRvC: v(new V3()), uWmC: v(new V3()), uCk: v(Array.from({ length: 8 }, () => new V4())), uFl: v(0), uBase: v(0), uEdge: v(0) }; this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p3 = new V3(); this.s3 = new V3(); }
  table() { if (this.tv === L.v) return; this.tv = L.v; this.tex.image.data.set(L.T); this.tex.needsUpdate = true; if (this.made) this.dress(); }
  put(m, o) { m.frustumCulled = false; m.renderOrder = o; m.visible = false; this.V.scene.add(m); (this.ms ||= []).push(m); return m; }
  make() {
    if (this.made) return; this.made = true; const V = this.V, D = THREE.DoubleSide, pre = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    // the ground: rows 5 metres apart close by and further apart far off, columns that follow the floor, the walls and the land outside
    { const X = []; for (let i = -14; i < 0; i++) X.push(i / 14 - 2); for (let i = 0; i < 20; i++) X.push(-2 + i / 20); for (let i = 0; i < 24; i++) X.push(-1 + i / 24); const cols = [...X, 0, ...X.slice().reverse().map((x) => -x)], rows = []; let y = 0; for (const [n, d] of [[150, 5], [110, 10], [80, 20], [64, 40]]) for (let i = 0; i < n; i++) { rows.push(y); y += d; } rows.push(y); this.reachU = y;
      const P = [], I = [], w = cols.length; for (const r of rows) for (const x of cols) P.push(x, r, 0); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.land = this.put(new THREE.Mesh(g, V.mat(landVS, landFS, { side: D }, this.own)), 1); }
    this.km = V.mat(kitVS, kitFS, {}, this.own); this.km2 = V.mat(kitVS, kitFS, { side: D }, this.own); this.kit = {};
    for (const k in KIT) this.add(k, KIT[k](), { slab: 6, tile: 75, span: 36, arch: 44, stair: 60, column: 90, frame4: 16, frame3: 8, door: 4, tooth: 14, bell: 3, chain: 3, house: 90, ring: 2 }[k] || 20);
    { const g = new THREE.InstancedBufferGeometry(), n = this.mn = 90; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); this.mP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.mK = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.mP); g.setAttribute('iK', this.mK); this.mist = this.put(new THREE.Mesh(g, V.mat(mistVS, mistFS, pre, this.own)), 10); }
    this.wetM = V.mat(wetVS, wetFS, { ...pre, side: D }, this.own); for (const k in this.big || {}) this.sculpted(k, this.big[k]); if (L.T) this.dress();
  }
  add(k, g, n) { const ig = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iQ', ig); const m = this.put(new THREE.InstancedMesh(g, k === 'door' || k === 'bearer' ? this.km2 : this.km, n), 1); m.count = 0; this.kit[k] = { m, n, ig, i: 0 }; }
  // the big sculpted ones come from soulsculptor.js when they are done: bearer, spiral (a hand)
  sculpted(k, g) { (this.big ||= {})[k] = g; if (!this.made || this.kit[k]) return; this.add(k, g, { bearer: 26, spiral: 9 }[k]); if (k === 'spiral') { this.hm ||= this.V.mat(handVS, handFS(LITE), { side: THREE.DoubleSide }, this.own); this.kit[k].m.material = this.hm; this.V.precompile?.([this.kit[k].m])?.catch?.(() => {}); } }
  // what stands still, laid out once: [kind, x, y, u, how big (one number or three), turned about x y z, light, crack, shade]
  dress() {
    const Q = this.still = [], T = this.turning = [], add = (k, x, y, u, s = 1, ax = 0, ay = 0, az = 0, li = 0.3, sh = 0) => { const o = { k, x, y, u, s: Array.isArray(s) ? s : [s, s, s], ax, ay, az, li, sh, q: rnd(Q.length * 3.7 + u) }; Q.push(o); return o; }, W = (u, sd, k = 0.5) => mid(u) + sd * (half(u) + wallW(u) * k), up = (u, k) => lerp(floor(u) + curl(u), lip(u), k);
    // the lake's edge: the broken ring, and two arches standing in the water on the way to it
    add('ring', mid(338), 66, 338, 1, 0, 0, 0, 0.9); for (const sd of [-1, 1]) { add('column', mid(300) + sd * 172, -8, 300, [1.5, 1.15, 1.5], 0, 0, sd * 0.03); add('column', mid(246) + sd * 178, -8, 246, [1.4, 0.7 + 0.25 * sd, 1.4], 0, 0.4, -sd * 0.05); }
    // the stair: arches over every step, stairs that hang upside down from one to the next or climb along a wall, the houses of the drowned in the cliffs
    for (let i = 0; i < 8; i++) { const u = 800 + i * 236, s = half(u) / 52 * 1.06; add('arch', mid(u), floor(u) + curl(u) - 6, u, [s, s * 1.1, s * 1.4], 0, 0, 0, 0.55); if (i < 7) { const v = u + 118; for (const sd of i % 2 ? [-0.32, 0.32] : [0]) add('stair', mid(v) + sd * half(v), floor(v) + 172 * s, v + 32, [1.25, 1.25, 1.25], 0, i % 2 ? Math.PI : 0, Math.PI, 0.3); } }
    for (let i = 0; i < 34; i++) { const u = 560 + i * 62 + rnd(i) * 30, sd = i % 2 ? 1 : -1, y = up(u, 0.12 + 0.62 * rnd(i + 50)), z = 0.55 + 0.75 * rnd(i + 90); add('house', W(u, sd, 0.34 + 0.4 * (y - floor(u)) / Math.max(30, lip(u) - floor(u))), y - 6, u, z, 0, -sd * Math.PI / 2, i % 7 === 3 ? Math.PI : i % 11 === 5 ? sd * Math.PI / 2 : 0, 1); }
    for (let i = 0; i < 14; i++) { const u = 960 + i * 118, sd = i % 2 ? -1 : 1; add('stair', W(u, sd, 0.35), up(u, 0.28 + 0.3 * rnd(i + 7)), u + 20, 0.9 + 0.5 * rnd(i), 0, i % 3 ? 0 : Math.PI, i % 3 === 1 ? -sd * Math.PI / 2 : 0, 0.3); }
    // the ravine: buttresses and half drowned houses in its walls, far up
    for (let i = 0; i < 30; i++) { const u = 2730 + i * 76 + rnd(i + 3) * 30, sd = i % 2 ? 1 : -1; if (u > 4310 && u < 4560) continue; add(i % 3 ? 'house' : 'column', W(u, sd, 0.75), up(u, 0.36 + 0.4 * rnd(i + 31)), u, i % 3 ? 0.6 + 0.5 * rnd(i + 5) : [1.1, 0.9, 1.1], 0, -sd * Math.PI / 2, 0, 1); }
    // on the land above and beyond, where nobody goes: arches and towers against the sky
    for (let i = 0; i < 40; i++) { const u = 1300 + i * 128 + rnd(i) * 60, sd = rnd(i + 8) < 0.5 ? -1 : 1, x = mid(u) + sd * (half(u) + 170 + 520 * rnd(i + 21)), s = 1.2 + 2.2 * rnd(i + 44); if (u > 5000 && u < 7750) continue; add(['arch', 'column', 'house', 'arch'][i % 4], x, lip(u) + 6, u, s, 0, (rnd(i + 60) - 0.5) * 1.6, (rnd(i + 61) - 0.5) * 0.12, 0.7, 0.2); }
    // under the high river, holding it: pairs of them, far down into the dark. And two at the very end, as big as hills
    for (let i = 0; i < 7; i++) { const u = 6560 + i * 176; for (const sd of [-1, 1]) add('bearer', mid(u) + sd * (half(u) + 15), floor(u) + curl(u) - HANDS + 8, u, BK, 0, Math.PI + sd * 0.5, 0, 0.4); }
    BEARERS.forEach(([u, d], i) => add('bearer', mid(u) + d, floor(u) - 1, u, BK, 0, Math.PI + (d > 0 ? 0.28 : -0.28), 0, 0.6));
    for (let i = 0; i < 6; i++) { const u = 10480 + i * 250; for (const sd of [-1, 1]) add('bearer', mid(u) + sd * (half(u) + 34), floor(u) + curl(u) - 25.4 * 9 + 10, u, 9, 0, Math.PI + sd * 0.45, 0, 0.4); } for (const sd of [-1, 1]) add('bearer', sd * 212, -206, 12092, 15, 0, Math.PI + sd * 0.35, 0, 0.6);
    // the hall that folds: columns down both sides, arches between them, and flights of stairs overhead that swing round and never meet
    for (let i = 0; i < 24; i++) { const u = 7790 + i * 62; for (const sd of [-1, 1]) add('column', mid(u) + sd * (half(u) + 5), floor(u) - 8, u, [1.5, 1.7, 1.5], 0, 0, 0, 0.7); if (i % 2 === 0) add('arch', mid(u + 31), floor(u + 31) - 12, u + 31, [1.28, 1.42, 1.6], 0, 0, 0, 0.7); }
    for (let i = 0; i < 16; i++) { const u = 7830 + i * 92, o = add('stair', mid(u), floor(u) + 150 + 24 * rnd(i), u, 1.0 + 0.5 * rnd(i + 3), 0, i * 0.8, 0, 0.5); o.w = (i % 2 ? 1 : -1) * (0.10 + 0.08 * rnd(i + 9)); o.off = 34; T.push(o); }
    for (let i = 0; i < 22; i++) { const u = 7800 + i * 66, sd = i % 2 ? 1 : -1; add('house', mid(u) + sd * (half(u) + 34), floor(u) + 10 + 90 * rnd(i + 70), u + 31, 1.1, 0, -sd * Math.PI / 2, i % 5 === 2 ? Math.PI : 0, 1); }
    // the climb: arches on the edges of the water, taller each time
    for (let i = 0; i < 6; i++) { const u = 10560 + i * 232, s = half(u) / 59 * 0.98; add('arch', mid(u), floor(u) + curl(u) - 5, u, [s, s * (0.9 + 0.09 * i), s], 0, 0, 0, 0.9); }
    // the far shore of the giant's lake
    for (let i = 0; i < 26; i++) { const u = 9420 + (i % 13) * 74, sd = i < 13 ? -1 : 1, s = 1.6 + 1.8 * rnd(i + 12); add(['column', 'arch', 'house'][i % 3], mid(u) + sd * (560 + 150 * rnd(i + 80)), -886, u, s, 0, sd * -0.9, 0, 0.8, 0.1); }
    Q.sort((a, b) => a.u - b.u); for (const o of Q) { this.e.set(o.ax, o.ay, o.az, 'YXZ'); o.quat = new THREE.Quaternion().setFromEuler(this.e); }
    // ---- water that flies and falls
    const P = [], F = [], Nn = [], I = [], strip = (pts, wd, kind, str) => { const n = 9, b = P.length / 3; let run = 0; pts.forEach((c, i) => { const a = pts[Math.max(0, i - 1)], d = pts[Math.min(pts.length - 1, i + 1)], T1 = new V3(d[0] - a[0], d[1] - a[1], d[2] - a[2]).normalize(), sX = c[3] ? new V3(...c[3]) : new V3(0, 1, 0).cross(T1).normalize().multiplyScalar(-1), nn = new V3().crossVectors(sX, T1).normalize(); if (i) run += Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const w = typeof wd === 'function' ? wd(i / (pts.length - 1)) : wd; for (let j = 0; j < n; j++) { const x = j / (n - 1) * 2 - 1, cup = kind ? 0 : 0.24 * w * x * x; P.push(c[0] + sX.x * x * w + nn.x * cup, c[1] + sX.y * x * w + Math.abs(nn.y) * cup, c[2] + sX.z * x * w + nn.z * cup); Nn.push(nn.x, nn.y, nn.z); F.push(x, run, kind, str); } if (i) for (let j = 0; j < n - 1; j++) { const q = b + (i - 1) * n + j; I.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); } }); };
    { const K = [[5010, mid(5010), floor(5010) + 176], ...BEARERS.map(([u, d]) => [u, mid(u) + d, floor(u) + HANDS + 3]), [6330, mid(6330), floor(6330) + 74], [6432, mid(6432), floor(6432) + 24], [6478, mid(6478), floor(6478) + 1]], pts = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < K.length - 1; i++) { const A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], D = K[Math.min(K.length - 1, i + 2)], n = Math.ceil((C[0] - B[0]) / 10); for (let j = 0; j < n + (i === K.length - 2 ? 1 : 0); j++) { const t = j / n; pts.push([cr(A[1], B[1], C[1], D[1], t), cr(A[2], B[2], C[2], D[2], t), cr(A[0], B[0], C[0], D[0], t)]); } } this.over = pts; strip(pts, 25, 0, 1); }
    // falls off the walls, and one across the way that you go through
    const fall = (u, sd, w, str = 1) => { const y1 = lip(u), y0 = floor(u) + curl(u), pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([W(u, sd, 0.92 - 0.95 * Math.pow(k, 0.45)), lerp(y1 + 1, y0 - 2, k * k * 0.5 + k * 0.5), u, [0, 0, 1]]); } strip(pts, (k) => w * (0.7 + 0.5 * k), 1, str); };
    for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) fall(392 + i * 44 + sd * 9, sd, 20, 1); for (let i = 0; i < 13; i++) fall(860 + i * 142 + 40 * rnd(i), i % 2 ? 1 : -1, 9 + 9 * rnd(i + 4), 0.95); for (const [u, sd] of [[2835, 1], [3265, -1], [3650, 1], [3720, -1], [3860, 1], [4060, -1], [4610, 1], [4925, -1], [4990, 1]]) fall(u, sd, 9, 0.9);
    { const u = 5625, a = this.over.reduce((m, p) => (Math.abs(p[2] - u) < Math.abs(m[2] - u) ? p : m)), y0 = floor(u); const pts = []; for (let i = 0; i <= 12; i++) pts.push([a[0], lerp(a[1] - 3, y0, i / 12), u + 10 * Math.sqrt(i / 12), [1, 0, 0]]); strip(pts, (k) => 21 + 9 * k, 1, 0.85); this.curtain = [u + 6, a[0], a[1]]; }
    // the water off both edges of the climb, falling away into the dark
    for (let i = 0; i < 16; i++) for (const sd of [-1, 1]) { const u = 10450 + i * 96, y = floor(u) + curl(u), pts = []; for (let j = 0; j <= 9; j++) { const k = j / 9; pts.push([mid(u) + sd * (half(u) + 2 + 26 * Math.sqrt(k)), y - 330 * k * k - 30 * k, u, [0, 0, 1]]); } strip(pts, 50, 1, 0.8); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 4)); g.setAttribute('aN', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); if (this.wet) { this.wet.geometry.dispose(); this.wet.geometry = g; } else this.wet = this.put(new THREE.Mesh(g, this.wetM), 9);
    // the mist: at the foot of the falls, along the ravine, under the bearers and the high river, on the giant's lake
    const Z = this.banks = [], bank = (u, x, y, r, k, sq = 0.5) => Z.push({ u, x, y, r, k, sq, q: rnd(Z.length + 0.5) }); for (let i = 0; i < 10; i++) bank(640 + i * 26, mid(700) + (rnd(i) - 0.5) * 190, -236 + 40 * rnd(i + 5), 70 + 50 * rnd(i + 9), 0.42); for (let u = 980; u < 2700; u += 150) bank(u, mid(u) + (rnd(u) - 0.5) * 120, floor(u) + 24, 80, 0.20); for (let u = 2760; u < 5000; u += 125) bank(u, mid(u) + (rnd(u) - 0.5) * 60, floor(u) + 16 + 60 * rnd(u + 1), 66, 0.18); for (let u = 5050; u < 6500; u += 95) bank(u, mid(u) + (rnd(u) < 0.5 ? -1 : 1) * (70 + 60 * rnd(u + 2)), floor(u) + 30, 110, 0.26);
    for (let u = 6480; u < 7800; u += 90) for (const sd of [-1, 1]) bank(u, mid(u) + sd * (120 + 220 * rnd(u + sd)), floor(u) - 130 - 50 * rnd(u), 210, 0.42, 0.42); for (let u = 9400; u < 10400; u += 95) for (const sd of [-1, 1]) bank(u, mid(u) + sd * (240 + 260 * rnd(u + sd)), -858, 190, 0.26, 0.24); for (let u = 10500; u < 12000; u += 105) for (const sd of [-1, 1]) bank(u, mid(u) + sd * (230 + 220 * rnd(u + sd)), floor(u) - 170, 230, 0.36, 0.5); Z.sort((a, b) => a.u - b.u);
  }
  // before the sky is painted: the light of the stretch you are in
  tone(cu, on) { if (on <= 0.001) return; const U = this.V.U, l = lightAt(cu), t = this._c ||= new V3(), mix = (n, v) => U[n].value.lerp(t.fromArray(v), on); mix('uHor', l[0]); mix('uMid', l[1]); mix('uZen', l[2]); mix('uAmb', l[3]); mix('uSunC', l[4]); this.own.uRvC.value.fromArray(l[5]); this.own.uWmC.value.fromArray(l[6]); U.uFog.value = lerp(U.uFog.value, l[7], on); }
  lands(on) { this.rings ||= this.V.scene.children.filter((m) => m.material?.uniforms?.uCell); for (const m of this.rings) m.visible = on; }
  off() { if (!this.on) return; this.on = false; for (const m of this.ms || []) m.visible = false; this.lands(true); this.O.uSoHole.value.set(1e9, 1e9); }
  place(k, M, li, ck, q, sh) { const o = this.kit[k]; if (!o || o.i >= o.n) return; const i = o.i++; o.m.setMatrixAt(i, M); o.ig.array.set([li, ck, q, sh], i * 4); }
  // x y u, how big, turned
  at(x, y, u, s, Q) { return this.M.compose(this.p3.set(x, y, -(u + this.off0)), Q, Array.isArray(s) ? this.s3.fromArray(s) : this.s3.setScalar(s)); }
  turn(x, y, z, o = 'YXZ') { return this.q.setFromEuler(this.e.set(x, y, z, o)); }
  update(cu, cam, dt, T) {
    this.make(); this.table(); const V = this.V, O = this.O, w = this.own, R = this.run; this.on = true; this.off0 = L.a - V.O; O.uSoA.value.set(this.off0, 1, L.ring.length, 0); O.uSoHole.value.set(this.off0 + U0, this.off0 + U1); for (let i = 0; i < 6; i++) { const r = L.ring[i], q = O.uSoRg.value[i]; if (r) q.set(r.x, r.u, r.r, r.h); else q.w = 0; }
    this.fl = (this.fl + dt * 74) % 1e6; w.uFl.value = this.fl; w.uBase.value = Math.max(U0 - 0.01, Math.floor((cu - 70) / 40) * 40); this.lands(cu < U0 + 60 || cu > U1 - 420 && cam.y > -34 || cu > U1 - 30);
    for (const m of this.ms) m.visible = true; for (const k in this.kit) this.kit[k].i = 0;
    // cracks: where stone is about to go
    { const C = w.uCk.value; let n = 0; for (const o of R.slabs) if (o.gl > 0.02 && Math.abs(o.u - cu) < 1500 && n < 6) C[n++].set(o.u, o.sd, 34, o.gl); if (cu > 3000 && cu < TILE.u1 + 200) C[n++].set((TILE.u0 + TILE.u1) / 2, 0, 230, 0.55 + 0.25 * Math.sin(T * 7)); for (; n < 8; n++) C[n].w = 0; }
    const Q = [0.5, 0.75, 1][V.q ?? 2] ?? 1, near = (u, a = 160, b = 3600) => u > cu - a && u < cu + b * Math.max(0.7, Q); // slower machines see less far
    for (const o of this.still) { if (o.u < cu - 220) continue; if (o.u > cu + (o.k === 'house' ? 2600 : o.k === 'bearer' ? 3600 : 4600) * Q) { if (o.u > cu + 4600 * Q) break; continue; } if (o.w) { const a = o.w * T + o.q * TAU; this.place(o.k, this.at(o.x + Math.cos(a) * o.off, o.y + Math.sin(a * 0.7) * 12, o.u, o.s, this.turn(Math.sin(a * 0.5) * 0.5, o.ay + a, Math.sin(a * 0.9) * 1.2)), o.li, 0, o.q, o.sh); } else this.place(o.k, this.at(o.x, o.y + (o.k === 'bearer' ? Math.sin(T * 0.55 + o.q * 9) * 0.35 * o.s[0] * 0.2 : 0), o.u, o.s, o.quat), o.li, 0, o.q, o.sh); }
    for (const o of R.slabs) if (near(o.u)) { const b = R.slabBox(o), a = Math.atan2(b.a[0][1], b.a[0][0]); this.place('slab', this.at(b.c[0], b.c[1], o.u, [b.h[0] / 50, SLAB.th / 5, SLAB.dp / 11], this.turn(0, 0, a)), 0.15 + o.gl, o.gl, o.q, 0); }
    if (near((TILE.u0 + TILE.u1) / 2, 420)) for (const o of R.tiles) { if (o.st === 2 && o.t > 3) continue; const hw = half(o.u) / 3, y = lerp(TILE.y0, TILE.y1, (o.u - TILE.u0) / (TILE.u1 - TILE.u0)); this.place('tile', this.at(mid(o.u) + (o.j - 1) * hw * 2, y + o.y - 1.0, o.u, [hw * 0.985, 7, TILE.len / 2 * 0.985], this.turn(o.rx, 0, o.rz)), 0.2, 0.35 + 0.65 * (o.st === 1 ? 1 : 0), o.q, 0); }
    for (const o of R.bridges) if (near(o.u)) { const w0 = half(o.u) + wallW(o.u) * 0.5, sx = w0 * 2 / 7; for (const q of o.parts) { if (q.w && q.y + o.y < floor(o.u) - 40) continue; const x = (q.i - 3) * sx, ar = 9 * (1 - (q.i - 3) * (q.i - 3) / 9); this.place('span', this.at(o.x + x, o.y + ar + q.y, o.u, [sx / 18, 1.2, 1.2], this.turn(q.r * 0.7, q.r * 0.3, q.r)), 0.5, o.st && q.v > 0 ? 0.8 : 0, q.i * 0.13, 0); } }
    for (const o of R.teeth) if (near(o.u)) { const m = mid(o.u), y = floor(o.u) + 40; for (const sd of [-1, 1]) this.place('tooth', this.at(m + sd * o.g, y, o.u, 1, this.turn(0, sd > 0 ? Math.PI : 0, 0)), 0.3, 0.25 + 0.5 * (1 - (o.g - GAP) / 13), o.ph, 0); }
    for (const o of R.frames) if (near(o.u)) this.place(o.n === 3 ? 'frame3' : 'frame4', this.at(o.x, o.y, o.u, 1, this.turn(0, 0, o.a - (o.n === 3 ? Math.PI / 6 : 0))), 0.85, 0, o.ph, 0);
    for (const o of R.doors) if (near(o.u)) for (const sd of [-1, 1]) this.place('door', this.at(o.x + o.c + sd * DOOR.gap, o.y - 3, o.u, [sd, 1, 1], this.turn(0, 0, 0)), 1.0, 0, 0.3, 0);
    for (const o of R.bells) if (near(o.u)) { const s = BELL.r / 9; this.place('bell', this.at(o.x - Math.sin(o.a) * 0, o.y - 7, o.u, s, this.turn(0, 0, o.a)), 0.9, 0, 0.2, 0); this.place('chain', this.at(o.x + -Math.sin(o.a) * 11, o.y + 11 * Math.cos(o.a), o.u, [2.2, BELL.rope - 8, 2.2], this.turn(0, 0, o.a)), 0.2, 0, 0.4, 0); }
    for (const o of R.hands) if (near(o.u, 260, 2600)) this.place('spiral', this.at(o.x, o.y, o.u, [o.k * o.sd, o.k, o.k], this.turn(0, 0, 0)), o.gl, o.cl, o.q, o.bk);
    if (near(RIDE.u, 420, 2600)) { const M = this.at(mid(RIDE.u) + RIDE.x, floor(RIDE.u) + RIDE.y, RIDE.u, RIDE.k, this.q.setFromRotationMatrix((this.m2 ||= new THREE.Matrix4()).makeBasis(new V3(Math.cos(RQ[1]), 0, -Math.sin(RQ[1])), new V3(-Math.sin(RQ[1]), 0, -Math.cos(RQ[1])), new V3(0, 1, 0)))); this.place('spiral', M, R.palm.gl, -1, 0.7, 1); }
    for (const k in this.kit) { const o = this.kit[k]; o.m.count = o.i; o.m.visible = o.i > 0; o.m.instanceMatrix.needsUpdate = o.ig.needsUpdate = true; }
    { let n = 0; const A = this.mP.array, B = this.mK.array, lim = [30, 60, this.mn][V.q ?? 2]; for (const o of this.banks) { if (o.u < cu - 20) continue; if (o.u > cu + 2600 || n >= lim) break; A.set([o.x, o.y, o.u, o.r], n * 4); B.set([o.k, o.sq, o.q, 0], n * 4); n++; } this.mist.geometry.instanceCount = n; this.mist.visible = n > 0; this.mP.needsUpdate = this.mK.needsUpdate = true; }
  }
}
