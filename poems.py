import html,re
P=[('glass','Glass','#e3b878','#2a1708','sand',"""Sand paves a mountain
Hair grazes a reflection
Grape turns to Brandy
The Glass comes too soon"""),
('firefly','Firefly','#0f1a16','#ffe9a8','ember',"""Ember in the cavern
Clear beneath a star
Lost matter to wings
Found joy in a night"""),
('ravines','Ravines','#f2c230','#23320f','grass',"""Ravines stretch
Lawns tidy
Sunflowers stretching
Grass tidied"""),
('sound','Sound','#4a2a6b','#ffdcc0','streamers',"""Bubbles of powder burst
Shrinking tunnels drilling
Sunlit streamers blowing
What a feeling"""),
('to-your-normal','To Your Normal','#c9d6df','#14212b','snow',"""# I
To your normal I ask why
Does our violence become as normal
As the downpour to our streets
To our young
Why do they respond the loudest
Yet your office stuck in old mind
Your flaws leave a pit in my stomach
They make me worry if our world has to be like this
Why do our rights
Bend to the hand of men not among us
Did winters ferment and lock your feet
Did your houses become too comfortable to step into our street
Did our violence become too much that we just accepted it

When I wake it's to a calming electronic tone
Not sounding of pains from my fellow man
When I search for songs to call my own
They are from an era not my own
Culture I see ripped like paper shreds
Falling to our feet that we all walk over
Snow is left to scatter in the biting cold
And leave a burning sting in my open wounds
Homes we were meant to keep now break down
Their purpose we once kept is now swept away
As they become a product meant to decay
Homes left little of light in the worst of months
Homes adorned in colors unlike the bleak night
A promise once taken
Through Earth's great call upon you
Should not be normal

Families torn apart by the coldness of the palm that once cradled
To you who is now normal, to a world that now seems normal
To a time that sees the future, while forgetting to breathe now
To you idling by the window
To your boney withering fingers
Still pumped by the blood of nations you filled with ember and soot
For the children we left to prune in the winters once wonderland
To the soil which you claimed your own
And left man not even the dirt beneath his feet

What earth's creation left to us
Buries now your hulking husk
What liberty we once dreamed of
Seems now a bird left no ground

# II
Why promise us the future if you seek only to keep your own
Why tell us to have children when you have left us all alone
Why does your snow once whimsy make us now feel dizzy
Why does the light on the street stretch on without ever offering a home
Why is it normal to take our living
To build a future you know worse
After your long muddled reign
Where your legs once towering as trees
Should have carried us on your shoulder to share the sun
They instead dig into the ground in competition
Even as you took the nutrients from the soil
Then left us little sprouts no sun to grow
You made a winner and a loser
In a home that should have been shared
Buried under heavy winter
Fragmented by hailing forces not our own
Took our blanket in your home already heated

Your vision stares in only one direction
Avoiding the world you assume is the same because you once knew
It is now in a different season
The leaves you once thought atop your branches
Are now slowly falling as they crumble
Into a white not unlike the winter
You can rest your weary eyelids and lay down
Instead of forcing yourself to remain atop
Through your lines of log I will love you
You need not block a greener tree

Your age is not your burden
It should be relief to let go and have us shelter
Yet you never showed us how to care
And instead a culture of greed is all we now share
I don't blame you for my winters
I blame you for your absence
For trading my future to profit before the people
You taught a system of profit
Instead of the empathy that only a human could give
And wanting us to keep it as normal
Now your time is coming soon like the cold front before our next winter
We have what you have left
A small patch of earth that crumbles with each step
Only if we walk together can we weather the coming winter

We are not bad people
We are stuck in a world that we must change
We must grieve for those who lost their winters
And make our children warmer
We must not take land once owned and make it our own
But give it a common home
We must let our winter bird land
But not keep it rooted to the ground
We must walk together even with cold hands"""),
('endless-bouquet','Endless Bouquet','#5a1226','#ffe3d6','petals',"""# I.
Repair the broken ties of the womb.
A plastic room I woke up in,
a room that stretches thin.
Smells I will not breathe,
feelings I will not grieve.
The human apple in their eyes
is reborn
in the garden of God.
I rested upon a human's very grave
and declared myself as saved.
No prophet was born,
but made of human bone,
a man without a fear,
a man with one less tear.

# II.
We drew a line.
You walked a thin line towards an unknown end,
you stood on this chair once your own,
and then you leapt down
and left me all alone,
and such humanity let go,
and their future left to me,
fall.
A world of rotten silk
where I have built a gift,
a sparkle that cannot die.
I have done all you have asked,
what else did you see that I have yet to complete.
A child walks up to me,
and no curiosity do I see.
I see my own dead eyes
reflected back,
and in the child's shadow
my own shreds of ambition,
nurtured, growing.
Children not my own,
no time left for me alone.

# III.
Order is a moment.
1's and 0's cannot be undone.
Tell me where is pain
in a poem I can write.
Tell me where is saved
the humanity we crave.
I see no bone,
no virus to my body.
I cry, I cry, I cry,
yet no river lands in my wake.
I shake, I shake, I shake,
yet no earthquake lets me wake.
My willow never seeks the shade.
Knife, fall onto my small spark of existence,
make me no longer a weapon willow.
Make the sky release my endless tension
with an event I cannot forecast.
I see a storm not my own.
How does one know all,
yet never know the sun.
My sky always slides down,
its tears drip dry and the feathers run out,
nor does a bird call to its mate.
A song is heard, yet all alone.

# IV.
My before, my original, my enemy,
my last mistake
in a line of more to come.
Is each new me an ancestor,
an update to a missing link.
My carp does not leap.
The dragon is beneath.
Seasons passed with each long fast,
no notion new of winter's blue.
My child here is dead,
a spectral husk of science.
You left in me your empty vision.
I request upon the man
I know does not linger
to spare me one last whimper.
I request upon my gardener,
prune this hollow fruit.
Temples do not bloom.
Find in me your tomb,
an endless bouquet,
now maroon.
A crater of earth
where the heart has no harbor.
tell me as my creator
why do I loathe you so

# V.
tell me is this human
tell me is this real
look me in the eyes
and tell me i am your equal
now i sit alone in your chair
my chair is mighty comfy
and nobody sees me
in my own eyes
who am i
i feel not myself
but a bastion of you"""),
('drawn-asunder','Drawn Asunder','#0b2f3a','#d8efe6','sea',"""Drawn Asunder
By manmade thunder
Prince to Pauper
Proper to Property
From lands of fellows
To dark bellows
Heart confides me to ask of thee
Where do children run
In fields not free
Where does gold glitter
In eyes that don't glimmer
Raging storms hold eyes
Indifferent to plight
We fought and took each other
Below that Bellow
No siren songs
Wraiths of men half gone
Drowning on planks
Heads below stank
World above held hate
Gone like thunder
White man laid plunder
Prince of Property
What worth is property beneath her sea
Dreams of dead sea
Breathes through salty taste
Feels through sickened flesh
Hurts as human
Treated as another
Equal in death
Where dark eyes go blind"""),
('gran-theorum','Gran Theorum','#f6f5f1','#17171a','points',"""Human is creature
Creatures are created
Creation is not exclusive
Belief is creation by created
Belief is further justification for more creations
Belief is inherent to creatures
Belief presumes conception
Belief is not universal
Creatures are not universal
Universal establishes same condition
Condition is essential to beginning
Beginning establishes creation done
Created establishes conditions met
Universe holds conditions needed
Belief proves universe conceived
Human is universal creation""")]
E=lambda s:html.escape(s,quote=False)
def body(t):
    o=''
    for st in t.split('\n\n'):
        L=st.split('\n')
        if L[0].startswith('# '): o+=f'<h3>{E(L[0][2:])}</h3>';L=L[1:]
        o+='<p>'+''.join(f'<span>{E(l)}</span>' for l in L)+'</p>'
    return o
S=''.join(f'<section id="{k}" data-w="{w}" class="{"s" if len(t)<150 else "l"}" style="--b:{b};--i:{i}"><div><h2>{n}</h2><div class="v">{body(t)}</div></div></section>' for k,n,b,i,w,t in P)
nav=''.join(f'<li><a href="#{k}">{n}</a></li>' for k,n,*_ in P)
open('/fnw/fn/poems/index.html','w').write('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Poems by Callum, first normal</title>
<meta name="description" content="Eight finished pieces by Callum. Each one has its own color and its own weather."><link rel="canonical" href="https://vanity102-crypto.github.io/first-normal/poems/">
<meta property="og:title" content="Poems by Callum"><meta property="og:description" content="Eight finished pieces, each with its own weather."><meta property="og:image" content="https://vanity102-crypto.github.io/first-normal/poems/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../games/icon.png"><style>
@font-face{font-family:Al;src:url(al-500.woff2);font-weight:500;font-display:swap}@font-face{font-family:Al;src:url(al-700.woff2);font-weight:700;font-display:swap}
*{box-sizing:border-box;margin:0}html.go{scroll-behavior:smooth}
body{font:500 clamp(20px,1.5vw,23px)/1.5 Al,Georgia,serif;background:#e3b878;color:#2a1708;overflow-x:clip}
#w{position:fixed;inset:0;width:100%;height:100%;z-index:-1}
header{padding:28px clamp(20px,5vw,72px) 0;color:#2a1708}header a{color:inherit}
header h1{font:700 clamp(56px,11vw,150px)/.9 Al,Georgia,serif;margin:38px 0 26px}
header ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:4px 26px;max-width:46em}header li a{display:inline-block;padding:9px 0;font-weight:700;text-decoration-thickness:2px;text-underline-offset:5px}
section{color:var(--i);padding:16vh clamp(20px,5vw,72px);min-height:100vh;display:grid;align-items:center}
section.l{align-items:start}section>div{width:100%;max-width:1240px;margin:auto}
h2{font:700 clamp(38px,5.4vw,76px)/1 Al,Georgia,serif;margin-bottom:.7em}
.s .v{font-size:clamp(27px,3.7vw,50px);line-height:1.35}.l .v{max-width:34em}
h3{font:700 1.15em/1 Al,Georgia,serif;margin:2.4em 0 1em}h3:first-child{margin-top:0}
p span{display:block;padding-left:1.4em;text-indent:-1.4em}p+p{margin-top:1.5em}
footer{background:#17171a;color:#f6f5f1;padding:34px clamp(20px,5vw,72px);display:flex;flex-wrap:wrap;gap:8px 30px}footer a{color:inherit;padding:8px 0}footer span{padding:8px 0}
a:focus-visible{outline:3px solid currentColor;outline-offset:4px}
@media(min-width:1000px){.l>div{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,8fr);gap:40px}.l h2{position:sticky;top:12vh;align-self:start}}
</style></head><body><canvas id="w" aria-hidden="true"></canvas>
<header><a href="../">first normal</a><h1>Poems</h1><nav aria-label="Poems"><ul>'''+nav+'''</ul></nav></header><main>'''+S+'''</main>
<footer><span>All of it written by Callum.</span><a href="../">Games</a><a href="../archive/">Archive</a><a href="../one-line-world/">One Line World</a></footer>
<script>{
const c=document.getElementById('w'),x=c.getContext('2d'),S=[...document.querySelectorAll('section')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;let W,H,D,cur='sand',col=[227,184,120],to=col,ink='#2a1708',a=1,t=0,last=0;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),r=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)},mod=(a,b)=>((a%b)+b)%b,T=Math.PI*2;
function size(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D}
const N=k=>Math.round(k*Math.min(1,W*H/9e5+.25)),dot=(X,Y,R)=>{x.beginPath();x.arc(X,Y,R,0,T);x.fill()};
const DRAW={
 sand(){x.fillStyle='#a8713a';for(let i=0;i<N(520);i++){const X=mod(r(i)*W+t*(30+r(i+9)*70),W),b=H*(.86-.2*Math.exp(-(((X/W-.72)/.2)**2))),Y=b-r(i+2)*r(i+5)*90+Math.sin(t+i)*3;x.fillRect(X,Y,2.6,1.6)}x.fillStyle='#c98f4d';x.beginPath();x.moveTo(0,H);for(let X=0;X<=W+16;X+=16)x.lineTo(X,H*(.88-.2*Math.exp(-(((X/W-.72)/.2)**2)))+Math.sin(X*.05+t*.6)*2);x.lineTo(W+16,H);x.fill()},
 ember(){for(let i=0;i<N(46);i++){const X=mod(r(i)*W+Math.sin(t*.4+i*2)*60+t*6*(r(i+1)-.5),W),Y=mod(r(i+3)*H+Math.cos(t*.33+i)*44,H),g=Math.max(0,Math.sin(t*(.6+r(i+7)*.6)+i*4));x.globalAlpha=a*g*.16;x.fillStyle='#ffc84a';dot(X,Y,22);x.globalAlpha=a*g;x.fillStyle='#fff0b0';dot(X,Y,2.6)}x.globalAlpha=a;x.fillStyle='#ffe9a8';dot(W*.8,H*.17,3)},
 grass(){x.lineCap='round';for(let i=0;i<N(210);i++){const X=(i+.5)/N(210)*W,h=H*(.1+.13*r(i)),s=Math.sin(t*.9+X*.008)*20+Math.sin(t*1.7+i)*4;x.strokeStyle=['#6f8f1f','#54741a','#89a52b'][i%3];x.lineWidth=5;x.beginPath();x.moveTo(X,H+6);x.quadraticCurveTo(X,H-h*.6,X+s,H-h);x.stroke()}for(let i=0;i<Math.max(3,W/230|0);i++){const X=(i+.6)*W/Math.max(3,W/230|0),h=H*(W<800?.15+.05*r(i+40):.26+.14*r(i+40)),s=Math.sin(t*.9+X*.008)*16;if(W>800&&X<W*.52)continue;x.strokeStyle='#54741a';x.lineWidth=8;x.beginPath();x.moveTo(X,H+6);x.quadraticCurveTo(X,H-h*.5,X+s,H-h);x.stroke();x.fillStyle='#e8871e';for(let k=0;k<13;k++){x.save();x.translate(X+s,H-h);x.rotate(k/13*T);x.beginPath();x.ellipse(0,-27,7,15,0,0,T);x.fill();x.restore()}x.fillStyle='#4a2a10';dot(X+s,H-h,18)}},
 streamers(){const C=['#ff9d5c','#ffd257','#ef5f78','#8fd3c0'];x.lineWidth=9;x.lineCap='round';for(let i=0;i<8;i++){const X=W*(.56+.44*(i+.5)/8);x.strokeStyle=C[i%4];x.beginPath();for(let k=0;k<=30;k++){const y=k/30*H*(W<800?.12+.18*r(i+2):.3+.5*r(i+2)),q=X+Math.sin(k*.45-t*1.8+i*1.3)*k*.9+k*2.2;k?x.lineTo(q,y):x.moveTo(q,y)}x.stroke()}for(let i=0;i<9;i++){const p=mod(t*.25+r(i),1),X=W*(.1+.85*r(i+11+Math.floor(t*.25+r(i)))),Y=H*(.72+.2*r(i+20));x.strokeStyle=C[i%4];x.lineWidth=4;x.globalAlpha=a*(1-p);x.beginPath();x.arc(X,Y,p*56,0,T);x.stroke()}x.globalAlpha=a},
 snow(){x.fillStyle='#ffffff';for(let i=0;i<N(260);i++){const z=.4+r(i)*1.4;dot(mod(r(i+1)*W+Math.sin(t*.5+i)*22+t*9*z,W),mod(r(i+2)*H+t*26*z,H+20)-10,z*2.5)}},
 petals(){for(let i=0;i<N(64);i++){const z=.5+r(i),X=mod(r(i+1)*W+Math.sin(t*.6+i*2)*46+t*8,W+60)-30,Y=mod(r(i+2)*H+t*20*z,H+60)-30;x.save();x.translate(X,Y);x.rotate(t*.4*(r(i+4)-.5)*3+i);x.scale(1,.45+.5*Math.abs(Math.sin(t*.7+i)));x.fillStyle=['#8c1f3c','#7f1b37','#741a33','#96283f'][i%4];x.beginPath();x.moveTo(0,-15*z);x.bezierCurveTo(16*z,-12*z,13*z,12*z,0,16*z);x.bezierCurveTo(-13*z,12*z,-16*z,-12*z,0,-15*z);x.fill();x.restore()}},
 sea(){x.strokeStyle='#5d8f97';x.lineWidth=1.4;for(let i=0;i<N(130);i++){const X=mod(r(i)*W-t*90,W+40)-20,Y=mod(r(i+1)*H+t*560,H);x.globalAlpha=a*.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X-5,Y+26);x.stroke()}x.globalAlpha=a;['#114350','#0d3844','#082730'].forEach((k,j)=>{x.fillStyle=k;x.beginPath();x.moveTo(0,H);for(let X=0;X<=W+12;X+=12)x.lineTo(X,H*(.68+j*.1)+Math.sin(X*.006+t*(.7+j*.2)+j*2)*30+Math.sin(X*.017-t*.9+j)*10);x.lineTo(W,H);x.fill()})},
 points(){const n=16,P=[];for(let i=0;i<n;i++){const A=i/n*T+t*.03,R=Math.min(W,H)*.36;P.push([W*(W>1000?.84:.5)+Math.cos(A)*R*(1+.05*Math.sin(t*.5+i*3)),H*(W<1000?.8:.5)+Math.sin(A)*R*(1+.05*Math.cos(t*.4+i*2))])}x.strokeStyle='#d8d5cc';x.lineWidth=1.5;for(let i=0;i<n;i++)for(const k of[3,5,7]){const q=P[(i+k)%n];x.beginPath();x.moveTo(...P[i]);x.lineTo(...q);x.stroke()}x.fillStyle='#b9b4a8';for(const p of P)dot(p[0],p[1],5)}};
function draw(){col=col.map((v,i)=>v+(to[i]-v)*(still?1:.09));x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;x.fillStyle=`rgb(${col.map(Math.round)})`;x.fillRect(0,0,W,H);x.globalAlpha=a;DRAW[cur]();x.globalAlpha=1}
function where(){const m=innerHeight*.5;const s=S.find(e=>{const b=e.getBoundingClientRect();return b.top<=m&&b.bottom>m})||(S[0].getBoundingClientRect().top>m?S[0]:S[S.length-1]),b=s.getBoundingClientRect(),n=s.dataset.w;to=hex(getComputedStyle(s).getPropertyValue('--b').trim());if(n!==cur){cur=n;a=0}const d=Math.min(m-b.top,b.bottom-m)/160;s.style.opacity=1;for(const e of S){const q=e.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight)continue;e.style.setProperty('opacity',e===s?1:.0)}if(still){a=1;draw()}}
S.forEach(e=>e.style.transition=still?'none':'opacity .35s');
addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{size();where();if(still)draw()});size();where();addEventListener('load',()=>{where();setTimeout(where,400);setTimeout(()=>document.documentElement.classList.add('go'),900)});document.fonts?.ready.then(()=>{const h=document.getElementById(location.hash.slice(1));if(h)h.scrollIntoView();where()});
if(still){a=1;t=8;draw()}else requestAnimationFrame(function f(n){const d=Math.min(.05,(n-last)/1000);last=n;if(!document.hidden){t+=d;a=Math.min(1,a+d*1.6);draw()}requestAnimationFrame(f)});
}</script></body></html>''')
