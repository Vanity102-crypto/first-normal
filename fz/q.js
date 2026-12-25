const fs=require('fs'),g=n=>fs.readFileSync('/tmp/claude-tool-results/cccbc668-66db-5a7f-bfe1-326c9736efb7/'+n,'utf8');
const c=g('mcp-claude-artifacts-blob-1798129489971-cq5wk0-27239635.html'),m=g('mcp-claude-artifacts-blob-1798129490342-v60tt6-9cf31822.html');
const Q=eval(c.slice(c.indexOf('const Q=')+8,c.indexOf('];\nconst POOLS')+1)),bad=/\b(her|she)\b|peterson|worksheet|\bsheet\b|from class|slide|textbook/i;
const NM={u1:'Atoms and moles',c4:'Reactions',c9:'Gases',ch8:'Bonding orbitals',sheet:'Equations',heat:'Heat',light:'Light',atoms:'The table',bonds:'Bonds',shapes:'Shapes'};
const out=[];for(const q of Q){if(bad.test(JSON.stringify([q[3],q[4],q[5]])))continue;out.push(['c',NM[q[0]],q[3].replace(/…$/,' ...').replace(/ \.\.\.$/,'...'),q[4],q[5]+(q[6]?' It comes to '+q[6]+'.':'')])}
const M=eval(m.slice(m.indexOf('const MCQ = ')+12,m.indexOf('].map(([t, q, c, a, w], i)')+1)),MN={choice:'Choices',sd:'Supply and demand',gdp:'GDP',growth:'Growth',unemp:'Jobs',infl:'Prices'};
for(const[t,q,o,a,w]of M){if(bad.test(q+w))continue;out.push(['e',MN[t],q,[o[a],...o.filter((_,i)=>i!==a)],w])}
const E=eval(m.slice(m.indexOf('const SD_EVENTS = ')+18,m.indexOf('];\nfunction sdOutcome')+1));
fs.writeFileSync('q.json',JSON.stringify({Q:out,E}));const n=k=>out.filter(q=>q[0]===k).length;console.log(Q.length,n('c'),n('e'),E.length,out.filter(q=>q[2].length>150||q[3].some(o=>o.length>95)).length);console.log(out.filter(q=>/—|;/.test(JSON.stringify(q))).length)
