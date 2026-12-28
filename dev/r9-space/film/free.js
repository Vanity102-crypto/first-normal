fromSt('heart',6); fly(1); k.rung=7; k.go('free'); let o=[]; for(let i=0;i<9;i++){ fly([0.6,1,1,1,1,1,1.2,2.5,4][i]); if(i>6) run(70); await snap('en_'+i,0.9); o.push(k.T.toFixed(1)); } return o;
