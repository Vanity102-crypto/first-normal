"""One place for what each game is, what it was copied from and how it slipped, and how it got here."""
import sys,os;sys.path.insert(0,'/fnw')
import storedata as SD, site3 as S3, fin
from pages import R,U,NAME
D=SD.D;KS=list(D)
# what I was copying, what came out, and the sentence about it
SLIP={
'paradollia':('pareidolia','Paradollia','A cavern guide said the word and this is how I heard it. The right spelling is wrong for me.'),
'kemetropolis':('Khepri, the god who pushes the sun','a Kerpi, who has to','The god came out small and slimy, and now he pushes it for rich people. There are a lot of them.'),
'old-blood':('monsters that evolve when they level up','beasts that change from what they survive','When one dies here it stays dead, so what it lived through is all it has.'),
'proper-conduct':('an AI that uses your computer for you','a paper doll who will not give it back','She was a doll on an old tape first. Now she belongs to a founder, and she moves your mouse.'),
'dept-of-buttons':('the sweating guy with two red buttons','what if he had to go in every day','Everybody has seen that picture. Nobody asked how his week was going.'),
'extinction-run':('a biology chapter on mass extinctions','crayon homework that fights back','The extinctions are all real. The animals are not.'),
'model-citizen':('those games where you eat to be the biggest','one where you try to be nobody','Same crowd, same little arena, except here the biggest one gets caught.'),
'novares':('a leveling system out of an anime','a chick with a crown and a spiral on his belly','The borrowed one got heavy. These creatures are my own. His name is Pere.'),
'fractal':('a war map','triangles','It was called Breakhold and it sat half finished. Now it is a new map every run and it breaks if you get greedy.'),
'stillfall':('a machine called the Drop, from my tech tree','just the drop','I made a whole defense game around it and scrapped it. I kept the drop.'),
'terminus':('a metro tycoon','a night train run by owls','It was a subway, then real maps, then a menagerie. Now it is only the owls.'),
'spiral':('a pendulum wave','a clock you do not check','Fifteen dots that fall out of step and find each other again. It takes one minute, so that is the timer.'),
'school':('a history game that needed me to trust the AI','one where the rules are written on the wall','Fixed rules decide what happens now, and you can read them. People still find a way around.'),
'flyting':('a real thing poets did in front of crowds','now with a health bar','They stood up and insulted each other in verse. Here you can lose.'),
'cartographers-table':('a map of the world','a map of some world','No real country is on it. Paint one and see how long it lasts.'),
}
EYE=('the eye of Osiris','an eye that turns into a spiral','Osiris does not have an eye. That is Horus. It did not matter, I meant my own version.')
LION=('a tile in my house with a lion and a lamb','a guard with a two headed sheep on a pole','One lamb went in and a two headed sheep came out.')
GATE=('the Popol Vuh','a western','The underworld is a town with a sheriff and the ball will not leave the boys alone.')
# how each one got here. Old names and thrown out versions are real.
VER={
'kemetropolis':[('Neon Nile','A city builder. It felt like slop, so I threw it out.'),('SUNSLAG','Kept Kep. Gave him somewhere to go.'),('KEMETROPOLIS','A better name, eight endings, and a sun that hates you.'),('The Roblox one','Being built.')],
'dept-of-buttons':[('Swat the worry','Too small.'),('The runner','He should not be running. He should be panicking.'),('The tomb','Not hitting right.'),('Two buttons','There it is.'),('Dept. of Buttons','Peter Panic was taken. His office was not.')],
'fractal':[('Breakhold','An old map game I left sitting.'),('Triangles','A new map every run.'),('Raiders','A reason to hurry.'),('Daily','The same map for everyone.')],
'stillfall':[('The tech tree','Rules for machines that did not exist.'),('The Line','One lane, one move. Scrapped it.'),('Stillfall','Kept the drop. Eleven worlds.')],
'proper-conduct':[('The doll','A character sheet and some folklore.'),('The tape','You restored an old recording. Her cursor could yank yours, which was not fair.'),('Static Shift','A night job. It was too much like another game, so I pulled it.'),('Proper Conduct','She is the company assistant now. You have scissors.'),('All of her hands','A real fight on Friday, and you can also say yes to her.')],
'terminus':[('Three tycoons','Metro, property, business.'),('Reborn 1960','Real maps first.'),('The Menagerie','A parallel world. The owls showed up.'),('Mind the Owls','Started over with only the owls.')],
'old-blood':[('The research','What people who love these games are mad about.'),('First siege','It felt random. You could not see why you lost.'),('Old Blood','You see their line before you place yours, and scars show.')],
'extinction-run':[('The drawings','Creatures that needed a world.'),('Puzzle of Life','Twelve ages, three zones, one lesson. It read like homework.'),('Extinction Run','So I made it look like homework.')],
'novares':[('THE SYSTEM','A rank tracker.'),('PROTAG','A borrowed anime look. It got heavy.'),('Novares','My own creatures, and four plain things a day.')],
'spiral':[('A spiral','It redrew the whole thing every frame.'),('Pendulum waves','Fifteen dots, one minute.'),('Spiral','17 KB. The app mostly sleeps.')],
'school':[('Talking games','Inca, Qin, 1960. All in a chat.'),('The Storehouse Law','The first case.'),('First Normal Forum','Fixed rules you can read, and eight eras.')],
'model-citizen':[('The idea','Make an io game with AI in it.'),('Model Citizen','The crowd is the AI. You are the odd one.')],
}
IDC=fin.IDC
import pages
NAME['copy-it-wrong']='Copy It Wrong';pages.COL.setdefault('copy-it-wrong','#f6f2e9')
D['copy-it-wrong']=('#1c2f6e','Look for three seconds. Draw it from memory. Keep what you got wrong.','Drawing','quick silly make',1,1,round(os.path.getsize(R+'copy-it-wrong/play/index.html')/1024*.75) if __import__('os').path.exists(R+'copy-it-wrong/play/index.html') else 60,'2026-12-23','draw sketch memory telephone doodle bicycle sheep friends pass it on',1) if False else ('#1c2f6e','Look for three seconds. Draw it from memory. Keep what you got wrong.','Drawing','quick silly make',1,1,63,'2026-12-23','draw sketch memory telephone doodle bicycle sheep friends pass it on',1)
SLIP['copy-it-wrong']=('pretty much everything','whatever came out','When I copy something I make a mistake, and the mistake is the part that is mine. So I made that the game.')
VER['copy-it-wrong']=[('The tile','A lion and a lamb, framed, in my house.'),('The guard','The lamb came out with two heads.'),('Copy It Wrong','So now it is your turn.')]
IDC['copy-it-wrong']=('#f6f2e9','#1c2f6e')
NAME['visiting-hours']='Visiting Hours';pages.COL.setdefault('visiting-hours','#17171e')
D['visiting-hours']=('#a9d36b','Every patient has a boss in them. Get out of the way, then hit it.','Boss fights','action story dark',1,1,216,'2026-12-23','boss rpg plague doctor hospital disease illness 3d dodge souls hard level up patients scary',1)
SLIP['visiting-hours']=('a boss fight','a snot drop that does not want to die','Bosses are usually there because somebody said there should be one. These are the reason there is a game. The first one knows it is going to die and it holds on to you for as long as it can.')
VER['visiting-hours']=[('The idea','You treat patients. The illnesses are the bosses.'),('The drop','It hesitates to come out.'),('The mask','A plague doctor in a hospital with no way out.'),('Visiting Hours','Eleven rooms, then a night shift.'),('Ten nights','You ask them how they feel. You pick who to see.')]
IDC['visiting-hours']=('#17171e','#a9d36b')
NAME['slightly-off']='Slightly Off';pages.COL.setdefault('slightly-off','#ffffff')
D['slightly-off']=('#111111','You are his shadow. Get away from him.','Shadow parkour','story dark quick',1,1,800,'2026-12-24','3d white eerie uncanny shadow stealth escape giants crowd parkour black and white',1)
SLIP['slightly-off']=('the simplest 3D game there is','a person whose shadow points the wrong way','It was supposed to be somebody white walking around somewhere white. Then his shadow came out wrong, and the shadow turned out to be you.')
VER['slightly-off']=[('The white place','Somebody nearly right, and nothing to do.'),('The dark sun','Somebody in it. He has always been watching.'),('The shadow','He loses his and has to find another one.'),('The demo','You are the other one. Four checkpoints.'),('Slightly Off','Three more chapters. Somebody bigger, everybody else, and the sun getting up.')]
IDC['slightly-off']=('#ffffff','#111111')
NAME['headworks']='Headworks';pages.COL.setdefault('headworks','#dba65a')
D['headworks']=('#a5402f','A floor full of loose thoughts in somebody\u2019s head. Tidy up.','Tidying up','story quick silly',1,1,840,'2026-12-24','3d brain factory mind incremental idle shelves sorting cozy first person',1)
SLIP['headworks']=('one of those games where you put out the sun','a brain with a floor that needs tidying','The ones I like have a single job and then they end. This is that, and the job is somebody\u2019s head. You finish it and there is a person.')
VER['headworks']=[('One job','Books, ducks, dice. Somebody always has to put them back.'),('The building','A factory shaped like a brain, with chimneys.'),('Hunches','They have one eye and they fetch things.'),('Headworks','504 thoughts, seven shelves, one person.'),('The mess','Twice the junk, three sizes of mess, things that run away from you, and a head that sneezes.'),('Five heads','Each one is wrong in its own way.')]
IDC['headworks']=('#dba65a','#2a1a1c')
NAME['from-zero']='From Zero';pages.COL.setdefault('from-zero','#eef3e6')
D['from-zero']=('#1d7a55','One pencil, one answer sheet. Do not break the point.','Quiz, daily','quick learn daily',1,1,120,'2026-12-24','chemistry economics macro gen chem study exam test bubble sheet scantron quiz school pencil streak',1)
SLIP['from-zero']=('two trainers I built to pass my finals','a pencil you can break','They were for me, one for chemistry and one for economics. They worked, and they were boring. So now it is one sheet, and you have one pencil.')
VER['from-zero']=[('Macro Gym','Made for a midterm.'),('The chemistry one','Made for a final. A couple hundred questions.'),('From Zero','Both of them, on one sheet.'),('More of it','Biology, algebra, geography and words.')]
IDC['from-zero']=('#eef3e6','#1d7a55')
NAME['blot']='Blot';pages.COL.setdefault('blot','#f3b7a6')
D['blot']=('#c42a45','Two of the same make one that is neither.','Drop and merge, daily','quick silly daily strategy',1,1,240,'2026-12-24','ink drop merge jar creatures monsters breed family tree suika physics watercolor eye',1)
SLIP['blot']=('a jar of poison bugs where one is left','a jar where everybody is related','In the old story you shut them all in and keep whoever wins. Mine do not fight. They have a kid, and the kid comes out a bit wrong.')
VER['blot']=[('The refining one','Thirty creatures, twenty six recipes and too much to read.'),('The jar','Kept the jar. Threw out the reading.'),('Blot','No recipes. Everybody takes after somebody.')]
IDC['blot']=('#f3b7a6','#1d1830')
NAME['over-here']='Over Here';pages.COL.setdefault('over-here','#123c40')
D['over-here']=('#e8492f','You are a lighthouse. Everything comes to the light.','Leading boats, daily','quick silly daily action',1,1,110,'2026-12-24','lighthouse boat boats sea ocean night moon fish moth lamp light rocks print swimmers ferry',1)
SLIP['over-here']=('a lighthouse','one that calls everybody over','A real one is there so boats stay away. This one means come here, and they all listen.')
VER['over-here']=[('The Loose Sky','Somebody made of yarn, swinging between clouds. It did not need to be yarn.'),('Over Here','Started over with only a light.')]
IDC['over-here']=('#123c40','#ffe3a0')
# strongest first and a different kind each time. the long ones after, and the things that are not games last
ORDER=['visiting-hours','stillfall','kemetropolis','dept-of-buttons','blot','fractal','flop-trot','over-here','terminus','headworks','slightly-off','copy-it-wrong','proper-conduct','model-citizen','extinction-run','flyting','from-zero','old-blood','cartographers-table','school','the-draw','novares','spiral','waterlogged']
TAGS={'over-here':('Leading boats, daily','quick silly daily action'),'blot':('Drop and merge, daily','quick silly daily strategy'),'visiting-hours':('Boss fights','action dark story'),'stillfall':('Flying, daily','quick action daily'),'kemetropolis':('Adventure','long story action silly'),'dept-of-buttons':('Choices','quick silly story'),'flop-trot':('Toy','quick silly'),'fractal':('Strategy, daily','quick strategy daily'),'terminus':('Puzzle, daily','quick strategy daily'),'headworks':('Tidying up','story silly'),'slightly-off':('Shadow parkour','dark action story'),'copy-it-wrong':('Drawing, daily','quick silly make friends'),'proper-conduct':('Horror comedy','dark story silly'),'model-citizen':('Multiplayer','quick silly friends action'),'extinction-run':('Card run','long strategy learn'),'flyting':('Word duel, daily','quick silly friends daily'),'from-zero':('Quiz, daily','quick learn daily'),'old-blood':('Tactics','long strategy story'),'cartographers-table':('Map maker','long make'),'school':('History, forum','long learn strategy friends'),'the-draw':('Real data','learn apps'),'novares':('Habit app','apps'),'spiral':('Android app','apps'),'waterlogged':('Browser extension','apps learn')}
for _k,(_a,_b) in TAGS.items(): D[_k]=D[_k][:2]+(_a,_b)+tuple(D[_k][4:])
# scrim colour under the words, ink on top
ART={'over-here':('#123c40','#ffe3a0'),'blot':('#f3b7a6','#1d1830'),'terminus':('#0d1016','#f1ead8'),'proper-conduct':('#f4ead6','#1d1a1a'),'kemetropolis':('#1a1040','#ffe9b0'),'model-citizen':('#f7a6be','#2a1630'),'fractal':('#14110d','#c6ff3d'),'stillfall':('#120b12','#fff3dc'),'flyting':('#1b120d','#f3e4c0'),'dept-of-buttons':('#5db7f5','#14121a'),'extinction-run':('#fffdf4','#2b2624'),'flop-trot':('#ff9b6c','#2a1a22'),'old-blood':('#17397c','#fff6e0'),'school':('#e2b13c','#1b1a17'),'the-draw':('#0b4f4c','#fffaf0'),'cartographers-table':('#3d7f8b','#fff9e6'),'novares':('#e9cfa4','#1f3687'),'spiral':('#cfac7f','#2a1a0f'),'waterlogged':('#edebe2','#17191c'),'copy-it-wrong':('#f6f2e9','#1c2f6e'),'visiting-hours':('#17171e','#f4efe2'),'slightly-off':('#ffffff','#111111'),'headworks':('#dba65a','#2a1a1c'),'from-zero':('#eef3e6','#23231f')}
ART['stillfall']=('#35130a','#ffffff');ART['waterlogged']=('#17191c','#edebe2')
def play(k,pre=''): return f'{pre}player/?g={k}' if os.path.exists(R+f'{k}/play/index.html') else f'{pre}{k}/'
import os
SD.LOGO.setdefault('_','')
_m=SD.mark
m_inv=lambda h:h.replace('<img ','<img style="filter:brightness(0) invert(1)" ',1)
def mark(k):
    if k=='copy-it-wrong': return '<span style="font:400 1.36em/.74 Rb,cursive" aria-label="Copy It Wrong"><span aria-hidden="true">Copy It<br>Wr<i style="color:#c8321f">no</i>g</span></span>'
    if k=='blot': return '<img style="max-width:max(32vw,230px)" src="blot/img/logo.png" alt="Blot" width="900" height="338">'
    if k=='from-zero': return '<span style="font:700 1.08em/.86 from-zero,Arial Narrow,sans-serif;letter-spacing:-.04em">From<br>Zero</span>'
    if k=='headworks': return '<span style="font:400 1.12em/.86 headworks,Impact,sans-serif;letter-spacing:-.01em">Headworks</span>'
    if k=='slightly-off': return '<span style="font:700 1em/.86 slightly-off,Georgia,serif;letter-spacing:-.03em">Slightly<br><i style="rotate:3deg">Off</i></span>'
    if k=='over-here': return '<span style="font:900 1.2em/.78 over-here,Impact,sans-serif">Over<br><i style="margin-left:.5em">Here</i></span>'
    if k=='stillfall': return m_inv(_m(k))
    if k=='visiting-hours': return '<span style="font:400 .92em/.86 Vh,serif">Visiting<br>Hours</span>'
    m=_m(k)
    if k=='extinction-run': return '<img src="extinction-run/img/logo.webp" alt="Extinction Run" width="900" height="420">'
    return m
