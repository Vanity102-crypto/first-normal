GO(4, 1200, 5); await READY('egel'); const o=BE(), b=V.beings.L.egel; NR(2); const m=b.mesh; const f=[-Math.sin(m.rotation.y),Math.cos(m.rotation.y)]; globalThis.AT=(d,side,h,ty,fov,arm=1)=>{ CAMX={x:o.x+f[0]*d-f[1]*side,s:o.s+f[1]*d+f[0]*side,y:b.gy+h,tx:o.x,ts:o.s,ty:b.gy+ty,fov,roll:0,arm}; };
AT(780,60,300,230,42); NR(1); SH(2,1); return [o.x,o.s,b.gy, V.r.info.render.triangles].join();
//SHOT eg_front
AT(420,-40,320,335,32); SH(2,1);
//SHOT eg_face
