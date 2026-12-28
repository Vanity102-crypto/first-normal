// Two of Callum's drawings, made for the soul stage. The spiral hands: four of them on paper, black ones covered in white spirals and white ones covered in black, reaching in from the edges.
// Here they come up out of the dark on both sides of the river and reach over it, and one lies in the giant's lake for you to ride. As you come near, the spirals light up and turn.
// And the tall flat-headed one, with its two slits for eyes and the long ribbons off its head: a few of them stand about and watch you go by, and do nothing else.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { E, sculpt } from './sculpt.js';
import { limb, both } from './clay.js';
import { SOLAND } from './soulland.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the hand as it is on the paper, a tenth of its size there: each finger as a line of points and how thick. y up, the fingers reaching to -x, the arm going down
export const FING = [[[[0.5, 4], [-1.2, 10], [-3.2, 15], [-4.6, 19.5]], [3.4, 2.9, 2.9, 2.75]], [[[-1.5, 3], [-6, 7.2], [-10.5, 10.6], [-14.6, 13.6]], [3.2, 2.9, 2.9, 2.6]], [[[-1.5, -1.5], [-7, 1.2], [-12.5, 3.4], [-17.8, 5.0]], [3.2, 2.85, 2.8, 2.55]], [[[1.2, -9.6], [-3, -8.8], [-6.4, -7.3], [-9.8, -5.7]], [2.8, 2.1, 2.2, 1.95]], [[[1.6, -6], [2.2, -14], [2.0, -30], [1.6, -62]], [5.2, 4.7, 5.2, 6.4]]];
export const PALM = [[1.2, 3, 5.0], [1.4, -3.5, 5.2]]; // two balls that make the palm, and how thick it is there
export function hand() {
  const f3 = (p) => [p[0], p[1], 0], p = [E(0.8, 1.5, 0, 5.4, 7.4, 3.4, { k: 1.8 }), E(1.4, -4.5, 0, 4.8, 6, 3.5, { k: 1.8 }), ...FING.flatMap(([P, r]) => limb(P.map(f3), r, 22, { k: 1.5 }))];
  const m = sculpt(p, 0.42, null), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.N, 3)); g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(m.P.length / 3), 1)); g.setIndex(Array.from(m.I)); return g; }
// the flat-headed one, 40 high: a wide body, arms down to the ground, two short legs, a neck, a head like a dish with a knob on it, and two long ribbons
export function watcher() {
  const p = [...limb([[0, 9.5, 0], [0, 17, 0], [0, 24.5, 0], [0, 28.6, 0]], [6.2, 7.0, 7.6, 4.2], 20, { k: 2.4 }), E(0, 25.5, 0, 9.6, 3.6, 5.0, { k: 2.4 }),
    ...both((d) => limb([[d * 8.4, 26, 0], [d * 11.4, 20, -0.4], [d * 12.6, 11, -0.8], [d * 13.2, 1.8, -1.2]], [3.4, 3.0, 2.8, 3.0], 22, { k: 1.5 })), ...both((d) => limb([[d * 3.2, 11, 0], [d * 3.7, 5.5, -0.2], [d * 3.9, 1.6, -0.5]], [3.4, 2.8, 2.7], 12, { k: 1.0 })),
    ...limb([[0, 27, 0], [-0.4, 31, -0.2], [-0.8, 34.4, -0.4]], [3.2, 2.5, 2.9], 10, { k: 1.2 }), E(-0.8, 36, -0.6, 8.0, 2.5, 5.2, { k: 0.8 }), ...limb([[-2.2, 37.6, -0.4], [-2.3, 40.2, -0.4]], [1.35, 1.25], 5, { k: 0.5 }),
    ...both((d) => limb([[d * 7.2 - 0.8, 36.6, -0.2], [d * 10.4, 35.4, 0.8], [d * 11.4, 30, 1.8], [d * 14.6, 21, 2.6], [d * 18.2, 12.5, 3.0]], [0.9, 0.75, 0.62, 0.55, 0.3], 34, { k: 0.4 }))];
  const m = sculpt(p, 0.36, null), P = [...m.P], N = [...m.N], n = P.length / 3, A = Array(n).fill(-0.25), I = [...m.I]; const put = (g, e) => { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) A.push(e); for (const i of g.index.array) I.push(b + i); };
  for (const x of [-4.1, 2.4]) { put(new THREE.SphereGeometry(1, 18, 10).scale(2.1, 0.5, 0.7).rotateY(x < 0 ? 0.30 : -0.22).translate(x, 36.0, -5.15), -1); put(new THREE.SphereGeometry(1, 14, 8).scale(1.7, 0.20, 0.4).rotateY(x < 0 ? 0.30 : -0.22).translate(x, 36.0, -5.62), 0.55); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); return g;
}
// where the spirals are on the drawing: middle x, y, how big, which way round, and where its tail lets go. Same places, same turns
const SP = [[-4.3, 17.6, 2.5, 1, 2.2], [-1.9, 12.0, 2.3, -1, 4.0], [0.2, 7.0, 2.2, 1, 5.0], [-10.6, 10.8, 3.0, 1, 1.0], [-6.0, 7.2, 2.1, -1, 3.2], [-0.9, 1.6, 2.7, -1, 5.4], [-15.9, 5.9, 2.3, 1, 0.4], [-13.2, 2.4, 2.0, -1, 2.8], [-8.6, 1.9, 1.9, 1, 4.4], [-3.0, -1.5, 1.7, -1, 1.8], [3.0, -2.2, 2.0, 1, 0.8], [-7.9, -6.6, 1.6, 1, 2.4], [-2.6, -9.2, 1.8, -1, 4.9], [2.7, -8.0, 2.8, 1, 1.6], [1.4, -13.4, 2.6, -1, 3.0], [2.8, -19.0, 2.5, 1, 5.2], [0.9, -24.5, 2.7, -1, 1.1], [2.6, -30.4, 2.8, 1, 3.6], [4.0, 3.6, 2.3, -1, 0.2], [0.6, -36.5, 2.8, 1, 2.0]];
const V = (a) => a.map((v) => v.toFixed(3)).join(',');
export const handVS = `${S.HEAD}${SOLAND}attribute float aE; attribute vec4 iQ; varying vec3 vP,vN,vO; varying vec4 vI; void main(){ vec3 o=position, n=normal; float k=smoothstep(3.,19.,length(o.xy))*step(-7.5,o.y), a=(sin(uTime*.6+iQ.z*40.+o.y*.05)*.045-iQ.y*.16)*k; float c=cos(a), s=sin(a); mat2 R=mat2(c,s,-s,c); o.xy=R*o.xy; n.xy=R*n.xy; // the fingers move a little, and close a little as you come
  vec4 q=instanceMatrix*vec4(o,1.); vO=position; vP=q.xyz; mat3 m=mat3(instanceMatrix); vN=normalize(m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); vI=iQ; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
// iQ: how lit the spirals are, how far the fingers have closed, its own number, 0 a white hand and 1 a black one
export const handFS = (LITE) => `${S.HEAD}${SOLAND}${S.GROUND}${LITE}varying vec3 vP,vN,vO; varying vec4 vI;
float curl(vec2 p,float T,out float hot){ float o=0.; hot=0.; vec3 c[${SP.length}]=vec3[${SP.length}](${SP.map((q) => `vec3(${V([q[0], q[1], q[2]])})`).join(',')}); vec2 d[${SP.length}]=vec2[${SP.length}](${SP.map((q) => `vec2(${V([q[3], q[4]])})`).join(',')});
  for(int i=0;i<${SP.length};i++){ vec2 q=p-c[i].xy; float R=c[i].z, r=length(q); if(r>R*1.5) continue; float th=atan(q.y,q.x)*d[i].x+d[i].y+T*(.6+.4*fract(float(i)*.37)), a=R/2.35, k=r/a-th*.159155, n=floor(k+.5), e=abs(k-n)*a, tn=(n+fract(th*.159155)); float w=.20+.05*min(r,2.); if(n+th*.159155<2.75) o=max(o,smoothstep(w+max(fwidth(r),.02),w-.04,e)); hot=max(hot,smoothstep(R*1.3,0.,r)); } return o; }
void main(){ vec3 P=vP, rp=P-cameraPosition; float D=length(rp); { vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv), k=smoothstep(4.,15.,D); if(sl<90.&&D<sl-1.) k=min(k,mix(.12,1.,smoothstep(.985,.93,dot(rp,sv)/(D*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; }
  vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; float u=clamp(-P.z-uSoA.x,0.,12099.); vec4 A=soR(u,0),B=soR(u,1); float hot, bk=vI.w, g=tx(vO.xy*.043+vO.z*.02).r*.6+tx(vO.xy*.21+vO.z*.1).g*.4, T=vI.x*uTime*1.7*(vI.z>.5?1.:-1.), ln=curl(vO.xy,T,hot)*smoothstep(-.02,.10,abs(normalize(vN).z)*0.+1.);
  vec3 al=mix(vec3(.90,.885,.86),vec3(.030,.030,.036),bk)*(.86+.24*g), li=mix(vec3(.03,.03,.04),vec3(.93,.92,.90),bk); al=mix(al,li,ln);
  vec3 c=lit(P,N,V,al,1.,A,B)+al*uAmb*.6; c+=skyBase(reflect(-V,N))*bk*(1.-ln)*(.04+.5*pow(1.-max(dot(N,V),0.),4.)); // the black ones shine like wet stone
  c=mix(c,c*.25+mix(uWmC*.55,uRvC*1.0,bk)+vec3(.35),ln*vI.x*.92)+mix(uWmC,uRvC,bk)*hot*vI.x*.14; gl_FragColor=vec4(fogged(c,rp,P.y-A.y+60.),0.); }`;
// ---- where they are. [where, which side, black or white, how high the middle of the palm is over the floor, how big, how far out the arm stands]
export const HANDSET = [[6590, -1, 0, 66, 4.3, 50], [6720, 1, 1, 70, 4.5, 50], [6880, -1, 1, 72, 4.6, 50], [6880, 1, 0, 60, 4.2, 56], [7110, 1, 1, 70, 4.6, 50], [7200, -1, 0, 66, 4.4, 50], [7400, -1, 1, 74, 4.9, 54], [7400, 1, 0, 58, 4.3, 58], [7560, 1, 1, 72, 4.4, 50], // over the high river
  [3042, 1, 0, 84, 2.9, 14], [4012, -1, 1, 78, 3.0, 14], [4012, 1, 0, 66, 2.8, 16], [4565, -1, 0, 82, 2.9, 14], // out of the walls of the ravine
  [10395, -1, 1, 30, 7.0, 60], [10395, 1, 0, 30, 7.0, 60]]; // and two at the foot of the climb that lift the whole river up
export const RIDE = { u: 9640, x: 46, k: 5.2, y: 3 }; // the one that lies in the giant's lake, white, back of the hand up, its fingers pointing the way you go
// how high the ridden hand is at a place on the lake (x from the middle of the lake, u along), over the water: its arm comes up out of the water like a ramp
const L2 = (px, py, a, b) => { const X = b[0] - a[0], Y = b[1] - a[1], t = clamp(((px - a[0]) * X + (py - a[1]) * Y) / (X * X + Y * Y), 0, 1); return [Math.hypot(px - a[0] - X * t, py - a[1] - Y * t), t]; };
const TURN = -0.62, CT = Math.cos(TURN), ST = Math.sin(TURN); // turned so the middle finger points up the lake
export const RQ = [Math.PI / 2, TURN];
export function rideTop(dx, du) { const { k } = RIDE, X = (dx - RIDE.x) / k, Y = (du - RIDE.u) / k; if (Math.abs(X) > 34 || Y < -70 || Y > 24) return -1e3; const x = X * CT + Y * ST, y = -X * ST + Y * CT; let h = -1e3; const see = (d, r, dip) => { if (d < r) { const v = Math.sqrt(r * r - d * d) - dip; if (v > h) h = v; } };
  for (let j = 0; j < FING.length; j++) { const [P, r] = FING[j]; for (let i = 0; i < P.length - 1; i++) { const [d, t] = L2(x, y, P[i], P[i + 1]), q = r[i] + (r[i + 1] - r[i]) * t; see(d, q, 0); } } see(Math.hypot((x - 0.8) / 5.4, (y - 1.5) / 7.4) * 3.4, 3.4, 0); see(Math.hypot((x - 1.4) / 4.8, (y + 4.5) / 6) * 3.5, 3.5, 0); const back = clamp((-y - 9) / 40, 0, 1); return h < -100 ? h : h * k + RIDE.y - back * back * 46; }
