GO(0, 300, 5); await READY('dozer'); const o=BE(); NR(60); const k=3.1; globalThis.CM=(x,y,z,tx,ty,tz,fov=46,arm=0)=>{ CAMX={x:o.x+x*k,y:o.y+y*k,s:o.s+z*k,tx:o.x+tx*k,ty:o.y+ty*k,ts:o.s+tz*k,fov,roll:0,arm}; };
CM(-14,20,-72,0,22,0,46,0); NR(1); SH(2,1); return [o.x,o.y,o.s, V.r.info.render.triangles].join();
//SHOT dz_front
CM(-4,34,-34,0,37,0,46,1); NR(20); SH(2,1);
//SHOT dz_face
