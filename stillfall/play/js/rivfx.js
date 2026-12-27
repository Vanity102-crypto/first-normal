// The river of time, as light. Read by shaders.js (the river in the ground, the galaxy in the sky, the river in the droplet) and by river.js (the gates).
// Every scale on s is a whole number over 4096, so nothing jumps when the floating origin moves on.

// in every shader: the switch, the gates near you, the galaxy, and where the river runs
export const COSH = `uniform float uCos; uniform vec4 uCosP[4]; uniform vec3 uCosA[4],uCosB[4];
float cosPath(float y){ return 92.*sin(y/830.+uCt.x)+38.*sin(y/337.+uCt.y); }
// a spiral galaxy far off ahead, leaning away. The light of the whole place comes from its middle
vec3 galaxy(vec3 d){ vec3 G=vec3(-.380,.358,-.853); float c=dot(d,G); if(c<.80) return vec3(0.);
  vec3 X=normalize(cross(vec3(0.,1.,0.),G)), Y=cross(G,X); vec2 q=vec2(dot(d,X),dot(d,Y))/c; q=mat2(.8,.6,-.6,.8)*q; q.y*=2.7; q*=5.2;
  float r=length(q), a=atan(q.y,q.x), sp=a-log(r+.05)*2.3, arm=pow(.5+.5*cos(2.*sp),3.); vec4 n=ts(q*.19+.37), m=ts(q*.57-n.rg*.09+.11);
  float disc=exp(-r*1.05)*(.10+1.15*arm*(.5+.9*n.r)), dust=smoothstep(.45,.82,m.g*.7+arm*.45)*smoothstep(.10,.7,r)*exp(-r*.5), core=exp(-r*r*6.)*1.9+exp(-r*2.4)*.45;
  float knot=smoothstep(.86,.99,ts(q*1.7+.7).b)*arm*exp(-r*.7);
  vec3 o=mix(vec3(.40,.50,1.),vec3(1.,.52,.92),smoothstep(.35,.75,m.b))*disc*(1.-dust*.8)+vec3(1.,.80,.56)*core+vec3(.70,.55,1.)*knot*1.8;
  return o*smoothstep(.80,.88,c)*.8; }
`;

// in the ground and the droplet: the light of the river at p (x, s from the origin), and the gates seen in it
export const COSF = `
vec3 cosGlow(vec2 p,float D){ float x=p.x-cosPath(p.y), ax=abs(x), W=62.; if(ax>W*1.7) return vec3(0.);
  float e=smoothstep(W,W*.45,ax), rim=exp(-(ax-W*.93)*(ax-W*.93)*.05)*.55+exp(-(ax-W)*(ax-W)*.003)*.06;
  // the current: long threads of light pulled out the way you are going, meandering, over a deep slow glow
  vec2 m=(ts(vec2(x*.0068359375,p.y*.001953125-uTime*.01)).rg-.5)*vec2(.5,.08);
  vec2 q=vec2(x*.0390625,p.y*.0029296875-uTime*.045)+m, q2=vec2(x*.103515625,p.y*.0068359375-uTime*.12)+m*1.6;
  float n=ts(q).r, n2=ts(q2).g, f=pow(1.-abs(n-.5)*2.,7.)*.75+pow(1.-abs(n2-.5)*2.,10.)*.55*smoothstep(520.,140.,D), b=ts(q*.31+.17).b;
  float k=e*(.03+.08*b+f*(.38+.62*b))+rim;
  // white blue in the heart, violet at the banks, and the colour of a world near its gate
  vec3 c=mix(vec3(.55,.30,1.3),vec3(.55,.85,1.7),smoothstep(W*.9,W*.1,ax)), t=vec3(0.); float tw=0.;
  for(int i=0;i<4;i++){ vec4 o=uCosP[i]; if(o.w<=0.) continue; vec2 d=vec2(p.x-o.x,(p.y+o.z)*.5); float w=exp(-length(d)*.016)*o.w/70.; t+=mix(uCosA[i],uCosB[i],.5+.5*sin(p.y*.0146484375+n*7.))*w; tw+=w; }
  c=mix(c,t/max(tw,.001),min(tw,1.)*.6);
  // grains of light carried along, each one a little star in the water
  vec2 g=vec2(x*.3,p.y*.1259765625+floor(uCt.z/32.+.5)*516.-uTime*7.); float r=h21(floor(g)+3.); vec2 f2=fract(g)-.5; float st=step(.94,r)*smoothstep(.2,.0,length(f2))*e*smoothstep(400.,20.,D);
  return c*k+vec3(.9,.95,1.3)*st*2.2; }
// the gates, upside down in the water: follow the bounced ray to each gate's face
vec3 cosRef(vec3 P,vec3 R){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec4 o=uCosP[i]; if(o.w<=0.||abs(R.z)<.001) continue; float t=(o.z-P.z)/R.z; if(t<=0.) continue; vec3 H=P+R*t; vec2 l=vec2(H.x-o.x,H.y-o.y)/o.w;
    float w=(1.-l.y)*.57735-abs(l.x); if(l.y<-.5||w<0.) continue; c+=mix(uCosA[i],uCosB[i],smoothstep(-.5,1.,l.y))*smoothstep(0.,.06,w)*smoothstep(-.5,-.4,l.y)*exp(-t*.0016); } return c; }
// the water away from the river is black glass: it holds the stars, dimly
vec3 cosmos(vec3 col,vec2 p,vec3 P,vec3 V,vec3 N,float D){ vec3 R=reflect(-V,N); R.y=abs(R.y)+.01; float ax=abs(p.x-cosPath(p.y)); col*=mix(1.,mix(.26,.42,smoothstep(110.,50.,ax)),uCos); return col+(cosGlow(p,D)+cosRef(P,normalize(R))*.6)*uCos; }
`;

// the face of a gate: a window onto the world behind it, its own sky and its own ground, seen from where you are
export const gateFS = `varying vec3 vP,vN,vO; uniform vec3 uA,uB,uC,uD,uE,uS; uniform vec4 uG; uniform float uL,uH,uF,uK,uI,uSo;
void main(){ vec2 o=vO.xy; vec3 rp=vP-cameraPosition; float D=length(rp); vec3 d=rp/D; float tt=uTime;
  // the face ripples like water standing on end
  vec2 wq=o*1.7+vec2(uI*3.1,-tt*.06); vec2 wb=(ts(wq).rg-.5)*.05+(ts(wq*2.3+.4).ba-.5)*.025; vec3 e=normalize(d+vec3(wb,0.));
  float el=e.y, az=atan(e.x,-e.z);
  // the far side: its sky, its sun, its hills
  vec3 c=mix(uA,uB,smoothstep(-.02,.16,el)); c=mix(c,uC,smoothstep(.12,.62,el));
  float sd=length(vec2(az-uG.x,el-uG.y)); c+=uS*(exp(-sd*sd*55.)*.9+exp(-sd*7.)*.18+smoothstep(.022*uG.z+.004,.018*uG.z,sd)*2.2*step(.01,uG.z));
  c+=vec3(.85,.9,1.)*step(.995,h21(floor(vec2(az,el)*260.)))*uG.w*smoothstep(.0,.2,el);
  float hl=.035*ts(vec2(az*.9+uI,.3)).r+.022*ts(vec2(az*2.7+uI*.5,.7)).g-.012; if(el<hl){ float k=smoothstep(hl,hl-.09,el); vec3 g=mix(uD,uE,k); c=g*(uS*.35+uA*.45)+uA*.10*exp(-(hl-el)*30.); }
  // its edges burn in its own colours
  float w=(1.-o.y)*.57735-abs(o.x), ed=min(w,o.y+.5), rim=exp(-ed*26.)*1.4+exp(-ed*6.)*.25;
  c=c*(1.+uH*.35)+mix(uA,uC,.5+.5*o.y)*rim*(1.+uH*1.2)*(1.+.25*sin(tt*2.+o.y*9.));
  // shut: dim behind bars, which glow when you hit them
  // Still: behind its face, souls turning slowly in the dark. Barred, its bars are cold light and it shows only a frost of them
  if(uSo>.5){ vec2 q=o-vec2(0.,.05); float r=length(q), a=atan(q.y,q.x), sw=ts(vec2(a*.4775+r*1.6-tt*.05,r*1.2-tt*.11)).r; c=mix(vec3(.02,.03,.07),vec3(.25,.42,1.),sw*sw)*(1.-r*.6)+vec3(.9,1.1,1.6)*exp(-r*r*12.)*.6;
    vec2 g2=o*vec2(26.,22.)+vec2(0.,tt*.4); float sd=h21(floor(g2)), sp=step(.965,sd)*smoothstep(.32,.0,length(fract(g2)-.5))*(.6+.4*sin(tt*2.+sd*40.)); c+=vec3(.8,1.,1.7)*sp*1.6;
    c+=mix(uA,uC,.5+.5*o.y)*rim*(1.+uH*1.2);
    if(uL>.5){ c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.5)*.45; float b=smoothstep(.05,.02,abs(fract(o.x*4.2+.5)-.5))*step(.02,w); c=mix(c,vec3(.35,.55,1.3)*(.8+.3*sin(tt*1.7+o.y*6.))+vec3(1.6,2.,2.8)*uF,b*.9); c+=vec3(.8,1.1,1.8)*uF*.35; }
    c=mix(c,skyBase(d),1.-exp(-pow(D*uFog*.55,1.35))); gl_FragColor=vec4(c*uK,.94*uK); return; }
  if(uL>.5){ float g=dot(c,vec3(.3,.5,.2)); c=mix(vec3(g),c,.35)*.22; float b=smoothstep(.055,.025,abs(fract(o.x*4.2+.5)-.5)), h=smoothstep(.04,.015,abs(fract(o.y*2.2+.3)-.5)), bar=max(b,h)*step(.02,w); vec3 m=vec3(.05,.045,.07)+uA*.10; c=mix(c,m+vec3(2.2,1.5,.8)*uF,bar*.95); c+=vec3(1.4,1.,.6)*uF*.25; }
  c+=vec3(1.)*uF*(1.-uL)*.6;
  c=mix(c,skyBase(d),1.-exp(-pow(D*uFog*.55,1.35))); gl_FragColor=vec4(c*uK,.94*uK); }`;

// the frame: black glass that holds the stars, with the gate's colour burning along its inner edge
export const frameFS = `varying vec3 vP,vN; varying float vE,vG,vS; varying vec4 vB; varying vec3 vL; uniform vec3 uA,uC; uniform float uL,uH,uF,uK;
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N);
  vec3 s=skyMap(normalize(vec3(R.x,max(R.y,.003),R.z))); float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.);
  vec3 c=vec3(.010,.010,.022)+s*fr+cosGlow(vec2(vP.x,-vP.z),D)*.10*smoothstep(30.,0.,vP.y);
  c+=mix(uA,uC,.5)*vE*(1.6+uH*2.)*(1.-uL*.8)+vec3(2.,1.5,.9)*uF*vE;
  c=mix(c,skyBase(-V),1.-exp(-pow(D*uFog*.55,1.35))); gl_FragColor=vec4(c*uK,0.); }`;

// a world's name, written in the air above its gate
export const labelFS = `varying vec3 vP,vN,vO; uniform sampler2D uT; uniform float uK; uniform vec3 uA;
void main(){ vec4 t=texture2D(uT,vO.xy*.5+.5); float D=length(vP-cameraPosition); float a=t.a*uK*exp(-pow(D*uFog*.5,1.35)); gl_FragColor=vec4(mix(uA,vec3(1.),.75)*1.25*t.r,a); }`;
