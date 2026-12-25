const C=require('./core.js'),fs=require('fs');const load=()=>{const d=JSON.parse(fs.readFileSync('base.json'));return new C.Net(Float32Array.from(new Int8Array(new Uint8Array(Buffer.from(d.q,'base64')).buffer),v=>v/127*d.m))};
const T=270,habit={
circler:(b,t)=>t%40<30?(b.k=(b.k||0)+(t%2?1:0))%8:C.worker(b.rm,b,t,b.m||(b.m={idle:0})),
pacer:(b,t)=>t%60<42?(Math.floor(t/5)%2?0:4):C.worker(b.rm,b,t,b.m||(b.m={idle:0})),
zig:(b,t)=>Math.floor(t/2)%2?7:1&&(Math.floor(t/40)%2?5:7)*0+(Math.floor(t/2)%2?7:1),
jitter:(b,t)=>Math.random()*9|0,
still:(b,t)=>t%50<38?8:C.worker(b.rm,b,t,b.m||(b.m={idle:0})),
worker:(b,t)=>C.worker(b.rm,b,t,b.m||(b.m={idle:0}))};
const play=(rm,f)=>{const b=C.body(rm,12);b.rm=rm;const mv=[];for(let t=0;t<T;t++){const a=f(b,t);mv.push(a);C.move(rm,b,a,t)}return mv};
const stats=mv=>{let tr=0,rev=0,st=0,spin=0;for(let i=1;i<mv.length;i++){const d=C.turn(mv[i-1],mv[i]);if(d)tr++;if(d==-4)rev++;spin+=Math.abs(d)==1?1:0;if(mv[i]==8)st++}return `turns ${tr} reversals ${rev} soft ${spin} still ${st}`};
const judge=(net,styles,rm,f,start=12)=>{const b=C.body(rm,start);b.rm=rm;const J=new C.Judge(net,styles);let s=0,top=0,m=0,mx=0,hits=0;for(let t=0;t<T;t++){J.look(rm,b,t);const a=f(b,t),r=J.saw(a);s+=r.over;top+=r.top;m=Math.max(0,m+Math.max(-.6,Math.min(2.2,r.over-.2)));if(m>16){hits++;m=0}C.move(rm,b,a,t)}return[(s/T).toFixed(2),(top/T*100|0)+'%','full '+hits]};
const bot=(net,style)=>(b,t)=>C.pick(net.run(C.see(b.rm,b,t,style)));
let net=load();console.log('base bots',stats(play(C.ROOMS[1],bot(net,0))),judge(net,[0],C.ROOMS[1],bot(net,0)));{const b=C.body(C.ROOMS[2],3);b.rm=C.ROOMS[2];for(let t=0;t<T;t++)C.move(b.rm,b,bot(net,0)(b,t),t);console.log('prints by a bot in a shift',b.n)}
for(const k in habit){net=load();const mv=play(C.ROOMS[0],habit[k]);console.log('\n'+k,'| person',stats(mv),'| judged fresh',judge(net,[0],C.ROOMS[1],habit[k]).join(' '));const mine=C.lessons(C.ROOMS[0],12,mv,1);let t0=Date.now(),l;for(let e=0;e<10;e++)l=net.learn(mine.concat(C.workers(4,270,0)),.004);console.log('  trained',Date.now()-t0+'ms loss',l.toFixed(2),'| bots now',stats(play(C.ROOMS[1],bot(net,1))),'| old bots',stats(play(C.ROOMS[1],bot(net,0))));console.log('  judged after',judge(net,[0,1],C.ROOMS[1],habit[k]).join(' '),'| its own bot',judge(net,[0,1],C.ROOMS[1],bot(net,1)).join(' '))}
