/* Kep the way he started. A round pixel blob, two big eyes, and nothing else to say it with.
 cx cy middle of him, z how many pixels one of his is. o: f face, look [-1..1,-1..1], sq squash, lean, lid 0..3, brow, arms [[x,y]..] in his own pixels, hop */
const kepBlob=(cx,cy,z,o={})=>{const O='#120c22',G='#8fdc2f',D='#4e9a1e',HH='#c9f56a',f=o.f||1,sq=o.sq||0,ln=o.lean||0,X=Math.round(cx),Y=Math.round(cy),q=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect((X+Math.round(x)*z*f+(f<0?-(w-1)*z:0))*u,(Y+Math.round(y)*z)*u,w*z*u,h*z*u)};
 const ry=8-sq,rx=8+sq*.9,by=sq,at=y=>{const k=(y-by)/(ry+.45);return abs(k)>1?-1:rx*Math.sqrt(1-k*k)},off=y=>Math.round(-ln*(y-by)/8);
 for(const[a,b]of o.back||[])arm(a,b,D);
 /* feet do not move, he does */if(o.fy){[-6,2].forEach((x,i)=>{const y=o.fy[i];q(x+1,5,O,2,max(0,y-5));q(x,y,O,4,2)})}else if(!o.air){q(-5+(o.step||0),8,O,3,2);q(3-(o.step||0),8,O,3,2)}else{q(-5,8+by,O,2,3);q(4,8+by,O,2,2)}
 for(let y=-9;y<=9;y++){const w=at(y);if(w<0)continue;const W=Math.round(w),s=off(y);q(s-W,y,O,W*2+1)}
 for(let y=-8;y<=8;y++){const w=at(y+(y<by?-1:1));if(w<0)continue;const W=min(Math.round(at(y))-1,Math.round(w)),s=off(y);if(W<1)continue;q(s-W,y,y>by+ry*.5?D:G,W*2+1);if(y>=by-ry*.72&&y<by-ry*.3)q(s-W+1,y,HH,y<by-ry*.5?3:2)}
 /* two hairs. they always point away from the trouble */const t=Math.ceil(by-ry-.45),h=off(by-ry);q(h-2-(o.wind||0),t-3,O,1,3);q(h+1-(o.wind||0),t-2,O,1,2);
 function arm(a,b,c){const n=Math.max(abs(a[0]-b[0]),abs(a[1]-b[1]))||1;for(const[p,k]of[[1,O],[0,c]])for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;q(Math.round(x)-p,Math.round(y)-p,k,2+p*2,2+p*2)}}
 const L=o.look||[1,0],eh=o.eh||5,ew=4,ex=2+(o.edx||0)+Math.round(ln*.8),ey=Math.round(by-5-(eh-5))+(o.edy||0);for(const s of[0,1]){const x=ex-3+s*5;q(x,ey,'#fff',ew,eh);const P=o.pup||2,px=max(0,min(2-(s?1:0)+(L[0]<0?1:0),Math.round(1+L[0]))),py=max(0,min(eh-P,Math.round((eh-P)/2+L[1]*(eh-P)/2)));q(x+px,ey+py,O,P,P);
  if(o.lid){q(x,ey,G,ew,o.lid);q(x,ey+o.lid-1,O,ew)}if(o.brow){for(let i=0;i<4;i++)q(x+i,ey-2-Math.round((s?3-i:i)*o.brow/3)+(o.brow<0?-1:1)*0,O)}}
 for(const[a,b]of o.arms||[])arm(a,b,G);
 for(const[x,y,s]of o.sweat||[]){q(x,y,'#cffffa');q(x,y+1,'#35e6e0',1,s||2)}};
