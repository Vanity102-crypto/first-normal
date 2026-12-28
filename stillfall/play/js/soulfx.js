// The soul stage, as light. Read by shaders.js (the water), split.js (the walls your wings throw up) and soul.js (the souls and the creatures' reflections).
// uSoul: how much of it there is. uSoulZ: where it starts and ends along the way (metres from the floating origin), and the height of the water.
// uSoulL: the brightest souls near you, xyz and how bright. uSoulC: their colours. uSoulW: rings running out over the water, x s from the origin, how far out, how strong

// in every shader
export const SOULH = `uniform float uSoul; uniform vec4 uSoulZ; uniform vec4 uSoulL[8]; uniform vec3 uSoulC[8]; uniform vec4 uSoulW[16]; uniform vec2 uSoHole; // uSoHole: from here to there the ground is the soul stage's own (soulview.js) and the lake is not drawn
uniform vec4 uSoulR,uSoulQ; // the river of souls under the mirror (soulriver.js): from, to, how bright, the flow. Its two bends, and how far it has lifted off at the end
float soulK(vec2 p){ return uSoul*smoothstep(uSoulZ.x,uSoulZ.x+420.,p.y)*smoothstep(uSoulZ.y+160.,uSoulZ.y+10.,p.y); }
// the world under the lake. It is lit, warm and far away, and you only see it where your wings cut the water open
vec3 soulUnder(vec3 d,vec2 at){ vec2 w=at+vec2(d.x,-d.z)/max(-d.y,.12)*380.; d.y=-d.y; float y=max(d.y,0.); vec3 c=mix(vec3(1.15,.62,.34),vec3(.95,.55,.62),smoothstep(0.,.22,y)); c=mix(c,vec3(.92,.42,.58),smoothstep(.2,.85,y));
  vec3 S=normalize(vec3(.3,.22,-1.)); float s=max(dot(d,S),0.); c+=vec3(1.6,1.0,.55)*(pow(s,8.)*.5+pow(s,90.)*2.); vec2 q=w*.0021; float n=ts(q+uTime*.003).r*.6+ts(q*2.7-uTime*.005).g*.4; c=mix(c,vec3(1.3,1.0,.9),smoothstep(.5,.78,n)*.7); c*=.8+.35*ts(q*7.).b; return c; }
// the river of souls, glowing under the mirror along the way: a wide soft band, a bright thread down its middle, streaks that run with it, and souls in it like sparks
vec3 soulRiver(vec2 p,float D){ float rk=uSoulR.z*smoothstep(uSoulR.x,uSoulR.x+380.,p.y)*smoothstep(uSoulR.y+40.,uSoulR.y-260.,p.y)*(1.-.8*uSoulQ.z*smoothstep(uSoulR.y-1500.,uSoulR.y-900.,p.y)); if(rk<.003) return vec3(0.);
  float px=92.*sin(p.y/830.+uCt.x)+38.*sin(p.y/337.+uCt.y), wd=28.+10.*sin(p.y/410.+uSoulQ.x)+6.*sin(p.y/173.+uSoulQ.y), rx=(p.x-px)/wd; if(abs(rx)>3.5) return vec3(0.);
  float fl=uSoulR.w; vec2 fq=vec2(p.x*.0078125+sin(p.y*.015625)*.04,(p.y-fl*70.)*.001953125); float n=ts(fq).r*.6+ts(fq*vec2(2.,4.)+.37).g*.4, band=exp(-rx*rx*.75), core=exp(-rx*rx*4.);
  vec2 g=vec2(p.x*.25,(p.y-fl*52.)*.125), id=floor(g), f=fract(g)-.5; float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453); vec2 o=vec2(fract(h*13.13),fract(h*7.77))-.5; float sp=smoothstep(.14,.0,length(f-o*.6))*step(.78,h)*smoothstep(.15,.8,band)*smoothstep(1100.,90.,D);
  vec3 c=vec3(.10,.24,.62)*band*(.3+.9*smoothstep(.35,.78,n))*.34+vec3(.42,.70,1.)*core*.20*(.45+n)+vec3(.75,.9,1.2)*sp*(.75+.45*sin(uTime*2.7+h*60.));
  return c*rk; }
// how the souls light a thing: a soft pool round each one
vec3 soulLit(vec3 P,vec3 N){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ vec4 L=uSoulL[i]; if(L.w<=0.) continue; vec3 q=L.xyz-P; float d2=dot(q,q); c+=uSoulC[i]*L.w*max(dot(N,q*inversesqrt(d2+.01))*.8+.2,0.)*240./(d2+240.); } return c; }
`;

// in the ground: the lake. A black mirror, still but for rings, holding the sky, the souls and the light of your own core
export const SOULF = `
vec3 soulWater(vec3 col,vec2 p,vec3 P,vec3 V,float D,vec3 T){ float K=soulK(p); if(K<.003) return col;
  // rings: each one a short train of crests, longer the further out it has run
  vec2 g=vec2(0.); float fo=0.; for(int i=0;i<16;i++){ vec4 w=uSoulW[i]; if(w.w<=0.) continue; vec2 d=p-w.xy; float l=length(d)+.01, e=l-w.z, lw=1.6+w.z*.045, en=exp(-e*e/(lw*lw*2.2)); if(en<.002) continue; float ph=e/lw*3.14159; g+=d/l*cos(ph)*en*w.w*3.14159/lw*.55; fo+=en*w.w*smoothstep(.3,1.,sin(ph))*.5; }
  g+=((ts(p*.0021+vec2(uTime*.0013,0.)).rg-.5)*.010+(ts(p*.019-vec2(0.,uTime*.006)).ba-.5)*.006*smoothstep(240.,30.,D));
  vec3 N=normalize(vec3(-g.x,1.,g.y)); vec3 R=reflect(-V,N); R.y=abs(R.y)+.002; R=normalize(R);
  float iv=1.-max(dot(N,V),0.), fr=.30+.70*pow(iv,4.);
  vec3 c=min(skyMap(R),vec3(8.))*fr*.92+uAmb*.010;
  // the souls, upside down in it, drawn out a little the way reflections are on water
  for(int i=0;i<8;i++){ vec4 L=uSoulL[i]; if(L.w<=0.) continue; vec3 q=L.xyz-P; float t=dot(q,R); if(t<=0.) continue; vec3 m=q-R*t; m.y*=.42; float d2=dot(m,m), r=1.2+t*.012; c+=uSoulC[i]*L.w*(exp(-d2/(r*r))*.55+r*r/(d2+r*r)*.05)*fr/(1.+t*.004);
    vec2 h=p-vec2(L.x,-L.z); float y=max(L.y-P.y,.5); c+=uSoulC[i]*L.w*.022*y*y/(dot(h,h)*1.6+y*y)/(1.+y*.08); }
  // your own core in it
  { vec3 q=uShip.xyz-P; float t=dot(q,R); if(t>0.){ vec3 m=q-R*t; m.y*=.42; float d2=dot(m,m); c+=uShipL*(exp(-d2*.8)*1.1+.04/(d2+.6))*fr; } }
  c+=(uSunC*.10+uAmb*.25)*fo;
  // the river of souls, under the water: most of it where you look down into the lake, less where the mirror takes over
  c+=soulRiver(p,D)*(1.-fr*.6);
  // where your wings cut it open you see down into the world underneath
  float op=smoothstep(.08,.5,T.r*1.2+T.b*.35); if(op>.002){ vec3 dn=refract(-V,vec3(0.,1.,0.),.75); c=mix(c,soulUnder(dn,p)*(.6+.6*smoothstep(.2,.8,T.r)),op*.95); }
  return mix(col,c,K); }
// the walls your wings throw up: dark water, and the warm light of the world under it coming up through their feet
vec3 soulWall(vec3 col,vec2 p,float v,vec3 N,vec3 V){ float K=soulK(p); if(K<.003) return col; vec3 R=reflect(-V,N); R.y=abs(R.y)+.01; vec3 c=min(skyMap(normalize(R)),vec3(6.))*.32+soulLit(vec3(p.x,v*3.,-p.y),N)*.25;
  c+=soulUnder(vec3(V.x,-.4,V.z),p)*pow(1.-v,3.)*.22; return mix(col,c,K); }
`;

// a soul: a soft round light with a breath of flame above it. iP xyz size, iC colour and how bright. MIRROR draws it again under the water
export const soulVS = `${'@HEAD@'}attribute vec4 iP,iC; uniform float uWl; varying vec2 vU; varying vec4 vC; varying float vF;
void main(){ vU=position.xy; vC=iC; vec3 c=iP.xyz; float s=iP.w;
#ifdef MIRROR
  c.y=2.*uWl-c.y; vU.y=-vU.y;
#endif
  vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 w=c+rt*position.x*s+up*position.y*s*1.6;
#ifdef MIRROR
  w=c+rt*position.x*s*.8+up*position.y*s*2.5;
#endif

  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vF=length(c-cameraPosition);
#ifdef MIRROR
  float t=(cameraPosition.y-uWl)/max(cameraPosition.y-w.y,1e-3); vec3 H=cameraPosition+(w-cameraPosition)*clamp(t,0.,1.); vec4 hc=projectionMatrix*viewMatrix*vec4(H,1.); gl_Position.z=(hc.z/hc.w-2e-5)*gl_Position.w;
#endif
}`;
export const soulFS = `${'@HEAD@'}varying vec2 vU; varying vec4 vC; varying float vF;
void main(){ vec2 u=vU; float r=length(u*vec2(1.,.62)+vec2(0.,.22)); float core=exp(-r*r*70.), mid=exp(-r*r*10.)*.42, halo=exp(-r*3.4)*.14, fl=exp(-pow(abs(u.x)*3.6/(1.-clamp(u.y,0.,.95)),2.))*smoothstep(-.1,.3,u.y)*smoothstep(1.,.2,u.y)*.22;
  float e=smoothstep(1.,.7,length(u)); vec3 c=(vC.rgb*(core*2.2+mid+halo+fl)+vec3(.9,.95,1.)*core*1.2)*vC.a*e; c*=mix(1.,.55,smoothstep(1800.,5200.,vF));
#ifdef MIRROR
  c*=.26*(.6+.4*smoothstep(-1.,.2,u.y));
#endif
  gl_FragColor=vec4(c,0.); }`;

// the creatures' own light and their reflections. Patches beastVS and beastFS (shaders.js) into copies of their own, nothing shared is changed
export function beastSoul(vs, fs, mirror) {
  fs = fs.replace('c+=al*boltL(vP,N)*1.6;', 'c+=al*boltL(vP,N)*1.6; c+=al*soulLit(vP,N)*1.4+(al+.05)*vec3(.16,.24,.36)*pow(1.-max(dot(N,V),0.),2.6)*.9;');
  if (!mirror) return [vs, fs];
  vs = vs.replace('uniform vec3', 'uniform float uWl; uniform vec3').replace('vG=q.y-land(vec2(q.x,-q.z)).x; gl_Position=projectionMatrix*viewMatrix*q;',
    'vG=abs(q.y-uWl)+2.; vN.y=-vN.y; gl_Position=projectionMatrix*viewMatrix*q; { float t=(cameraPosition.y-uWl)/max(cameraPosition.y-q.y,1e-3); vec3 H=cameraPosition+(q.xyz-cameraPosition)*clamp(t,0.,1.); vec4 hc=projectionMatrix*viewMatrix*vec4(H,1.); gl_Position.z=(hc.z/hc.w-2e-5)*gl_Position.w; }');
  fs = fs.replace('gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }', 'gl_FragColor=vec4(fogged(c*.62,rp,30.)*.80,.80); }');
  return [vs, fs];
}
