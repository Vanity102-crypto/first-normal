// The spiral hands from Callum's drawing, made for the soul stage: four of them on paper, black ones covered in white spirals and white ones covered in black, reaching in from the edges.
// Here they come up out of the dark on both sides of the river and reach over it, and one lies in the giant's lake for you to ride. As you come near, the spirals light up and turn.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { E, sculpt } from './sculpt.js';
import { limb } from './clay.js';
import { SOLAND } from './soulland.js';
import { FING } from './soulreach.js';
export function hand() {
  const f3 = (p) => [p[0], p[1], 0], p = [E(0.8, 1.5, 0, 5.4, 7.4, 3.4, { k: 1.8 }), E(1.4, -4.5, 0, 4.8, 6, 3.5, { k: 1.8 }), ...FING.flatMap(([P, r]) => limb(P.map(f3), r, 22, { k: 1.5 }))];
  const m = sculpt(p, 0.42, null), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.N, 3)); g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(m.P.length / 3), 1)); g.setIndex(Array.from(m.I)); return g; }
// where the spirals are on the drawing: middle x, y, how big, which way round, and where its tail lets go. Same places, same turns
const SP = [[-4.3, 17.6, 2.5, 1, 2.2], [-1.9, 12.0, 2.3, -1, 4.0], [0.2, 7.0, 2.2, 1, 5.0], [-10.6, 10.8, 3.0, 1, 1.0], [-6.0, 7.2, 2.1, -1, 3.2], [-0.9, 1.6, 2.7, -1, 5.4], [-15.9, 5.9, 2.3, 1, 0.4], [-13.2, 2.4, 2.0, -1, 2.8], [-8.6, 1.9, 1.9, 1, 4.4], [-3.0, -1.5, 1.7, -1, 1.8], [3.0, -2.2, 2.0, 1, 0.8], [-7.9, -6.6, 1.6, 1, 2.4], [-2.6, -9.2, 1.8, -1, 4.9], [2.7, -8.0, 2.8, 1, 1.6], [1.4, -13.4, 2.6, -1, 3.0], [2.8, -19.0, 2.5, 1, 5.2], [0.9, -24.5, 2.7, -1, 1.1], [2.6, -30.4, 2.8, 1, 3.6], [4.0, 3.6, 2.3, -1, 0.2], [0.6, -36.5, 2.8, 1, 2.0], [8.0, -15.8, 2.4, 1, 1.0], [-4.4, -18.6, 2.4, -1, 2.0], [8.4, -22.6, 2.5, -1, 4.0], [-4.8, -26.2, 2.5, 1, 0.5], [8.0, -29.4, 2.4, 1, 3.0], [-4.4, -33.6, 2.5, -1, 5.0]];
const V = (a) => a.map((v) => v.toFixed(3)).join(',');
export const handVS = `${S.HEAD}${SOLAND}attribute float aE; attribute vec4 iQ; varying vec3 vP,vN,vO; varying vec4 vI; void main(){ vec3 o=position, n=normal; float k=smoothstep(3.,19.,length(o.xy))*step(-7.5,o.y), a=-iQ.y*.16*k*step(-.5,iQ.y); if(iQ.y<-.5){ float bk=clamp((-o.y-9.)/40.,0.,1.); o.z-=bk*bk*8.85; } float c=cos(a), s=sin(a); mat2 R=mat2(c,s,-s,c); o.xy=R*o.xy; n.xy=R*n.xy; // the fingers move a little, and close a little as you come
  vec4 q=instanceMatrix*vec4(o,1.); vO=position; vP=q.xyz; mat3 m=mat3(instanceMatrix); vN=normalize(m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); vI=iQ; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
// iQ: how lit the spirals are, how far the fingers have closed (-1: the one that lies in the water, its arm bent down under it), its own number, 0 a white hand and 1 a black one
export const handFS = (LITE) => `${S.HEAD}${SOLAND}${S.GROUND}${LITE}varying vec3 vP,vN,vO; varying vec4 vI;
float curl(vec2 p,float T,out float hot){ float o=0.; hot=0.; vec3 c[${SP.length}]=vec3[${SP.length}](${SP.map((q) => `vec3(${V([q[0], q[1], q[2]])})`).join(',')}); vec2 d[${SP.length}]=vec2[${SP.length}](${SP.map((q) => `vec2(${V([q[3], q[4]])})`).join(',')});
  for(int i=0;i<${SP.length};i++){ vec2 q=p-c[i].xy; float R=c[i].z, r=length(q); if(r>R*1.5) continue; float th=atan(q.y,q.x)*d[i].x+d[i].y+T*(.6+.4*fract(float(i)*.37)), a=R/2.35, k=r/a-th*.159155, n=floor(k+.5), e=abs(k-n)*a, tn=(n+fract(th*.159155)); float w=.20+.05*min(r,2.); if(n+th*.159155<2.75) o=max(o,smoothstep(w+max(fwidth(r),.02),w-.04,e)); hot=max(hot,smoothstep(R*1.3,0.,r)); } return o; }
void main(){ vec3 P=vP, rp=P-cameraPosition; float D=length(rp); { vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv), k=smoothstep(4.,15.,D); if(sl<90.&&D<sl-1.) k=min(k,mix(.12,1.,smoothstep(.985,.93,dot(rp,sv)/(D*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; }
  vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; float u=clamp(-P.z-uSoA.x,0.,12099.); vec4 A=soR(u,0),B=soR(u,1); float hot, bk=vI.w, g=tx(vO.xy*.043+vO.z*.02).r*.6+tx(vO.xy*.21+vO.z*.1).g*.4, T=vI.x*uTime*1.7*(vI.z>.5?1.:-1.), ln=curl(vec2(mix(vO.x,1.7+5.2*atan(vO.x-1.7,abs(vO.z)+.15),smoothstep(-10.,-14.,vO.y)),vO.y),T,hot);
  vec3 al=mix(vec3(.74,.73,.71),vec3(.030,.030,.036),bk)*(.86+.24*g), li=mix(vec3(.03,.03,.04),vec3(.93,.92,.90),bk); al=mix(al,li,ln);
  vec3 c=lit(P,N,V,al,1.,A,B)+al*uAmb*.6; c+=skyBase(reflect(-V,N))*bk*(1.-ln)*(.04+.5*pow(1.-max(dot(N,V),0.),4.)); // the black ones shine like wet stone
  c=mix(c,c*.25+mix(uWmC*.55,uRvC*1.0,bk)+vec3(.35),ln*vI.x*.92)+mix(uWmC,uRvC,bk)*hot*vI.x*.14; gl_FragColor=vec4(fogged(c,rp,P.y-A.y+60.),0.); }`;
