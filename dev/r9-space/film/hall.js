fromSt('heart',5); let o=[]; for(let i=0;i<9;i++){ fly([1.2,1.4,1.6,2.2,2.2,2.2,2.2,1.4,1.4][i]); await snap('hh_'+i,0.9); o.push([k.st,k.T.toFixed(1),k.rung,Math.round(k.Q.D),k.Q.st]); } return o;
