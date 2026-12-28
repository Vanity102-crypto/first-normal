// the whole fight, one frame every few seconds. WHAT nothing; T0,T1 seconds from the wake; Q quality
globalThis.w=sf.warden; const E=process.env, out=[]; GO(3,+(E.AT||4100),5); let t=null, nx=+(E.T0||0), st=+(E.ST||4), T1=+(E.T1||40), n=0;
for(let i=0;i<30*200;i++){ const p=sf.s.p, r=w.rings.find(o=>o.on&&o.s>p.s-5); if(w.st==='fight'&&r) p.vx=Math.max(-60,Math.min(60,(r.x-p.x)*1.2)); p.inv=1; w.wound=0; NR(1); if(t==null&&w.st==='wake') t=i; const s=t==null?-1:(i-t)/30; if(s>=nx){ SH(+(E.QL||2),2); const nm='f_'+(E.TAG||'a')+String(n++).padStart(2,'0'); shot(nm); out.push(nm+' '+s.toFixed(1)+' '+w.st+' '+w.anim+' '+(w.act?w.act.k:'')+' h'+w.hits+' dw'+Math.round(w.b.s-p.s)); nx+=st; } if(s>T1||w.done) break; }
return out.join('\n');
