// The blood moon over Shelf. A world can hang a moon in its sky with moon: [azimuth, elevation, how big (radians across, half), colour, strength].
// It is the moon in the middle of an eclipse: the whole face lit a deep red by the light coming round the earth, brighter on one edge,
// with dark seas, a darker rim, and a red haze round it. The light of the world (its sun) comes from the same place, so the mesas throw long red shadows.
// shaders.js puts MOONH in the sky. The world's palette (view.js) hands it uMoon (where, how big) and uMoonC (its colour).
export const MOONH = `
uniform vec4 uMoon; uniform vec3 uMoonC;
#ifdef FULLSKY
void moon(vec3 d,inout vec3 c,inout vec3 far){
  vec3 C=normalize(uMoon.xyz); float r=uMoon.w, cs=dot(d,C); if(cs<.5) return; float a=acos(min(cs,1.)), k=a/r;
  c+=uMoonC*(.10*exp(-max(k-1.,0.)*1.6)+.05*exp(-max(k-1.,0.)*.35))*smoothstep(-.02,.1,d.y); // the haze it lights round itself
  if(k>1.04) return;
  vec3 X=normalize(cross(C,vec3(0.,1.,0.))), Y=cross(X,C); vec2 u=vec2(dot(d,X),dot(d,Y))/sin(r); float l=length(u), z=sqrt(max(1.-l*l,0.));
  vec3 n=vec3(u,z); vec2 m=u/(1.+z)*1.7+vec2(.31,.17); // the face, as if it were a ball: seas and craters stay put on it
  float se=ts(m*.55).r*.62+ts(m*1.4+.3).g*.38, sea=smoothstep(.46,.62,se), cr=smoothstep(.70,.80,ts(m*3.1+.7).b)*.5;
  float lit=.42+.58*smoothstep(-.9,.9,dot(n,normalize(vec3(.55,.62,.35)))); // the edge furthest from the shadow of the earth is the bright one
  vec3 col=uMoonC*mix(vec3(1.),vec3(.62,.50,.48),sea)*(1.-cr*.35)*lit*(.55+.45*pow(z,.6));
  col+=uMoonC*vec3(1.,.55,.30)*pow(1.-z,4.)*.35*lit; // a thin warmer ring at the very edge, where the air of the earth bends the light
  float e=smoothstep(1.,.985,l)*smoothstep(-.015,.02,d.y); far*=1.-e; c=mix(c,col,e); }
#endif
`;
