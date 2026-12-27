// The wolf at the end of Cinder, drawn: his hide, his rings and chains, his gate, and everything he throws at you.
// The fight itself is wolf.js, his body and how it moves is wolfbody.js, what he does to the world round him is wardfx.js.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
import { WolfFx } from './wardfx.js';
import { SoulGate } from './soulgate.js';
import { WolfRig, stance, REST, BI, HEAD as HD, hideSteps, buildCoat, buildHard } from './wolfbody.js';
import { Warden, WARD, K, RING } from './wolf.js';
export { Warden, WARD };
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ex = (dt, r) => 1 - Math.exp(-dt * r), rnd = (a, b) => a + (b - a) * Math.random();

// ---------- his hide. One mesh: the skin, and the hard parts riding their bones. aK: kind, which head, how far along a horn
const WVS = `uniform float uTime,uStir,uBr,uShed; varying float vS; attribute vec3 aR,aK; varying vec3 vP,vN,vR,vK;
#include <skinning_pars_vertex>
void main(){ vec3 objectNormal=normal; vec3 transformed=position; vS=0.; { float rb=exp(-pow((aR.z-14.)/46.,2.))*smoothstep(52.,72.,aR.y)*smoothstep(128.,100.,aR.y); transformed+=vec3(normal.x,normal.y*.5,normal.z*.2)*rb*uBr; } if(aK.x>6.5){ float w=aK.z*aK.z*uStir; transformed+=normal*w*(.6+1.6*sin(uTime*(2.1+aK.y*1.7)+aK.y*40.+position.z*.05))+vec3(0.,0.,-1.)*w*.8; vS=smoothstep(aK.y*.72,aK.y*.72+.28,uShed); if(vS>0.){ float a=aK.y*91.; transformed+=normal*vS*34.+vec3(sin(a)*46.+sin(uTime*1.7+a)*14.,190.*vS+20.,cos(a*1.3)*46.+cos(uTime*1.3+a)*14.)*vS; } }
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 q=modelMatrix*vec4(transformed,1.); vP=q.xyz; vN=normalize(mat3(modelMatrix)*objectNormal); vR=aR; vK=aK; gl_Position=projectionMatrix*viewMatrix*q; }`;
// the hide is cooled lava: black plates each tilted its own way, the seams between them glowing from inside. uHeat how hot, uCrack how wide the seams
// have opened (wider with every ring you break). The chest is a furnace seen through the ribs. uLv: the lava he sinks into at the end
const WFS = `${HEAD}uniform vec3 uEye,uMaw,uCw; uniform float uHeat,uCrack,uHit,uCore,uLife,uTaut,uLv,uBurn,uShed,uFury; varying float vS; varying vec3 vP,vN,vR,vK;
vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
vec2 cells(vec3 p, out vec3 rnd){ vec3 i=floor(p), f=fract(p); float d1=8., d2=8.; rnd=vec3(0.); for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 g=vec3(float(x),float(y),float(z)), o=h3(i+g), r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; rnd=o; } else if(d<d2) d2=d; } return vec2(sqrt(d2)-sqrt(d1), sqrt(d1)); }
void main(){ if(vP.y<uLv||vS>.97) discard;
  float k=floor(vK.x+.5), sh=0.; if(uShed>0.&&k<6.5){ sh=tx(vR.xy*.021+vR.zx*.013).r*.8+tx(vR.zy*.06).g*.2-uShed*1.15; if(sh<0.) discard; sh=smoothstep(.10,0.,sh); }
  float hd=vK.y, q=vK.z; vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N;
  float eb=hd<-.5?0.:hd<.5?uEye.x:hd<1.5?uEye.y:uEye.z, mw=hd<-.5?0.:hd<.5?uMaw.x:hd<1.5?uMaw.y:uMaw.z; vec3 R=vR, al=vec3(.03), em=vec3(0.); float sp=60., gl=.5, me=0., rim=1.;
  if(k<.5){ vec3 rr; vec2 c=cells(R*vec3(.15,.15,.12), rr); float e=c.x, fw=fwidth(e)+.002;
    float hot=(1.-smoothstep(84.,104.,R.z)*smoothstep(96.,106.,R.y))*(.35+.5*smoothstep(60.,20.,R.y)), w=mix(.014,.05,uCrack), seam=(1.-smoothstep(w-fw,w+fw,e))*mix(1.,min(1.,w*3.),smoothstep(.06,.3,fw));
    N=normalize(N+(rr-.5)*.3*(1.-seam)); al=vec3(.020,.018,.021)*(.7+.6*rr.x); gl=.4+.3*rr.y; sp=30.+50.*rr.z;
    em=vec3(1.7,.34,.04)*seam*hot*uHeat*(.6+.4*sin(uTime*1.6+R.y*.05+R.z*.031+rr.x*6.)); }
  else if(k>6.5){ float id=vK.y, n=tx(vec2(R.z*.006+id*.05,R.y*.008-uTime*.05)).r; al=vec3(.024,.022,.027)*(.45+1.1*id)*(.7+.5*q); gl=.55+.6*id; sp=16.+26.*fract(id*7.3); // a blade of his coat: black glass, embers down between the roots, more of them with every ring you break
    em=vec3(1.9,.34,.035)*pow(1.-q,5.)*smoothstep(.62-.34*uCrack,.9,n)*uHeat*(.25+1.*uCrack);
    float up=smoothstep(92.,128.,R.y+N.y*10.)*(.35+.65*smoothstep(30.,8.,abs(R.x)-max(0.,R.z-50.)*.7)), fl=tx(vec2(R.z*.012+id*.11,q*.35-uTime*.9+id)).r*.65+tx(vec2(R.x*.02+id*.3,q*.6-uTime*1.7)).g*.35; em+=mix(vec3(2.1,.34,.03),vec3(3.2,1.3,.22),smoothstep(.66,.88,fl))*smoothstep(.62,.86,fl+.22*q)*smoothstep(.1,.6,q)*up*uFury*.8; em+=vec3(1.9,.42,.045)*(vS*.9+smoothstep(0.,.05,vS)*.45); }
  else if(k<1.5){ al=mix(vec3(.07,.062,.066),vec3(.15,.13,.13),q)*(.8+.2*sin(q*70.)); gl=.8; sp=40.; me=.35; em=vec3(1.5,.3,.04)*smoothstep(.16,0.,q)*uHeat*.4*(.3+.7*eb); }
  else if(k<2.5){ if(hd>-.5){ al=vec3(.66,.58,.48); gl=.8; sp=70.; em=vec3(1.4,.3,.05)*mw*.25; } else { al=mix(vec3(.05,.045,.05),vec3(.42,.38,.37),smoothstep(.05,.7,q)); gl=.9; sp=50.; me=.3; } }
  else if(k<3.5){ float f=pow(max(dot(N,V),0.),2.); em=mix(vec3(2.4,.42,.04),vec3(3.,1.5,.35),f)*eb; al=vec3(.02); gl=1.6; sp=300.; rim=0.; }
  else if(k<4.5){ al=vec3(.075,.068,.068); gl=.8; sp=55.; me=.85; em=vec3(2.4,.5,.07)*(uTaut*.55+.06); }
  else if(k<5.5){ al=mix(vec3(.03,.027,.03),vec3(.12,.105,.105),q); gl=.9; sp=60.; me=.3; }
  else { float n=tx(vec2(R.x*.07+uTime*.3,R.z*.05-uTime*.9)).r; em=mix(vec3(1.6,.22,.04),vec3(3.6,1.6,.4),n)*(.10+1.5*mw); al=vec3(.05,.01,.01); rim=0.; }
  // his light. A cold light high on one side draws the shape of him, the lava lifts his underside a little, and a thin hot edge cuts him out of the sky
  float hb=smoothstep(-.35,.6,N.y); vec3 Lk=normalize(vec3(-.55,.72,.42)), H=normalize(Lk+V); float dk=max(dot(N,Lk),0.), du=max(-N.y,0.);
  vec3 c=al*(vec3(1.25,1.2,1.45)*dk+vec3(1.,.30,.08)*(du*1.3+.10)+vec3(.20,.17,.22)*hb);
  c+=vec3(.62,.60,.78)*pow(max(dot(N,H),0.),sp)*gl*mix(.16,.45,me);
  vec3 Lb=uCw-vP; float db=length(Lb); Lb/=db; float mL=max(uMaw.x,max(uMaw.y,uMaw.z)); c+=al*max(dot(N,Lb),0.)*vec3(2.6,.7,.14)*2.4*mL*2600./(db*db+2600.); // the fire in his mouths, on his own chest
  float fr=pow(1.-max(dot(N,V),0.),k>6.5?5.5:4.); c+=vec3(1.5,.30,.045)*fr*rim*(.35+.65*uLife)*(.35+.65*hb+.5*smoothstep(60.,20.,vR.y));
  em+=vec3(3.,1.1,.2)*sh;
  float lv=1.-smoothstep(0.,7.,vP.y-uLv); c=mix(c,vec3(2.2,.6,.06),lv*step(-1e4,uLv)); c+=em*(1.-uBurn*.6)+vec3(2.6,.9,.25)*uHit*.5*fr+vec3(1.5,.22,.015)*uBurn*smoothstep(.60,.86,tx(vec2(R.z*.021+R.x*.023,R.y*.022-uTime*.16)).r)*.35;
  gl_FragColor=vec4(fogged(c,rp*.13,vP.y+260.),0.); }`;
// the rings: spiked iron, glowing on the inside of the ring and at the points. aG: how much of the glow a point gets
const RVS = `attribute float aG; varying vec3 vP,vN; varying float vG; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vN=normalize(mat3(modelMatrix)*normal); vG=aG; gl_Position=projectionMatrix*viewMatrix*q; }`;
const RFS = `${HEAD}uniform float uK,uB; varying vec3 vP,vN; varying float vG; void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 Lk=normalize(vec3(-.35,.8,.5));
  float n=tx(vP.xy*.05+vec2(uTime*.2,-uTime*.6)).r; vec3 al=vec3(.07,.062,.06)*(.8+.4*n);
  vec3 c=al*(vec3(.6,.62,.75)*max(dot(N,Lk),0.)+uAmb*.6+vec3(1.,.4,.12)*max(-N.y,0.)*1.2)+vec3(.8,.75,.7)*pow(max(dot(N,normalize(Lk+V)),0.),40.)*.25;
  c+=vec3(2.8,.65,.09)*vG*uK*(.55+.45*n)*(1.+uB)+vec3(3.4,1.6,.5)*pow(vG,4.)*uK*.6*(1.+uB); c+=vec3(1.,.35,.1)*pow(1.-max(dot(N,V),0.),3.)*.4*uK; gl_FragColor=vec4(fogged(c,rp*.5,vP.y+40.),0.); }`;
// the chains: links in a row, glowing where they are pulled tight
const CVS = `attribute float iU,iT; varying vec3 vP,vN; varying float vU,vT; void main(){ vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); vP=q.xyz; vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal; vU=iU; vT=iT; gl_Position=projectionMatrix*viewMatrix*q; }`;
const CFS = `${HEAD}varying vec3 vP,vN; varying float vU,vT; void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 Lk=normalize(vec3(-.35,.8,.5)); vec3 c=vec3(.09,.085,.085)*(vec3(.6,.65,.8)*max(dot(N,Lk),0.)+uAmb*.6+vec3(1.,.4,.12)*max(-N.y,0.)*1.1)+vec3(.8,.8,.85)*pow(max(dot(N,normalize(Lk+V)),0.),50.)*.45;
  float pul=smoothstep(.5,1.,.5+.5*sin(vU*60.-uTime*9.)); c+=vec3(2.6,.55,.07)*vT*(.35+.9*pul)+vec3(.9,.18,.03)*.1; c+=vec3(1.,.4,.15)*pow(1.-max(dot(N,V),0.),3.)*.25; gl_FragColor=vec4(fogged(c,rp*.55,vP.y+30.),0.); }`;
// a ball of fire
const FVS = `varying vec3 vP,vN,vO; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vN=mat3(modelMatrix)*normal; vO=position; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FFS = `${HEAD}varying vec3 vP,vN,vO; void main(){ vec3 o=normalize(vO); float nv=abs(dot(normalize(vN),normalize(cameraPosition-vP))); float n=tx(vec2(atan(o.z,o.x)*.3+uTime*.4,o.y*.5-uTime*.9)).r*.6+tx(vec2(atan(o.x,o.y)*.5-uTime*.3,o.z*.7+uTime*.6)).g*.4; vec3 c=mix(vec3(1.5,.17,.01),vec3(2.3,1.05,.22),pow(nv,1.5)*.6+n*.45)*(.55+.7*n)*mix(1.,.25,smoothstep(.62,.5,n)*smoothstep(1.,.5,nv)); gl_FragColor=vec4(c,0.); }`;
// soft light, drawn flat to the camera and added on top
const LVS = `attribute vec4 iA,iC; varying vec4 vC; varying vec2 vU; varying float vF; uniform float uFog; void main(){ vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 p=iA.xyz+(r*position.x+u*position.y)*iA.w; vU=position.xy; vC=iC; float D=distance(iA.xyz,cameraPosition); vF=exp(-pow(D*uFog,1.35)*.8); vec4 v=viewMatrix*vec4(p,1.); v.z+=iA.w*.5; gl_Position=projectionMatrix*v; }`;
const LFS = `varying vec4 vC; varying vec2 vU; varying float vF; void main(){ float d=length(vU); if(d>1.) discard; float a=vC.w>.5?exp(-d*d*9.)*1.6+exp(-d*3.)*.25:exp(-d*d*4.)*(1.-d); gl_FragColor=vec4(vC.rgb*a*vF,0.); }`;
// warnings on the ground, laid over the land. uM: x, z, half width, half length. uS: kind (0 ring where a fire ball lands, 1 the fire's patch, 2 the chain's line, 3 his shadow), how near, on, fade
const MVS = `${HEAD}uniform vec4 uM,uS; varying vec2 vU; varying vec3 vP; void main(){ vU=position.xy; float x=uM.x+vU.x*uM.z*1.25, z=uM.y+vU.y*uM.w*1.25; float g=land(vec2(x,-z)).x; float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+1.4+clamp((D-60.)*.02,0.,14.),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const MFS = `${HEAD}uniform vec4 uM,uS; varying vec2 vU; varying vec3 vP; void main(){ vec2 u=vU*1.25; float r=length(u), k=uS.x, pr=clamp(uS.y,0.,1.), on=uS.z, t=uTime, n=tx(vP.xz*.02+vec2(t*.1,-t*.2)).r, sh=0.; vec3 c=vec3(0.);
  if(k<.5){ float ring=exp(-pow((r-1.)*14.,2.)), fill=step(r,1.)*smoothstep(1.-pr,1.-pr+.06,r)*.35, dot2=exp(-r*r*60.); c=vec3(2.8,.7,.1)*(ring*(.7+.6*pr)+fill+dot2*pr)*(.85+.3*sin(t*14.)); sh=step(r,1.)*.18*pr; }
  else if(k<1.5){ float e=smoothstep(1.,.85,r), edge=exp(-pow((r-1.)*10.,2.)); float n2=tx(vP.xz*.027+vec2(0.,-t*.4)).r*.6+tx(vP.xz*.08+vec2(t*.2,-t*.7)).g*.4; c=vec3(2.,.32,.03)*(edge*(.5+.8*pr)+e*(.04+.2*pr)*(.4+n))+mix(vec3(1.,.09,.006),vec3(1.9,.6,.07),smoothstep(.5,.72,n2))*e*on*smoothstep(.34,.56,n2); sh=e*(.3+.4*on); }
  else if(k<2.5){ float x=abs(u.x), y=abs(u.y), e=smoothstep(1.,.75,x)*smoothstep(1.,.97,y), dash=smoothstep(.35,.5,fract(vU.y*uM.w*.03-x*.35+t*2.2))*smoothstep(.75,.6,fract(vU.y*uM.w*.03-x*.35+t*2.2)), ln=exp(-pow((x-.72)*11.,2.))*smoothstep(1.,.97,y), n2=tx(vP.xz*.031+vec2(0.,-t*.35)).r*.6+tx(vP.xz*.083+vec2(t*.2,-t*.6)).g*.4; c=vec3(2.2,.36,.03)*(ln*(.35+.9*pr)+e*dash*(.10+.30*pr)*(1.-on))+mix(vec3(1.,.09,.006),vec3(1.8,.55,.06),smoothstep(.5,.72,n2))*e*on*smoothstep(.36,.56,n2); sh=e*(.35+.35*on); }
  else { float e=smoothstep(1.,.86,r), edge=exp(-pow((r-1.)*16.,2.)); sh=e*(.25+.55*pr); c=vec3(2.6,.5,.07)*edge*(.6+.8*pr)*(.8+.2*sin(t*10.)); }
  float D=length(vP-cameraPosition), f=exp(-pow(D*uFog,1.35)*.8); gl_FragColor=vec4(c*f*uS.w,sh*f*uS.w); }`;
// the fire he breathes: a tube from his mouth to the ground, widening, rolling with flame. uA mouth, uB where it lands, uC its bend, how wide at the end, time, how strong
const BVS = `uniform vec3 uA,uB; uniform vec4 uC; varying vec2 vU; varying vec3 vP; void main(){ float u=position.y, a=atan(position.x,position.z); vec3 m=(uA+uB)*.5+vec3(0.,uC.x,0.); vec3 c=mix(mix(uA,m,u),mix(m,uB,u),u); float r=mix(4.,uC.y,pow(u,1.2))*(1.+.18*sin(a*3.+u*14.-uC.z*9.)); vec3 d=normalize(mix(m-uA,uB-m,u)), s=normalize(cross(d,vec3(0.,1.,0.))+vec3(1e-4)), w=cross(s,d); vP=c+(s*sin(a)+w*cos(a))*r; vU=vec2(a*.159+.5,u); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const BFS = `${HEAD}uniform vec4 uC; varying vec2 vU; varying vec3 vP; void main(){ float n=tx(vec2(vU.x*3.,vU.y*2.2-uTime*3.2)).r*.6+tx(vec2(vU.x*7.+.3,vU.y*4.-uTime*5.)).g*.4; float a=smoothstep(.28,.75,n+.25*(1.-vU.y))*uC.w; vec3 c=mix(vec3(1.3,.15,.01),vec3(2.2,.8,.11),smoothstep(.55,.9,n))*a*smoothstep(4.,60.,length(vP-cameraPosition)); float D=length(vP-cameraPosition); gl_FragColor=vec4(c*exp(-pow(D*uFog,1.35)*.7),0.); }`;
// the lava his paws send at you: a sheet with a rolling front (uF: x, from, front, half width. uG: age, how hot, how tall, length), and a wall of fire along its front
const DVS = `${HEAD}uniform vec4 uF,uG; varying vec3 vP; varying vec2 vU; varying float vD,vR; void main(){ float u=position.x, v=position.y, z=mix(uF.y,uF.z,v), w=uF.w*(.25+.75*smoothstep(0.,.4,v))*(1.+.06*sin(v*31.+uG.x*1.3)); float x=uF.x+u*w; float g=land(vec2(x,-z)).x; float dF=(1.-v)*uG.w; float th=1.8+uG.z*exp(-dF/20.)*smoothstep(0.,5.,dF)*(1.-pow(abs(u),6.)); float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+th*uG.y+.9+clamp((D-80.)*.03,0.,26.),z); vU=vec2(u,v); vD=dF; vR=v*uG.w; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const DFS = `${HEAD}uniform vec4 uF,uG; varying vec3 vP; varying vec2 vU; varying float vD,vR; void main(){ float e=tx(vec2(vP.x*.013,vR*.011)).r; if(abs(vU.x)>.80+.2*e) discard; if(e*.9+.1<1.-uG.y) discard;
  vec2 q=vec2(vP.x*.020,vR*.018-uTime*.55); float n=tx(q).r*.6+tx(q*2.3+.3).g*.4, cr=smoothstep(.40,.62,n), front=exp(-vD/24.), heat=clamp(front*1.2+.35+.3*(1.-vU.y),0.,1.5)*uG.y;
  vec3 hot=mix(vec3(1.7,.24,.02),vec3(2.6,1.05,.16),front*.8+(1.-cr)*.3), crust=vec3(.06,.025,.02)*(uSunC*.3+uAmb*.8)+vec3(.9,.15,.02)*.2; vec3 c=mix(hot*heat,crust,cr*(1.-front*.9)*smoothstep(.2,1.,uG.y+.3)); c+=vec3(2.2,.9,.16)*exp(-vD/5.)*.5*uG.y;
  gl_FragColor=vec4(fogged(c,(vP-cameraPosition)*.6,vP.y+30.),0.); }`;
const WVS2 = `${HEAD}uniform vec4 uF,uG; varying vec2 vU; varying vec3 vP; void main(){ float u=position.x, v=position.y, x=uF.x+u*uF.w*(1.+.04*sin(u*20.+uG.x)), z=uF.z+sin(u*9.+uG.x*2.)*4.; float g=land(vec2(x,-z)).x, H=uG.z*5.2*(1.-pow(abs(u),4.))*(.7+.3*sin(u*13.+uG.x*3.)); vP=vec3(x,g+v*H,z); vU=vec2(u,v); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const WFS2 = `${HEAD}uniform vec4 uF,uG; varying vec2 vU; varying vec3 vP; void main(){ vec2 q=vec2(vP.x*.028,vU.y*1.1-uTime*1.7); float n=tx(q).r*.6+tx(q*2.1+.5).g*.4, a=smoothstep(.15+vU.y*.75,.85,n+.3*(1.-vU.y))*(1.-vU.y)*(1.-abs(vU.x))*uG.y; vec3 c=mix(vec3(1.7,.22,.015),vec3(2.5,1.,.16),(1.-vU.y)*n)*a; float D=length(vP-cameraPosition); gl_FragColor=vec4(c*exp(-pow(D*uFog,1.35)*.8),0.); }`;
// the lava the ground opens into under him when he is beaten. uP: x, z, radius, how open
const PVS = `${HEAD}uniform vec4 uP; uniform float uY; varying vec2 vU; varying vec3 vP; void main(){ vU=position.xy; float x=uP.x+vU.x*uP.z, z=uP.y+vU.y*uP.z, g=land(vec2(x,-z)).x; vP=vec3(x,mix(g+1.5,uY,smoothstep(1.,.75,length(vU))),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const PFS = `${HEAD}uniform vec4 uP; varying vec2 vU; varying vec3 vP; void main(){ float r=length(vU); if(r>1.) discard; vec2 q=vP.xz*.012+vec2(uTime*.03,-uTime*.05); float n=tx(q).r*.6+tx(q*2.7+.2).g*.4, cr=smoothstep(.45,.65,n); vec3 c=mix(vec3(2.1,.55,.06)*(.7+.6*n),vec3(.05,.014,.01),cr*.9)*uP.w+vec3(2.1,.5,.05)*exp(-pow((r-.86)*9.,2.))*uP.w; gl_FragColor=vec4(fogged(c,(vP-cameraPosition)*.5,vP.y+30.),0.); }`;
// the gate's bars
const GVS = `uniform float uLift; varying vec3 vP,vN,vO; void main(){ vec3 p=position; p.y+=uLift*272.; vO=p; vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*q; }`;
const GFS = `${HEAD}uniform float uHot; varying vec3 vP,vN,vO; void main(){ vec2 o=vO.xy; float R=163.; if(o.y<-R*.5||dot(o,vec2(.866,.5))>R*.5||dot(o,vec2(-.866,.5))>R*.5) discard;
  vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.); vec3 al=vec3(.10,.092,.09)*(.75+.5*tx(o*.031+vO.z*.1).r), Lk=normalize(vec3(-.4,.78,.48));
  vec3 c=al*(vec3(.66,.66,.8)*max(dot(N,Lk),0.)*.9+uAmb*.6+uSunC*max(dot(N,uSun),0.)*.25+vec3(1.,.4,.12)*max(-N.y,0.)*.7)+vec3(.66,.66,.8)*pow(max(dot(N,normalize(Lk+V)),0.),40.)*.35;
  float b=o.y+R*.5, heat=(exp(-b/26.)+.22*exp(-b/110.))*uHot; c+=vec3(2.8,.6,.08)*heat*(.75+.25*sin(uTime*3.+o.x*.1)); c+=vec3(1.,.4,.15)*pow(1.-nv,3.)*.3; gl_FragColor=vec4(fogged(c,rp*.7,vP.y+30.),0.); }`;

const grid = (n, m = n) => { const P = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / m * 2 - 1, 0); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
// a spiked ring of iron, standing up, its hole facing along the way you fly. Radius R in metres
function ringGeo(R) { const parts = [new THREE.TorusGeometry(R, 3.6, 10, 40)]; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, c = new THREE.ConeGeometry(2.6, i % 2 ? 9 : 15, 5); c.translate(0, R + (i % 2 ? 7 : 10), 0); c.rotateZ(a); parts.push(c); }
  for (const s of [-1, 1]) parts.push(new THREE.CylinderGeometry(2.2, 3.4, 16, 6).rotateZ(s * 0.5).translate(s * (R * 0.72), -R * 0.86, 0)); parts.push(new THREE.TorusGeometry(4, 1.5, 6, 12).translate(0, R + 3, 0));
  const P = [], N = [], G = []; for (const g0 of parts) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); const r = Math.hypot(p[i], p[i + 1]) || 1; G.push(r < R + 3 ? clamp(-(n[i] * p[i] + n[i + 1] * p[i + 1]) / r, 0, 1) : clamp((r - R - 6) / 10, 0, 1)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(G, 1)); return g; }
const COLLAR = [0, 1, 2].map((i) => { const b = REST[BI[`na${i}`]], m = REST[BI[`nb${i}`]]; return b.clone().lerp(m, 0.42).add(new V3([-1, 0, 1][i] * 6, -17, 8)); }); // the loop under each collar a ring's chain is made fast to
const BACKRING = new V3(0, 120, -10);

export class WardenView {
  constructor(V, w) {
    this.V = V; this.w = w; const v = (value) => ({ value }), sc = V.scene, put = (m, o = 1) => { m.frustumCulled = false; m.renderOrder = o; sc.add(m); return m; }, add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, pre = { ...add, blendDst: THREE.OneMinusSrcAlphaFactor };
    this.add = add; this.made = false; this.o3 = new THREE.Object3D(); this.t3 = new V3(); this.t4 = new V3(); this.I = stance(); this.lit = [0, 0, 0]; this.mw = [0, 0, 0]; this.jw = [0, 0, 0];
    // the gate: bars across the triangle, and the block his own chain is fixed to
    const gp = []; for (let i = -10; i <= 10; i++) gp.push(new THREE.BoxGeometry(4.2, 280, 4.6).translate(i * 14.2, 50, 7)); for (const y of [-46, 24, 94, 164]) gp.push(new THREE.BoxGeometry(300, 4.6, 3.2).translate(0, y, 9.5)); for (let i = -10; i <= 10; i++) gp.push(new THREE.ConeGeometry(3.4, 14, 4).rotateX(Math.PI).translate(i * 14.2, -95, 7));
    const gg = new THREE.BufferGeometry(), pa = []; for (const g of gp) { const n = g.index ? g.toNonIndexed() : g; pa.push(...n.attributes.position.array); } gg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); gg.computeVertexNormals();
    this.gu = { uLift: v(1), uHot: v(0) }; this.grate = put(new THREE.Mesh(gg, V.mat(GVS, GFS, { side: THREE.DoubleSide }, this.gu)));
    this.ru = [0, 1, 2].map(() => ({ uK: v(1), uB: v(0) })); const rg = ringGeo(RING.R); this.rings = this.ru.map((u) => put(new THREE.Mesh(rg, V.mat(RVS, RFS, { side: THREE.DoubleSide }, u)))); this.stake = put(new THREE.Mesh(ringGeo(9), V.mat(RVS, RFS, { side: THREE.DoubleSide }, { uK: v(0.4), uB: v(0) })));
    // chains: three from his necks to the rings, one from his back to the gate
    const lk = new THREE.TorusGeometry(5.6, 1.9, 5, 10).scale(1.5, 1, 1).toNonIndexed(); lk.computeVertexNormals(); const NC = this.NC = 420; this.iu = new THREE.InstancedBufferAttribute(new Float32Array(NC), 1); this.it = new THREE.InstancedBufferAttribute(new Float32Array(NC), 1); lk.setAttribute('iU', this.iu); lk.setAttribute('iT', this.it); this.chain = put(new THREE.InstancedMesh(lk, V.mat(CVS, CFS, { side: THREE.DoubleSide }), NC)); this.chain.count = 0;
    this.balls = Array.from({ length: 6 }, () => { const o = put(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), V.mat(FVS, FFS))); o.visible = false; return o; });
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); this.la = new THREE.InstancedBufferAttribute(new Float32Array(72 * 4), 4).setUsage(THREE.DynamicDrawUsage); this.lc = new THREE.InstancedBufferAttribute(new Float32Array(72 * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.la); g.setAttribute('iC', this.lc); g.instanceCount = 0; this.lg = g; this.glow = put(new THREE.Mesh(g, V.mat(LVS, LFS, add)), 13); }
    this.markG = grid(30, 30); this.lineG = grid(8, 90); this.marks = Array.from({ length: 10 }, () => { const u = { uM: v(new THREE.Vector4()), uS: v(new THREE.Vector4()) }, m = put(new THREE.Mesh(this.markG, V.mat(MVS, MFS, { ...pre, side: THREE.DoubleSide }, u)), 11); m.visible = false; m.u = u; return m; });
    this.bu = { uA: v(new V3()), uB: v(new V3()), uC: v(new THREE.Vector4()) }; { const g = new THREE.CylinderGeometry(1, 1, 1, 18, 30, true); g.translate(0, 0.5, 0); this.breath = put(new THREE.Mesh(g, V.mat(BVS, BFS, { ...add, side: THREE.DoubleSide }, this.bu)), 12); this.breath.visible = false; this.jets = [0, 1, 2].map(() => { const u = { uA: v(new V3()), uB: v(new V3()), uC: v(new THREE.Vector4()) }, m = put(new THREE.Mesh(g, V.mat(BVS, BFS, { ...add, side: THREE.DoubleSide }, u)), 12); m.u = u; m.k = 0; m.visible = false; return m; }); }
    { const g = grid(40, 90), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, Math.pow((P.getY(i) + 1) / 2, 0.8)); this.du = { uF: v(new THREE.Vector4()), uG: v(new THREE.Vector4()) }; this.sheet = put(new THREE.Mesh(g, V.mat(DVS, DFS, { side: THREE.DoubleSide }, this.du))); this.sheet.visible = false; }
    { const g = grid(48, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, (P.getY(i) + 1) / 2); this.wall = put(new THREE.Mesh(g, V.mat(WVS2, WFS2, { ...add, side: THREE.DoubleSide }, this.du)), 12); this.wall.visible = false; }
    this.pu = { uP: v(new THREE.Vector4()), uY: v(0) }; this.pit = put(new THREE.Mesh(grid(36, 36), V.mat(PVS, PFS, { side: THREE.DoubleSide }, this.pu))); this.pit.visible = false;
    this.hide();
  }
  // his body is built the first time he is needed (a fraction of a second), not when the game starts
  make() { if (this.made) return; this.made = true; const V = this.V, v = (value) => ({ value }); if (!WolfRig.hide && this.gen) { let r; do r = this.gen.next(); while (!r.done); WolfRig.hide = r.value; }
    const u = this.u = { uEye: v(new V3()), uMaw: v(new V3()), uCw: v(new V3()), uHeat: v(0.6), uCrack: v(0), uHit: v(0), uCore: v(0.6), uLife: v(0.3), uTaut: v(0), uLv: v(-1e5), uBurn: v(0), uStir: v(1), uBr: v(0), uShed: v(0), uFury: v(0) };
    const m = V.mat(WVS, WFS, { side: THREE.DoubleSide }, u); this.rig = new WolfRig(m); this.root = new THREE.Group(); this.root.add(this.rig.mesh); V.scene.add(this.root); this.root.visible = false; this.rig.mesh.renderOrder = 1;
    this.rig.onStep = (k, p, f) => this.step(k, p, f);
    this.fx2 = new WolfFx(V, this.w, this.rig, this.add); this.sg = new SoulGate(V, this.w, this.rig, this.add); }
  hide() { for (const m of [this.grate, this.stake, this.chain, this.sheet, this.wall, this.pit, this.breath, ...this.jets, ...this.rings, ...this.balls, ...this.marks]) m.visible = false; if (this.root) this.root.visible = false; this.lg.instanceCount = 0; this.fx2?.hide(); this.sg?.hide(); }
  z(s) { return -(s - this.V.O); }
  // a paw comes down: dust and embers kicked up round it, and the ground takes the weight
  step(k, p, f) { const w = this.w; if (!this.rig || w.st === 'off' || w.st === 'sleep') return; const s = this.V.O - p.z, x = p.x, g = height(x, s); this.fx2.step(x, g, s, f); if (f > 0.6 && w.ev) w.ev('wd_step', { x, y: g, s, k: f }); void k; }
  // his hide takes a moment to build, so it is built a little each frame from when Cinder starts (wolf.js sets pre), a few milliseconds at a time
  prep() { if (WolfRig.hide) return this.prep2(); this.gen ||= hideSteps(); const t0 = performance.now(); let r; do r = this.gen.next(); while (!r.done && performance.now() - t0 < 3); if (r.done) WolfRig.hide = r.value; }
  prep2() { if (!WolfRig.coat) WolfRig.coat = buildCoat(WolfRig.hide); else if (!WolfRig.hard) WolfRig.hard = buildHard(); }
  update(st, dt) {
    const w = this.w, V = this.V; if (w.pre && !this.made) this.prep(); if (w.st === 'off' || !w.b) { if (this.vis) { this.hide(); this.vis = false; V.clearSky = false; } this.done = false; return; } this.make(); this.vis = true; V.clearSky = w.st !== 'sleep' && !w.done;
    if (w.done && !this.done) { V.maps.forEach((m) => { m.x = null; }); V.panFull = true; } this.done = w.done; if (w.see) V.ship.visible = false;
    const B = w.b, r = this.root, T = V.time, u = this.u; r.visible = true;
    // the cloud opens round him
    { const U = V.U, n = U.uHoleN.value | 0; if (n < 8) { U.uHole.value[n].set(B.x, B.s - V.O, 900, 1); U.uHoleN.value = n + 1; } }
    const sink = w.sink || 0; r.position.set(B.x, B.g + B.h - sink * 150 * K, this.z(B.s)); r.rotation.set(0, B.yaw, 0); r.scale.setScalar(K); r.updateMatrixWorld(true);
    this.pose(w, st.p, dt, T);
    // how hot he burns: the seams open wider with every ring you break, the hit flashes, and the heads that are left glow
    const life = w.life, eye = (i) => w.aw[i] * (1 - w.sl[i]) * (w.st === 'sleep' ? 0.05 + 0.03 * Math.sin(T * 1.3 + i) : 1) + 0.04;
    for (let i = 0; i < 3; i++) { this.lit[i] += ((w.heat[i] || 0) - this.lit[i]) * ex(dt, 8); w.heat[i] = Math.max(0, (w.heat[i] || 0) - dt * 1.2); this.mw[i] = Math.max(this.lit[i], this.jw[i] * 0.6) * (1 - w.sl[i] * 0.85); }
    u.uEye.value.set(eye(0), eye(1), eye(2)).multiplyScalar(1 + 0.8 * w.rage / 3); u.uMaw.value.set(...this.mw); u.uHeat.value = (0.25 + 0.75 * life) * (1 + 0.35 * w.rage) * (1 - 0.5 * sink); u.uCrack.value += (w.rage / 3 + 0.25 * (w.st === 'beaten' ? 1 : 0) - u.uCrack.value) * ex(dt, 1.2);
    u.uHit.value = w.hitT * w.hitT; u.uCore.value = (0.35 + 0.65 * life) * (0.85 + 0.15 * Math.sin(T * 4.7)) * (1 + 0.6 * this.lit.reduce((a, b) => a + b, 0) / 3); u.uLife.value = life; u.uTaut.value = w.taut; u.uBurn.value = w.st === 'beaten' ? ease(w.T / 2) : 0;
    u.uStir.value += ((B.air ? 5 : w.anim === 'roar' || w.anim === 'wake' ? 3 : 1) - u.uStir.value) * ex(dt, 4);
    { const f = w.st === 'fight' && w.stage === 2 ? 1 : w.st === 'beaten' ? 1 : w.st === 'fight' && w.stage === 1 ? 0.28 : 0; u.uFury.value += (f - u.uFury.value) * ex(dt, 1.4); this.brF = lerp(1.15, 2.6, w.rage / 3); this.brT = (this.brT || 0) + dt * (w.st === 'sleep' ? 0.8 : this.brF); const b = Math.sin(this.brT); u.uBr.value = (b > 0 ? Math.pow(b, 0.7) : b) * (w.st === 'sleep' ? 3 : 2.2 + 0.6 * w.rage); u.uShed.value = w.shed || 0; }
    u.uLv.value = w.pit > 0.05 && w.sink > 0.02 ? B.g - 6 : -1e5; this.rig.world('chest', this.t3.set(0, 76, 64), u.uCw.value);
    // the gate
    const po = V.po, G = w.gate; this.grate.visible = this.stake.visible = !!po; if (po) { this.grate.position.set(po.x, po.y + 62, this.z(po.s)); this.gu.uLift.value = 1 - G.bars; this.gu.uHot.value = 0.35 + 0.65 * G.bars; }
    const L = [];
    // the rings
    w.rings.forEach((o, i) => { const m = this.rings[i], ru = this.ru[i]; m.visible = o.on && o.up > 0.01; if (!m.visible) { if (o.burst) this.burst(o); return; } const cy = o.g + RING.H - (1 - ease(o.up)) * (RING.H + RING.R + 8); m.position.set(o.x, cy, this.z(o.s)); m.rotation.set(0, 0, Math.sin(T * 0.7 + i) * 0.03 + clamp(o.v / 900, -0.2, 0.2));
      const near = w.anim === 'brace' && w.rings.find((q) => q.on) === o ? 1 : 0; ru.uK.value = o.k * (0.7 + 0.3 * Math.sin(T * 3 + i)); ru.uB.value += (near * (0.8 + 0.4 * Math.sin(T * 9)) - ru.uB.value) * ex(dt, 4);
      L.push([o.x, cy, this.z(o.s), (RING.R * 2.4) * (1 + ru.uB.value * 0.3), 0.5 * o.k * (1 + ru.uB.value), 0.12 * o.k, 0.015, 0]); if (dt > 0) this.ringFire(o, cy, dt, ru.uB.value);
      if (o.drag && dt > 0 && o.up > 0.9) for (let j = 0; j < 4; j++) V.part(o.x + rnd(-RING.R, RING.R) * 0.5, o.g + 1, o.s + rnd(-4, 4), rnd(-25, 25), rnd(15, 50), -rnd(20, 80), new V3(2.8, 0.9, 0.15), 0, rnd(1.5, 3.5), rnd(0.3, 0.7), 60); }); // grinding along the ground
    this.chains(w, dt);
    // fire balls, and where each will land
    w.orbs.forEach((o, i) => { if (i > 5) return; const b = this.balls[i]; let x, y, s, k = 1; if (o.boom) { k = Math.max(0, 1 - o.boom * 4); x = o.x; y = o.g + 6; s = o.s; } else { if (!o.from) { const hq = this.rig.world(`jaw${o.h}`, this.t3.copy(HD[o.h].a).add(new V3(0, -12, 40 * HD[o.h].sc)), new V3()); o.from = { x: hq.x, y: hq.y, s: V.O - hq.z }; }
        const q = clamp(o.t / o.T, 0, 1), top = 160 + 0.25 * Math.hypot(o.x - o.from.x, o.s - o.from.s); x = lerp(o.from.x, o.x, q); s = lerp(o.from.s, o.s, q); y = lerp(o.from.y, o.g + 6, q) + 4 * top * q * (1 - q); }
      b.visible = k > 0.02; if (b.visible) { b.position.set(x, y, this.z(s)); b.scale.setScalar((o.boom ? 1 + o.boom * 10 : 1) * 9 * k); b.rotation.set(T * 0.7, T * 1.1, 0); L.push([x, y, this.z(s), 46 * k, 0.55 * k, 0.13 * k, 0.015 * k, 0]); if (!o.boom && dt > 0) for (let j = 0; j < 8; j++) V.part(x + rnd(-5, 5), y + rnd(-5, 5), s + rnd(-5, 5), rnd(-8, 8), rnd(-3, 8), rnd(-8, 8), j % 3 ? new V3(2.6, 0.8, 0.14) : new V3(0.05, 0.018, 0.014), j % 3 ? 0 : 0.85, j % 3 ? rnd(3, 6) : rnd(8, 14), rnd(0.4, 0.9), j % 3 ? -10 : -4, j % 3 ? 0 : 3); }
      if (o.boom && !o.done && !o.quiet) { o.done = 1; V.burst(o.x, o.g + 4, o.s, 90, 60, new V3(2.6, 0.9, 0.15), 0, 3.6, 1.0, 0, 30); V.burst(o.x, o.g + 4, o.s, 40, 30, new V3(0.06, 0.02, 0.015), 0.6, 12, 1.8, 0, -6, 6); V.pulse(o.x, o.s, 1.4, 120); } });
    for (let i = w.orbs.length; i < 6; i++) this.balls[i].visible = false;
    this.zones(w); this.breathe(w, dt, L); this.strike3(w, dt, L); this.lava(w, dt, L); this.pitDraw(w, dt, L);
    // his eyes and mouths
    for (let i = 0; i < 3; i++) { const e = eye(i); if (e > 0.06) { const q = this.rig.world(`head${i}`, this.t3.copy(HD[i].a).add(new V3(0, 6.1 * HD[i].sc, 19.6 * HD[i].sc)), this.t4); for (const x of [-1, 1]) { const y = this.rig.world(`head${i}`, this.t3.copy(HD[i].a).add(new V3(x * 9.5 * HD[i].sc, 6 * HD[i].sc, 20 * HD[i].sc)), this.t4); L.push([y.x, y.y, y.z, 15 * K, 0.55 * e, 0.11 * e, 0.012 * e, 0]); } } if (this.mw[i] > 0.15) { const q = this.rig.world(`jaw${i}`, this.t3.copy(HD[i].a).add(new V3(0, -10, 34 * HD[i].sc)), this.t4); L.push([q.x, q.y, q.z, 42 * K * this.mw[i], 1.1 * this.mw[i], 0.26 * this.mw[i], 0.03 * this.mw[i], 0]); } }
    if (po && G.bars > 0.05) L.push([po.x, po.y - 18, this.z(po.s) + 12, 160, 0.30 * G.bars, 0.07 * G.bars, 0.01, 0]);
    this.fx2.update(st, dt, L); this.sg.update(st, dt, G, po, L);
    const n = Math.min(72, L.length); for (let i = 0; i < n; i++) { const q = L[i]; this.la.setXYZW(i, q[0], q[1], q[2], q[3]); this.lc.setXYZW(i, q[4], q[5], q[6], q[7]); } this.lg.instanceCount = n; this.la.needsUpdate = this.lc.needsUpdate = true;
  }
  // what his body does, from what the fight says he is doing
  pose(w, p, dt, T) {
    const I = this.I, r = this.root, a = w.act, an = w.anim, t = w.aT, M = r.matrixWorld, Mi = this._mi || (this._mi = new THREE.Matrix4()); Mi.copy(M).invert();
    const toM = (x, y, s, o = new V3()) => o.set(x, y, this.z(s)).applyMatrix4(Mi), pM = toM(p.x, p.y, p.s), br = Math.sin(this.brT || 0);
    I.pitch = I.roll = I.twist = I.bend = I.air = I.front = I.pawP = 0; I.hip.set(0, br * 1.6 - 3, 0); I.tuckF.set(0, 30, 10); I.tuckH.set(0, 30, -10); I.wide = 1.32; I.wideH = 1.14; I.stride = 30; I.stepT = 0.42; I.stepH = 14; I.heavy = 0.6; I.slam = 1; I.tail = 0.1; I.tailC = 0.1; I.wag = 0.08; I.wagF = 1.1; I.chest = br * 0.015;
    const look = [0, 1, 2].map((i) => pM.clone().add(new V3([-1, 0, 1][i] * 20 + Math.sin(T * 0.7 + i * 2) * 14, 10 + Math.sin(T * 0.9 + i) * 8, 0))), jaw = [0.08, 0.08, 0.08], nod = [0, 0, 0], neck = [0, 0, 0], tilt = [Math.sin(T * 0.6) * 0.06, 0, -Math.sin(T * 0.6 + 1) * 0.06];
    for (let i = 0; i < 3; i++) { this.jw[i] = Math.max(0, this.jw[i] - dt * 1.6); if (w.jaw[i]) { this.jw[i] = Math.max(this.jw[i], w.jaw[i]); w.jaw[i] = 0; } }
    I.hip.x = 3.2 * Math.sin(T * 0.43); I.roll = 0.012 * Math.sin(T * 0.43 + 0.4); I.twist = 0.02 * Math.sin(T * 0.31);
    if (an === 'sleep' || an === 'wake') { const e = an === 'sleep' ? 0 : ease((w.T - 1.6) / 2.2); I.hip.set(0, lerp(-56, br * 1.6 - 3, e), lerp(10, 0, e)); I.pitch = lerp(0.06, 0, e); I.wide = lerp(1.4, 1.32, e); I.tail = lerp(-0.45, 0.1, e); I.tailC = lerp(0.3, 0.1, e); I.wag = 0.02;
      for (let i = 0; i < 3; i++) { const h = an === 'sleep' ? 0 : ease(w.aw[i] * 1.2 - 0.1) * 0.6 + 0.4 * e; look[i].lerpVectors(new V3([-1, 0, 1][i] * 70, 6, 150), look[i], h); nod[i] = lerp(0.35 + 0.04 * br, 0, h); jaw[i] = lerp(0, 0.25, h * (1 - e)); } if (an === 'wake' && w.T > 2.6 && w.T < 4.2) for (let i = 0; i < 3; i++) { jaw[i] = 0.85; nod[i] = -0.3; look[i].y += 120; } }
    else if (an === 'brace') { I.hip.set(0, -12, -10); I.pitch = -0.05; I.wide = 1.5; for (let i = 0; i < 3; i++) jaw[i] = 0.3 + 0.1 * Math.sin(T * 7 + i); }
    else if (an === 'orbs' && a) { const k = a.ph === 0 ? ease(a.t / a.W) : 1 - ease((a.t - a.t0) / 0.6); for (let i = 0; i < 3; i++) { nod[i] = -0.5 * k; neck[i] = -0.25 * k; look[i].y += 260 * k; jaw[i] = 0.3 * k; } I.hip.y -= 6 * k; I.pitch = -0.06 * k; }
    else if (an === 'breath' && a) { const h = a.h, z = a.z, k = ease(a.t / a.W), tz = toM(z.x, height(z.x, z.s), z.s); look[h].lerp(tz, ease(a.t / 0.4)); neck[h] = 0.3 * k; jaw[h] = a.ph ? 1 : 0.2 * k; I.hip.set(0, -10 * k, 6 * k); I.pitch = 0.05 * k; nod[h] = -0.1 * k; }
    else if (an === 'lash' && a) { const h = a.h, z = a.z, k = ease(a.t / a.W); if (a.ph === 0) { look[h].add(new V3(240 * (h === 0 ? -1 : 1), 320 * k, 0)); tilt[h] = 0.4 * k * (h === 0 ? -1 : 1); neck[h] = -0.3 * k; } else { look[h] = toM(z.x, height(z.x, z.s), (z.s + z.s1) / 2); neck[h] = 0.35; jaw[h] = 0.6; } I.twist = (h === 0 ? -1 : h === 2 ? 1 : 0) * 0.12 * k; }
    else if (an === 'rear') { const k = w.rear; I.front = k; I.pitch = -0.62 * k; I.hip.set(0, 10 * k, -26 * k); I.tuckF.set(0, 62, 34); for (let i = 0; i < 3; i++) { nod[i] = -0.35 * k; jaw[i] = 0.7 * k; look[i].y += 200 * k; } I.tail = 0.1 - 0.4 * k; }
    else if (an === 'slam') { const k = Math.exp(-t * 6); I.slam = 2.2; I.pitch = 0.14 * k; I.hip.set(0, -20 * Math.exp(-t * 4), 6 * k); for (let i = 0; i < 3; i++) { jaw[i] = 0.9 * Math.exp(-t * 2); nod[i] = 0.2 * k; } }
    else if (an === 'crouch' && a) { const k = w.crouch; I.hip.set(0, -30 * k, -12 * k); I.pitch = 0.1 * k; I.wide = 1.32 + 0.2 * k; I.wideH = 1.14 + 0.1 * k; I.tail = 0.1 - 0.35 * k; for (let i = 0; i < 3; i++) { jaw[i] = 0.5 * k; nod[i] = 0.12 * k; } }
    else if (an === 'bound' || an === 'lunge') { const h = w.hop, q = h ? clamp(h.t / h.T, 0, 1) : 1, back = an === 'bound'; I.air = h ? 1 : 0;
      if (back) { I.pitch = lerp(-0.3, 0.12, ease(q)); I.tuckF.set(0, lerp(10, 40, ease(q * 2)), lerp(48, 0, ease(q * 1.5))); I.tuckH.set(0, lerp(42, 14, ease((q - 0.4) * 2)), lerp(10, -40, ease((q - 0.5) * 2))); }
      else { I.pitch = lerp(-0.25, 0.3, ease(q)); I.tuckF.set(0, lerp(36, 20, q), lerp(20, 58, ease(q * 1.5))); I.tuckH.set(0, lerp(16, 40, ease(q * 2)), lerp(-46, 0, ease(q * 1.5))); for (let i = 0; i < 3; i++) jaw[i] = 0.9; }
      I.tail = back ? 0.35 : -0.2; I.tailC = 0.05; I.wag = 0.2; I.wagF = 3; for (let i = 0; i < 3; i++) look[i].y += back ? 40 : -60; }
    else if (an === 'land') { const k = Math.exp(-t * 5); I.hip.y -= 22 * k; I.pitch = 0.08 * k; I.slam = 1.6; I.heavy = 1; }
    else if (an === 'roar') { const k = ease(t / 0.3) * (1 - ease((t - 1.1) / 0.4)); I.hip.set(0, 8 * k, -12 * k); I.pitch = -0.2 * k; for (let i = 0; i < 3; i++) { if (w.sl[i] > 0.5) continue; jaw[i] = 1 * k; nod[i] = -0.35 * k; look[i].y += 240 * k; tilt[i] += Math.sin(T * 13 + i) * 0.06 * k; } }
    else if (an === 'fall') { const hw = ease(t / 0.5) * (1 - ease((t - 1.7) / 0.5)), k = ease((t - 1.9) / 1.0), d = ease((t - 2.0) / 1.0); I.hip.set(0, 10 * hw - 40 * k, -14 * hw - 10 * d); I.pitch = -0.22 * hw - 0.32 * d; I.roll = 0.1 * k * Math.sin(T * 2); I.air = w.sink > 0.15 ? 1 : 0; I.tuckF.set(0, 50 + 20 * Math.sin(T * 5), 30); I.tuckH.set(0, 30, -20 + 10 * Math.sin(T * 4)); for (let i = 0; i < 3; i++) { const h = Math.max(hw, d); jaw[i] = Math.max(0.95 * hw, (0.5 + 0.4 * Math.sin(T * 3 + i)) * d); nod[i] = -0.55 * h; look[i].y += 520 * h; tilt[i] = 0.3 * Math.sin(T * 2 + i * 2) * d + [-0.12, 0, 0.12][i] * hw; } I.tail = -0.5; }
    else if (an === 'tri' && a) { const k = ease(a.t / (a.W * 0.8)); I.hip.set(0, -16 * k, -8 * k); I.pitch = 0.06 * k; I.wide = 1.32 + 0.24 * k; I.wideH = 1.24; for (const z of a.zs) { const u = clamp((z.t0 - z.warm) / 0.5, 0, 1), s = lerp(lerp(z.s1, z.s, 0.7), lerp(z.s1, z.s, Math.max(0.12, u)), clamp((z.t0 - z.warm + 0.2) / 0.2, 0, 1)); if (z.t0 < z.warm + 0.65) { look[z.h] = toM(z.x, height(z.x, s), s); jaw[z.h] = z.t0 > z.warm ? 1 : 0.35 * ease(z.t0 / z.warm); nod[z.h] = z.t0 > z.warm ? -0.05 : -0.22 * Math.sin(Math.PI * clamp(z.t0 / z.warm, 0, 1)); } } }
    // a head whose ring is gone hangs, its eyes out, its jaw slack
    for (let i = 0; i < 3; i++) { const k = w.sl[i] * (w.st === 'fight' ? 1 : 0); if (k > 0.01) { const hq = this.rig.at(`head${i}`, new V3()).applyMatrix4(Mi); look[i].lerp(hq.add(new V3([-1, 0, 1][i] * 30, -60, 60)), 0.7 * k); nod[i] = lerp(nod[i], 0.45, k); jaw[i] = lerp(jaw[i], 0.22, k); tilt[i] += 0.25 * k * [-1, 0, 1][i]; } }
    for (let i = 0; i < 3; i++) { look[i].z = Math.max(look[i].z, 190); look[i].y = Math.max(look[i].y, -30); } // his necks only bend so far: he never folds a head under himself
    { const S = this.sm || (this.sm = { look: look.map((v) => v.clone()), n: [0, 0, 0], k: [0, 0, 0], j: [0, 0, 0], t: [0, 0, 0], hip: I.hip.clone(), p: I.pitch, r: 0, tw: 0, w: I.wide, wh: I.wideH, tl: I.tail, tc: I.tailC }), fast = an === 'slam' || an === 'land' || an === 'lunge' ? 26 : an === 'bound' ? 14 : 8, e = ex(Math.min(dt, 0.05), fast), sc = (o, v) => o + (v - o) * e;
      for (let i = 0; i < 3; i++) { S.look[i].lerp(look[i], ex(dt, [5.2, 7.5, 6.1][i] * (fast > 8 ? 2 : 1))); look[i].copy(S.look[i]); nod[i] = S.n[i] = sc(S.n[i], nod[i]); neck[i] = S.k[i] = sc(S.k[i], neck[i]); tilt[i] = S.t[i] = sc(S.t[i], tilt[i]); jaw[i] = S.j[i] += (jaw[i] - S.j[i]) * ex(dt, 14); }
      S.hip.lerp(I.hip, e); I.hip.copy(S.hip); I.pitch = S.p = sc(S.p, I.pitch); I.roll = S.r = sc(S.r, I.roll); I.twist = S.tw = sc(S.tw, I.twist); I.wide = S.w = sc(S.w, I.wide); I.wideH = S.wh = sc(S.wh, I.wideH); I.tail = S.tl = sc(S.tl, I.tail); I.tailC = S.tc = sc(S.tc, I.tailC); }
    for (let i = 0; i < 3; i++) { I.look[i].copy(look[i]); I.jaw[i] = Math.max(jaw[i], this.jw[i]); I.nod[i] = nod[i]; I.neck[i] = neck[i]; I.tilt[i] = tilt[i]; }
    I.vel = null; I.stepT = an === 'sleep' ? 0.6 : 0.42;
    if (!I.air) { const gz = (z) => (height(...this.sp(M, -34, z)) + height(...this.sp(M, 34, z)) - 2 * r.position.y) / 2 / K, f = gz(56), h = gz(-76), sl = Math.atan2(f - h, 132); this.sl_ = (this.sl_ ?? sl) + (sl - (this.sl_ ?? sl)) * ex(dt, 6); this.lo_ = (this.lo_ ?? 0) + (Math.min(0, Math.min(f, h) + 4) * 0.6 - (this.lo_ ?? 0)) * ex(dt, 6); const k = I.front > 0.02 ? 1 - I.front : 1; I.pitch -= this.sl_ * 0.75 * k; I.hip.y += this.lo_ * k + (f + h) / 2 * 0.5 * k; } // he stands with the slope, not level over it
    const gr = (x, zz) => { const q = this.t3.set(x, 0, zz).applyMatrix4(M); return (height(q.x, this.V.O - q.z) - r.position.y) / K; };
    this.rig.pose(I, Math.min(dt, 0.05), M, gr);
  }
  sp(M, x, z) { const q = (this._sp || (this._sp = new V3())).set(x, 0, z).applyMatrix4(M); return [q.x, this.V.O - q.z]; }
  // rings: fire licks up off them always
  ringFire(o, cy, dt, b) { const V = this.V; for (let i = 0; i < 3 + b * 6; i++) { if (Math.random() > dt * 30) continue; const a = rnd(0, Math.PI * 2), R = RING.R; V.part(o.x + Math.cos(a) * R, cy + Math.sin(a) * R, o.s + rnd(-2, 2), rnd(-4, 4), rnd(10, 30), rnd(-4, 4), Math.random() < 0.8 ? new V3(2.8, 0.8, 0.12) : new V3(0.05, 0.018, 0.014), Math.random() < 0.8 ? 0 : 0.8, rnd(2, 5), rnd(0.4, 1.0), -12); } }
  burst(o) { if (o.shown) return; o.shown = 1; const V = this.V, cy = o.g + RING.H; V.burst(o.x, cy, o.s, 260, 90, new V3(2.8, 1.2, 0.3), 0, 3.6, 1.6, 0, 20); V.burst(o.x, cy, o.s, 80, 60, new V3(0.12, 0.1, 0.1), 0.9, 6, 2.4, 0, 40); for (let j = 0; j < 18; j++) { const a = j / 18 * Math.PI * 2; V.part(o.x + Math.cos(a) * RING.R, cy + Math.sin(a) * RING.R, o.s, Math.cos(a) * rnd(40, 120), Math.sin(a) * rnd(40, 120) + 30, rnd(-30, 30), new V3(2.6, 0.7, 0.1), 0, rnd(5, 9), rnd(1.2, 2.2), 90); } for (const [k, sp] of [[2.6, 300], [1.6, 170]]) V.pulse(o.x, o.s, k, sp); o.snapT = 0; }
  // the chains: each a hanging curve of links, tight or slack, and after its ring bursts, whipped back to hang off his neck
  chains(w, dt) {
    const M = this.o3, R = this.rig, out = [], G = w.gate, O = this.V.O;
    w.rings.forEach((o, i) => { const h = RING.head[i], A = R.world(`na${h}`, COLLAR[h], new V3()); let Bp, sag, taut = w.taut * 0.8 + (w.anim === 'brace' ? 0.6 : 0) + (o.drag ? 0.8 : 0);
      if (o.on) { const cy = o.g + RING.H - (1 - ease(o.up)) * (RING.H + RING.R + 8); Bp = new V3(o.x, cy + RING.R + 3, this.z(o.s)); sag = o.drag ? 0.05 : 0.22 * (1 - Math.min(1, taut)); }
      else { o.snapT = (o.snapT ?? 9) + dt; const u = ease(o.snapT / 0.7), g0 = new V3(o.x, o.g + RING.H + RING.R, this.z(o.s)), fl = A.clone().add(new V3((h - 1) * 60, 0, 50 * K)); fl.y = height(fl.x, O - fl.z) + 3; Bp = g0.lerp(fl, u); Bp.y += Math.sin(u * Math.PI) * 120; sag = 0.1 + 0.2 * u; taut = 1 - u; if (o.snapT < 0.7 && dt > 0) this.V.part(Bp.x, Bp.y, O - Bp.z, rnd(-20, 20), rnd(-10, 30), rnd(-20, 20), new V3(2.8, 0.9, 0.15), 0, rnd(3, 6), rnd(0.4, 0.8), 40); }
      out.push([A, Bp, sag, clamp(taut, 0, 1)]); });
    { const A = R.world('spine', BACKRING, new V3()), gs = G.s - 16, Bp = new V3(G.x, height(G.x, gs) + 9, this.z(gs)); this.stake.position.copy(Bp); out.push([A, Bp, w.st === 'beaten' ? 0.02 : 0.18, w.st === 'beaten' ? 1 : w.taut * 0.4]); }
    let n = 0; const tg = this.t4, q = new V3(), pv = new V3(), X = new V3(1, 0, 0), P = (A, Bq, sag, k, o) => { o.copy(A).lerp(Bq, k); o.y -= sag * 4 * k * (1 - k); const g = height(o.x, O - o.z) + 2.5; if (o.y < g) o.y = g; return o; };
    for (const [A, Bq, sag0, tt] of out) { const d = A.distanceTo(Bq), sag = sag0 * d, cnt = Math.min(this.NC - n, Math.max(2, Math.floor(d / 12))); for (let j = 0; j < cnt; j++) { const u = (j + 0.5) / cnt; P(A, Bq, sag, u, q); P(A, Bq, sag, Math.min(1, u + 0.01), pv); tg.subVectors(pv, q); if (tg.lengthSq() < 1e-8) tg.set(0, 0, 1); tg.normalize();
        M.position.copy(q); M.quaternion.setFromUnitVectors(X, tg); M.rotateX(j % 2 ? Math.PI / 2 : 0); M.scale.setScalar(1); M.updateMatrix(); this.chain.setMatrixAt(n, M.matrix); this.iu.array[n] = u; this.it.array[n] = tt; n++; } }
    this.chain.count = n; this.chain.visible = n > 0; this.chain.instanceMatrix.needsUpdate = this.iu.needsUpdate = this.it.needsUpdate = true;
  }
  // the lit warnings on the ground
  zones(w) { let i = 0; for (const zn of w.zones) { if (i >= this.marks.length) break; if (zn.dead && !zn.on) continue; if (zn.k === 'orb' && zn.o && zn.o.boom) continue; const m = this.marks[i], U = m.u, age = zn.t0, fade = clamp((zn.life + 0.6 - age) / 0.6, 0, 1) * clamp(age / 0.15, 0, 1);
      m.geometry = zn.k === 'line' ? this.lineG : this.markG;
      if (zn.k === 'orb') { U.uM.value.set(zn.x, this.z(zn.s), zn.r, zn.r); U.uS.value.set(0, age / zn.life, 0, fade); }
      else if (zn.k === 'fire') { U.uM.value.set(zn.x, this.z(zn.s), zn.r * 1.08, zn.ls * 1.08); U.uS.value.set(1, age / zn.warm, zn.on, fade); }
      else if (zn.k === 'line') { const c = (zn.s + zn.s1) / 2, hl = (zn.s1 - zn.s) / 2; U.uM.value.set(zn.x, this.z(c), zn.r * 1.6, hl); U.uS.value.set(2, age / zn.warm, zn.on, fade); }
      else { U.uM.value.set(zn.x, this.z(zn.s), zn.r, zn.r); U.uS.value.set(3, age / zn.warm, zn.on, fade); }
      m.visible = fade > 0.01; i++;
      if (zn.k === 'line' && zn.on && !zn.fx && !zn.fire) { zn.fx = 1; for (let s = zn.s; s < zn.s1; s += 14) { const g = height(zn.x, s); this.V.part(zn.x + rnd(-6, 6), g + 2, s, rnd(-14, 14), rnd(30, 90), rnd(-10, 10), new V3(2.8, 0.85, 0.12), 0, rnd(4, 8), rnd(0.6, 1.2), 60); this.V.part(zn.x + rnd(-8, 8), g + 2, s, rnd(-10, 10), rnd(10, 30), rnd(-10, 10), new V3(0.06, 0.02, 0.015), 0.6, rnd(8, 16), rnd(1, 2), -4, 4); } }
      if (zn.k === 'fire' && zn.on && Math.random() < 0.8) for (let j = 0; j < 6; j++) { const a = rnd(0, Math.PI * 2), rr = Math.sqrt(Math.random()); const x = zn.x + Math.cos(a) * zn.r * rr, s = zn.s + Math.sin(a) * zn.ls * rr; this.V.part(x, height(x, s) + 2, s, rnd(-6, 6), rnd(20, 60), rnd(-6, 6), new V3(2.8, 0.8, 0.12), 0, rnd(4, 9), rnd(0.4, 0.9), -20); } }
    for (; i < this.marks.length; i++) this.marks[i].visible = false; }
  // fire from a mouth onto its patch
  breathe(w, dt, L) { const a = w.act, on = a && a.k === 'breath' && a.ph === 1 ? 1 : 0; this.bk = (this.bk || 0) + (on - (this.bk || 0)) * ex(dt, on ? 10 : 4); this.breath.visible = this.bk > 0.02; if (!this.breath.visible) return; const h = a && a.k === 'breath' ? (this.bh = a.h) : this.bh ?? 1, z = a && a.z || this.lz; if (!z) return; this.lz = z;
    const m = this.rig.world(`jaw${h}`, this.t3.copy(HD[h].a).add(new V3(0, -10, 36 * HD[h].sc)), new V3()), g = height(z.x, z.s), e = new V3(z.x, g + 3, this.z(z.s)), bend = Math.min(60, m.distanceTo(e) * 0.08); this.bu.uA.value.copy(m); this.bu.uB.value.copy(e); this.bu.uC.value.set(bend, z.r * 0.9, this.V.time, this.bk);
    L.push([e.x, e.y + 14, e.z, z.r * 2, 0.22 * this.bk, 0.05 * this.bk, 0.005 * this.bk, 0], [m.x, m.y, m.z, 60, 0.8 * this.bk, 0.2 * this.bk, 0.02 * this.bk, 0]);
    if (dt > 0) for (let j = 0; j < 10; j++) { const u = Math.random(), p = m.clone().lerp(e, u); p.y += Math.sin(u * Math.PI) * bend * 0.5; this.V.part(p.x + rnd(-6, 6), p.y + rnd(-6, 6), this.V.O - p.z + rnd(-6, 6), rnd(-10, 10), rnd(0, 20), rnd(-10, 10), new V3(2.8, 0.75 + u * 0.3, 0.12), 0, rnd(4, 9) * (0.5 + u), rnd(0.3, 0.6), -10); } }
  // the threefold strike: from each lit mouth a stream that rakes its lane from his end to yours, and leaves the lane burning behind it
  strike3(w, dt, L) { const V = this.V, a = w.act && w.act.k === 'tri' ? w.act : null; for (const j of this.jets) j.on = 0;
    if (a) for (const z of a.zs) { const u = (z.t0 - z.warm) / 0.5; if (u < 0 || u > 1.35) continue; const j = this.jets[a.n > 1 ? a.zs.indexOf(z) % 3 : z.h], s = lerp(z.s1, z.s, clamp(u, 0, 1)), h = z.h; j.on = u < 1.1 ? 1 : 0; const m = this.rig.world(`jaw${h}`, this.t3.copy(HD[h].a).add(new V3(0, -10, 40 * HD[h].sc)), new V3()), g = height(z.x, s); j.u.uA.value.copy(m); j.u.uB.value.set(z.x, g + 3, this.z(s)); L.push([z.x, g + 10, this.z(s), 46, 0.35, 0.08, 0.008, 0]);
      if (dt > 0) { for (let i = 0; i < 9; i++) V.part(z.x + rnd(-8, 8), g + 2, s + rnd(-14, 14), rnd(-22, 22), rnd(30, 95), rnd(-20, 20), i % 3 ? new V3(2.2, 0.6, 0.08) : new V3(0.05, 0.018, 0.014), i % 3 ? 0 : 0.85, i % 3 ? rnd(4, 8) : rnd(10, 18), rnd(0.5, 1.1), i % 3 ? 60 : -4, i % 3 ? 0 : 5); for (let i = 0; i < 4; i++) { const q = lerp(z.s1, s, Math.random()); V.part(z.x + rnd(-9, 9), height(z.x, q) + 1, q, rnd(-4, 4), rnd(14, 34), rnd(-4, 4), new V3(2.0, 0.5, 0.06), 0, rnd(5, 10), rnd(0.4, 0.8), -20); } } }
    for (const j of this.jets) { j.k += (j.on - j.k) * ex(dt, j.on ? 16 : 7); j.visible = j.k > 0.03; if (j.visible) j.u.uC.value.set(Math.min(26, j.u.uA.value.distanceTo(j.u.uB.value) * 0.03), 12, V.time, j.k); } }
  lava(w, dt, L) { const V = this.V, f = w.flood; this.sheet.visible = this.wall.visible = !!f; if (!f) return; const len = Math.max(1, f.src - f.f); this.du.uF.value.set(f.x, this.z(f.src), this.z(f.f), f.w); this.du.uG.value.set(f.t, f.k, f.H, len);
    if (dt > 0 && f.k > 0.3) { const gF = height(f.x, f.f); for (let i = 0; i < 16; i++) { const x = f.x + rnd(-1, 1) * f.w * 0.8, g = height(x, f.f); V.part(x, g + rnd(2, f.H), f.f - rnd(0, 6), rnd(-10, 10), rnd(10, 40), -f.v * 0.3 + rnd(-10, 10), i % 3 ? new V3(2.6, 0.8, 0.12) : new V3(0.06, 0.02, 0.015), i % 3 ? 0 : 0.85, i % 3 ? rnd(2, 5) : rnd(8, 16), rnd(0.4, 1.1), i % 3 ? 30 : -4, i % 3 ? 0 : 4); } L.push([f.x, gF + f.H * 0.6, this.z(f.f), f.w * 1.1, 0.9 * f.k, 0.25 * f.k, 0.03, 0]); } }
  pitDraw(w, dt, L) { const k = w.pit || 0; this.pit.visible = k > 0.01; if (!this.pit.visible) return; const B = w.b, R = 60 + 200 * k; this.pu.uP.value.set(B.x, this.z(B.s), R, k); this.pu.uY.value = B.g - 6; L.push([B.x, B.g + 20, this.z(B.s), R * 1.4, 0.35 * k, 0.08 * k, 0.01 * k, 0]);
    if (dt > 0) for (let i = 0; i < 6; i++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * R * 0.8; this.V.part(B.x + Math.cos(a) * r, B.g - 4, B.s + Math.sin(a) * r, rnd(-8, 8), rnd(20, 70), rnd(-8, 8), new V3(2.8, 0.9, 0.15), 0, rnd(3, 7), rnd(0.6, 1.3), 50); } }
  // what the flight does when he does something: sparks, a shake, a flash. Returns [shake, flash]
  fx(n, d, p) {
    const V = this.V, F = (x, s, k = 1) => Math.max(0.12, 1 - Math.hypot(x - p.x, s - p.s) / (1100 * k)); if (!d) return [0, 0];
    if (n === 'wd_lock') { for (let i = -6; i <= 6; i++) V.burst(d.x + i * 22, d.y + 4, d.s, 14, 40, new V3(2.6, 1.0, 0.2), 0, 2.4, 1.1, 0, 50); V.pulse(d.x, d.s, 1.6, 140); return [0.9 * F(d.x, d.s, 1.6), 0.25]; }
    if (n === 'wd_eye') return [0.15, 0.05]; if (n === 'wd_wake') return [0.3, 0];
    if (n === 'wd_step') return [Math.min(1.2, 0.35 * (d.k || 1) * F(d.x, d.s, 0.8)), 0];
    if (n === 'wd_leap') { V.pulse(d.x, d.s, 1.2, 120); return [0.4, 0.1]; }
    if (n === 'wd_boom') { const k = F(d.x, d.s, 0.7); if (d.land) { V.pulse(d.x, d.s, 2, 200); return [1.4 * k, 0.15 * k]; } return [(d.near ? 1.6 : 1.1) * k, (d.near ? 0.6 : 0.4) * k]; }
    if (n === 'wd_fire') return [0.2, 0.1]; if (n === 'wd_charge' || n === 'wd_rear' || n === 'wd_warn' || n === 'wd_crouch') return [0.15, 0];
    if (n === 'wd_breath') return [0.5, 0.3]; if (n === 'wd_lash') { V.pulse(d.x, d.s, 1.4, 160); return [0.9 * F(d.x, d.s), 0.35]; }
    if (n === 'wd_slam') { V.burst(d.x, d.y + 4, d.s, 120, 60, new V3(2.6, 0.9, 0.15), 0, 4, 1.2, 0, 30); for (const [k, sp] of [[2.2, 260], [1.4, 160]]) V.pulse(d.x, d.s, k, sp); return [1.6 * F(d.x, d.s), 0.4]; }
    if (n === 'wd_crash') { V.burst(d.x, d.y + 4, d.s, 140, 70, new V3(0.06, 0.02, 0.015), 0.6, 14, 2, 0, -5, 6); V.burst(d.x, d.y + 4, d.s, 90, 60, new V3(2.6, 0.9, 0.15), 0, 3.6, 1.2, 0, 30); V.pulse(d.x, d.s, 2.4, 220); return [2, 0.5]; }
    if (n === 'wd_lunge') return [0.6, 0.2]; if (n === 'wd_wave') { if (d.near) V.burst(p.x, p.y - 4, p.s, 50, 40, new V3(2.6, 0.9, 0.12), 0, 3, 0.8, p.vs * 0.5, 30); return [d.near ? 1.1 : 0.5, d.near ? 0.5 : 0.2]; }
    if (n === 'wd_hit') return [2.2, 1.6]; if (n === 'wd_roar') { for (const [k, sp] of [[2.6, 420], [1.6, 250]]) V.pulse(d.x, d.s, k, sp); this.fx2?.roar(d); return [1.5, 0.55]; } if (n === 'wd_howl') { for (const [k, sp] of [[3, 520], [2, 300]]) V.pulse(d.x, d.s, k, sp); this.fx2?.roar(d); return [2.0, 0.8]; } if (n === 'wd_tri') return [0.3, 0]; if (n === 'wd_vent') return [0.25 * F(d.x, d.s), 0]; if (n === 'wd_rise') return [0.4, 0.1]; if (n === 'wd_miss') return [0.2, 0];
    if (n === 'wd_sleep') { V.burst(d.x, d.y, d.s, 200, 70, new V3(2.8, 1.0, 0.2), 0, 4, 2.4, 0, 20); for (const [k, sp] of [[2.8, 320], [1.8, 200]]) V.pulse(d.x, d.s, k, sp); return [1.6, 1.2]; }
    if (n === 'wd_drag') return [1.2, 0.3];
    if (n === 'wd_open') { V.burst(d.x, d.y + 30, d.s, 60, 20, new V3(2.2, 1.0, 0.3), 0, 2.4, 2.4, 0, -10); return [0.3, 0.3]; }
    return [0, 0];
  }
}

// the buttons on the page that shows him on his own
export function seeUI(w, sf, wake) {
  const d = document.createElement('div'); d.id = 'wdSee'; d.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;z-index:60;font:500 13px system-ui,sans-serif;max-width:96vw';
  for (const [t, k] of [['Wake', 'idle'], ['Fire balls', 'orbs'], ['Breath', 'breath'], ['Chain', 'lash'], ['Three fires', 'tri'], ['Paws', 'slam'], ['Lunge', 'lunge'], ['Bound', 'bound'], ['Ring bursts', 'snap'], ['Beaten', 'sleep']]) { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'padding:8px 12px;border-radius:9px;border:1px solid #ff9a5a66;background:#1a0c08cc;color:#ffe4d0;cursor:pointer'; b.onclick = () => { wake(); w.cmd(k, sf.s.p); }; d.append(b); }
  document.body.append(d);
}
