const C=[-40,226,-556], R=96, A=117.36, cam=[-190,166+8,-556+260+12];
const sub=(a,b)=>a.map((x,i)=>x-b[i]), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), nz=(a)=>{const l=Math.hypot(...a);return a.map(x=>x/l)}, ssx=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const L=nz([-0.27*0.3-0.85, 0.156*0.3+0.5, -0.95*0.3+0.3]);
for (const off of [98,101,105,110,115]) {
  // a point on the left limb, off radii from centre, perpendicular to view
  const vd=nz(sub(C,cam)); const side=nz([vd[2],0,-vd[0]]); const tgt=C.map((x,i)=>x-side[i]*off);
  const rd=nz(sub(tgt,cam)), ro=sub(cam,C); const b=dot(ro,rd); let h=b*b-dot(ro,ro)+A*A; if(h<0){console.log(off,'miss');continue;} h=Math.sqrt(h); let t0=Math.max(-b-h,0), t1=-b+h; const h2=b*b-dot(ro,ro)+R*R; if(h2>0){const tp=-b-Math.sqrt(h2); if(tp>0) t1=Math.min(t1,tp);}
  const H=(A-R)*.34; let sum=0, li=0; for(let i=0;i<6;i++){ const t=t0+(t1-t0)*(i+.5)/6; const p=ro.map((x,j)=>x+rd[j]*t); const r=Math.hypot(...p); const d=Math.exp(-Math.max(r-R,0)/H); sum+=d; li+=d*ssx(-.38,.42,dot(p.map(x=>x/r),L)); }
  const seg=(t1-t0)/6, od=sum*seg/(A-R), lk=li/Math.max(sum,1e-4); console.log(off, 'seg',seg.toFixed(1),'sum',sum.toFixed(3),'od',od.toFixed(2),'lk',lk.toFixed(2), 'k', (1-Math.exp(-od*1.3)).toFixed(3));
}
