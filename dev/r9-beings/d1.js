const T=(await import('/home/claude/first-normal/stillfall/play/js/terrain.js')).height;
GO(0, 300, 5); await READY('dozer'); const o=BE(); NR(60); const k=3.1; globalThis.CM=(x,y,z,tx,ty,tz,fov=46,arm=0)=>{ const X=o.x+x*k,S=o.s+z*k; CAMX={x:X,y:Math.max(o.y+(y+6)*k,T(X,S)+8),s:S,tx:o.x+tx*k,ty:o.y+(ty+6)*k,ts:o.s+tz*k,fov,roll:0,arm}; };
CM(-8,18,-72,0,20,0,46,0); NR(1); SH(2,1); return [o.x,o.y,o.s, V.r.info.render.triangles].join();
//SHOT dz_front
CM(-8,18,-72,0,20,0,46,1); NR(40); SH(2,1);
//SHOT dz_open
CM(-6,30,-34,0,32,0,46,1); NR(30); SH(2,1);
//SHOT dz_face
