import json,html,os,shutil,re
import pages;from pages import R,U,COL,NAME,THUMB
e=lambda s:html.escape(s,quote=False);q=lambda s:html.escape(s,quote=True)
kb=lambda p:round(os.path.getsize(R+p)/1024)
z=lambda k:kb(f'{k}/download/{k}-offline.zip')
# id: ink, line, label, groups, phone, offline, KB, updated, extra words to search, wordmark size
D={
'stillfall':('#2a1020','Hold to fall, let go to float. Eleven worlds, one long drop.','Flying','quick',1,1,None,'2026-12-23','daily sand dunes calm speed 3d',1),
'fractal':('#1a1712','Hold every town. Stretch too far and it all breaks.','Strategy, daily','quick strategy',1,1,None,'2026-12-23','map triangles supply leaderboard',1),
'dept-of-buttons':('#14121a','Two red buttons, one sweating guy. You are the guy.','Choices','quick story silly',1,1,z('dept-of-buttons'),'2026-12-23','peter panic would you rather dilemma endings funny',1),
'model-citizen':('#2a1630','Everyone in this crowd is AI except you. It learns from how you walk.','Multiplayer','quick silly strategy learn',1,1,z('model-citizen'),'2026-12-23','io multiplayer friends ai neural network crowd hide thumbs stealth social',1),
'extinction-run':('#0f2414','Draw a creature that can survive the end of the world. Ten times.','Card run','quick long learn strategy',1,1,z('extinction-run'),'2026-12-23','crayon biology dinosaur roguelike science evolution',1),
'flyting':('#fbf3e0','A duel fought in insults, and the insults have to rhyme.','Word game, daily','quick silly',1,1,z('flyting'),'2026-12-23','poetry rap battle rhyme verse',1),
'flop-trot':('#fffdf4','A stitched doll goes for a walk. You ruin it.','Toy','quick silly',1,1,z('flop-trot'),'2026-12-23','ragdoll physics funny',1),
'kemetropolis':('#ffe9b0','The Ballad of Kep. He pushes the sun uphill for rich people.','Story','long story',1,1,z('kemetropolis'),'2026-12-23','egypt pixel cyberpunk bug beetle boss poker inca andes',1),
'terminus':('#f1ead8','You woke up on the wrong train. Owls run the post here.','Switches, daily','quick story',1,1,z('terminus'),'2026-12-23','terminus owl bird night train trains mail post letters rails switch scratchboard puzzle',1),
'old-blood':('#fff6e0','Three beasts nobody wanted, marching to a siege.','Tactics','long strategy story',1,1,z('old-blood'),'2026-12-23','monsters creatures clay siege karpi',1),
'proper-conduct':('#1d1a1a','Lihua uses your computer for you. Catch her when she lies.','Horror comedy','quick story silly',1,1,z('proper-conduct'),'2026-12-23','scary office lihua puppet paper doll ceo founder startup ai agent mouse cursor static shift',1),
'school':('#1b1a17','Write a law. Watch people get around it.','History, forum','long learn strategy',1,0,None,'2026-12-23','rome inca government law simulation class teacher',1),
'cartographers-table':('#0d2226','Paint a world one pixel at a time, then let it go wrong.','Map maker','make long',0,1,z('cartographers-table'),'2026-12-23','worldbuilding alternate history nations',1),
'the-draw':('#f3fbf8','Nobody picks where they grow up.','Real data','learn',1,1,z('the-draw'),'2026-12-23','map census county income usa opportunity',1),
'novares':('#2b2115','Get better as a long road, with company.','Habit app','apps',1,1,z('novares'),'2026-12-23','fitness sketchbook push ups self improvement',1),
'spiral':('#2a1a0f','A focus timer in 17 KB, for Android.','Android app','apps',1,1,17,'2026-12-15','pomodoro clock study pendulum',1),
'waterlogged':('#edebe2','See the water behind your AI prompts.','Browser extension','apps learn',0,1,None,'2026-12-23','chrome environment ai usage',1)}
LOGO={'stillfall':'stillfall/img/logo.svg','dept-of-buttons':'dept-of-buttons/img/logo.svg','kemetropolis':'kemetropolis/img/logo.png','flop-trot':'flop-trot/img/logo.png','school':'school/logo.svg','spiral':'spiral/img/logo.svg','waterlogged':'waterlogged/img/logo.svg'}
SZ={'model-citizen':.86,'fractal':1,'extinction-run':.84,'flyting':1.22,'terminus':.8,'old-blood':.98,'proper-conduct':.86,'cartographers-table':.62,'the-draw':1.12,'novares':1.7}
COVER={'fractal':'games/img/fractal.jpg','school':'games/img/school.jpg','spiral':'games/img/spiral.jpg','waterlogged':'games/img/waterlogged.jpg'}
ICON={'fractal':'fractal/icons/icon-512.png','school':'school/icon.png'}
CR=['#fff7c9','#ffe07a','#ffd0b0','#d9f5c2','#c4f0ee','#cfe4ff','#e5d6ff','#ffd3e6']
def mark(k):
    if k in LOGO: return f'<img src="{LOGO[k]}" alt="{q(NAME[k])}">'
    t=e(NAME[k])
    if k=='extinction-run': t=''.join(f'<i style="color:{CR[i%8]};rotate:{(-5,4,-3,5)[i%4]}deg">{c}</i>' if c!=' ' else ' ' for i,c in enumerate(NAME[k]));t=f'<span style="white-space:nowrap">{t}</span>'
    if k=='model-citizen': return '<span style="font-family:\'model-citizen\',Jost;font-size:1em;line-height:.8;color:#e8402f;-webkit-text-stroke:.13em #2a1630;paint-order:stroke fill;padding-left:.06em">Model<br>Citizen</span>'
    return f'<span style="font-family:\'{k}\',Jost,sans-serif;font-size:{SZ[k]}em"{" aria-label=Extinction&#32;Run" if k=="extinction-run" else ""}>{t}</span>'
cover=lambda k:COVER.get(k,f'{k}/img/cover.jpg');icon=lambda k:ICON.get(k,f'{k}/img/icon.png')
size=lambda n:'' if n is None else (f'{n/1024:.1f} MB' if n>=1000 else f'{n} KB')
