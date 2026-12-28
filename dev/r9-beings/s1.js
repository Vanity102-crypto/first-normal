GO(6, 3400, 5); await READY('sleeper'); const o=BE(); NR(60); const k=1.2; globalThis.CM=(x,y,z,tx,ty,tz,fov=46)=>{ CAMX={x:o.x+x*k,y:o.y+y*k,s:o.s+z*k,tx:o.x+tx*k,ty:o.y+ty*k,ts:o.s+tz*k,fov,roll:0}; };
CM(170,108,-215,-22,92,-14,50); NR(1); SH(2,1); return [o.x,o.y,o.s, V.r.info.render.triangles].join();
//SHOT sl_side
CM(75,112,-62,14,104,14,50); SH(2,1);
//SHOT sl_eye
