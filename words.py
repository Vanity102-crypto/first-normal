"""runs after rest.py: the spiral and the archive say what is true today"""
import json,re
R='/fnw/fn/'
RP=[("Two poems","Poems"),("done, posting later","up now"),("To Your Normal, and Endless Bouquet, which is an AI talking to the people who made it.","Eight finished pieces, short and long. Each one has its own weather."),
("Two poems I finished this fall. To Your Normal is about the everyday. Endless Bouquet is spoken by an AI to the people who built it.","Glass, Firefly, Ravines, Sound, To Your Normal, Endless Bouquet, Drawn Asunder, and a theorum. Endless Bouquet is spoken by an AI to the people who built it."),
("They go up here once the site is public. Until then they live with the rest of my writing collection.","They have their own page now, at first-normal/poems. This one is a blackout poem machine for you."),
("['finished','both done'],['now','posting later']","['finished','eight of them'],['now','up on their own page']"),("The poems wait in a private doc.","The poems were stuck in a private doc."),("Until they go up, a blackout poem machine.","They are up now. This is a blackout poem machine."),
("prototype works, Godot next","playable now"),("TERMINUS","Mind the Owls"),("play Mind the Owls","play Mind the Owls"),
("Static Shift, a night guard job with two doors.","Proper Conduct, a first week at a tech company with a paper puppet."),("Macro Gym, Static Shift and Waterlogged","Macro Gym, Proper Conduct and Waterlogged"),("'static-shift/play/','Static Shift','#FFA51E'","'proper-conduct/play/','Proper Conduct','#c8321f'"),("['Static Shift','NUrLsfTin8QvJEhst198mg'],","")]
p=R+'world.html';s=open(p,encoding='utf8').read();miss=[a for a,_ in RP if a not in s]
for a,b in RP: s=s.replace(a,b)
s=s.replace("I'm an archivist","I'm an archivist")
s=re.sub(r"(\['now',')tape 01 restored below'",r"\1the whole thing is a game now'",s)
open(p,'w',encoding='utf8').write(s);print('not found:',miss)
f='/fnw/w.json';W=json.load(open(f));t=json.dumps(W,ensure_ascii=False)
for a,b in RP: t=t.replace(a,b)
t=t.replace('["finished", "both done"], ["now", "posting later"]','["finished", "eight of them"], ["now", "up on their own page"]').replace('["now", "tape 01 restored below"]','["now", "the whole thing is a game now"]')
json.dump(json.loads(t),open(f,'w'),ensure_ascii=False)
e=R+'games/edge.js';s=open(e).read()
i=s.index("/* tape tracking */") if "/* tape tracking */" in s else None
if i is not None:
    j=s.index("/* two sides, red and blue",i)
    s=s[:i]+"""/* a chain of paper dolls holding hands. now and then one of them turns sideways and there is nothing there */
'proper-conduct'(c,w,h,t,p,a,b){const u=max(44,h*.62),n=ceil(w/u)+2,fy=h*.93,k=h*.84/100;c.fillStyle=b;c.fillRect(0,fy,w,h);for(let i=-1;i<n;i++){const x=i*u+u/2,q=(t*.45+H(i,3)*9)%9,sx=q<1?abs(cos(q*PI)):1;c.fillStyle=b;c.fillRect(x-u/2-1,fy-46*k,u+2,7*k);c.save();c.translate(x,fy);c.scale(k*max(.04,sx),k);c.beginPath();c.moveTo(-9,-62);c.lineTo(9,-62);c.lineTo(25,-12);c.lineTo(-25,-12);c.fill();c.fillRect(-13,-16,9,18);c.fillRect(4,-16,9,18);c.beginPath();c.arc(0,-75,13.5,0,TAU);c.fill();c.beginPath();c.arc(-14,-86,5,0,TAU);c.arc(14,-86,5,0,TAU);c.fill();c.fillStyle='#e0a93a';c.fillRect(-21.5,-20,43,5);c.restore()}},
"""+s[j:];open(e,'w').write(s)
