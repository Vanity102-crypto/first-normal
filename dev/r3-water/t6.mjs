const J=process.argv[2];
const { checkWorld } = await import(J+'check.js');
for (const i of [0,1,2,3,4,5,6,7,8,9,10]) { const r=checkWorld(i); console.log(i,'done',r.done,'t',r.t,'hurt',r.hurt,'rings',r.took.length+'/'+r.rings); }
