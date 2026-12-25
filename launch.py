import zipfile,os,shutil
from PIL import Image
O='/fnw/launch/';shutil.rmtree(O,1);os.makedirs(O);R='/fnw/fn/'
G={'model-citizen':('Model Citizen','Everyone in this crowd is AI except you. It learns from how you walk.','multiplayer, stealth, funny, ai, singleplayer, short, crowd, browser',"You're the only person in a room full of thumbs. They're all run by one tiny neural network, and it's looking for you.\n\nWhen the light lands on you, walk how it expects. When it's looking somewhere else, do the weird thing on your card. After every shift it trains on how you walked, so whatever you got away with is normal next time.\n\nFive shifts, about five minutes. Works on phones."),
'proper-conduct':('Proper Conduct','Lihua uses your computer for you. Catch her when she lies.','horror, comedy, short, singleplayer, story, office, satire',"It is your first week. The founder has an AI that takes over your mouse, and she is a paper puppet with very good manners. She tells you what she is doing. Read what she actually does, and cut her off before she clicks. Six lessons, four endings, about ten minutes."),
'dept-of-buttons':('Dept. of Buttons','Two red buttons, one sweating guy. You are the guy.','funny, choices, short, singleplayer, comedy',"Two buttons. Both are bad. Pick one before he sweats out."),
'extinction-run':('Extinction Run','Draw a creature that can survive the end of the world. Ten times.','roguelike, card game, educational, dinosaurs, hand-drawn, singleplayer',"It's Ms. Strata's class and the assignment is due. Every page adds something to your drawing, and then a real extinction comes and grades it."),
'old-blood':('Old Blood','Three beasts nobody wanted, marching to a siege.','tactics, turn-based, singleplayer, monsters, strategy',"Your family vanished and you were marched north to Ninefold. Beasts evolve from what they survive, and when one dies it stays dead. Seven sieges."),
'flop-trot':('Flop Trot','A stitched doll goes for a walk. You ruin it.','physics, ragdoll, funny, toy, short',"He just wants to go for a walk. You have rakes, wind and a cannon."),
'flyting':('Flyting','A duel fought in insults, and the insults have to rhyme.','word game, writing, funny, rhyme, singleplayer',"Scottish poets really did this at court in the 1500s. Write your line, land your rhyme, beat five rivals. There's a new insult every day."),
'kemetropolis':('KEMETROPOLIS','The Ballad of Kep. He pushes the sun uphill for rich people.','pixel art, story, platformer, singleplayer, funny',"Kep is a beetle. The sun is heavy. The quota went up again."),
'terminus':('Mind the Owls','You woke up on the wrong train. Owls run the post here.','puzzle, trains, birds, hand-drawn, short, singleplayer, touch-friendly',"Letters come down the line. You flip the switches. Every owl wants its own stamp, and they eat what they do not like. Seven nights, two endings, and a long night that is the same for everybody each day."),
}
txt="ITCH.IO, IN ORDER\n\n1. Make an account at itch.io, then Dashboard, Create new project.\n2. Kind of project, HTML. Upload the game's zip and tick \"This file will be played in the browser\".\n3. Size 1280 by 800. Turn on the fullscreen button and Mobile friendly.\n4. Pricing, choose \"$0 or donate\". That is the whole tip jar, and itch handles the payments.\n5. Cover image, title, text and tags are below for each game.\n6. Once a page is up, send me the link and I'll put a Support this link in your store footer.\n\nStart with Mind the Owls and Proper Conduct. Two good pages beat nine rushed ones.\n\nPlaying with friends in Model Citizen needs the internet. Everything else works offline.\n\n"
for k,(n,s,t,d) in G.items():
    z=zipfile.ZipFile(R+f'{k}/download/{k}-offline.zip');h=[x for x in z.namelist() if x.endswith('.html')];D=O+n.replace('.','')+'/';os.makedirs(D)
    if len(h)==1:
        o=zipfile.ZipFile(D+f'{k}-itch.zip','w',zipfile.ZIP_DEFLATED);o.writestr('index.html',z.read(h[0]));o.close()
    else:
        o=zipfile.ZipFile(D+f'{k}-itch.zip','w',zipfile.ZIP_DEFLATED);root=min((x for x in h if x.endswith('index.html')),key=len);base=root[:-10]
        for x in z.namelist():
            if x.startswith(base) and not x.endswith('/'): o.writestr(x[len(base):],z.read(x))
        o.close()
    im=Image.open(R+f'{k}/img/cover.jpg').convert('RGB');w,hh=im.size;cw=round(hh*630/500);im.crop(((w-cw)//2,0,(w-cw)//2+cw,hh)).resize((630,500),1).save(D+'cover.png');shutil.copy(R+f'{k}/img/play.mp4',D+'clip.mp4')
    if os.path.exists(f'/fnw/po/out/{k}.png'): shutil.copy(R+f'posters/img/{k}.jpg',D+'poster.jpg');shutil.copy(R+f'{k}/img/share.jpg',D+'banner.jpg')
    for i in(1,2,3):
        if os.path.exists(R+f'{k}/img/{i}.jpg'): shutil.copy(R+f'{k}/img/{i}.jpg',D+f'screenshot {i}.jpg')
    txt+=f'{n}\nShort line. {s}\nTags. {t}\n\n{d}\n\n\n'
txt+="POSTS YOU CAN CHANGE AND USE\n\nReddit, r/WebGames or r/playmygame (read their rules first, most want the link plus how you made it)\nTitle. I made a game where the crowd is a real neural network and it learns to walk like you\nBody. You hide in a room of thumbs run by a tiny net that trains in your browser between rounds. If you walk in circles, they all walk in circles next round. I built it with Claude. Tell me what your report says.\n\nShort video caption. I walked in circles for one round and now everyone does it\n\nText to a friend. it guesses my next step 69 percent of the time, what does it say for you\n"
open(O+'START HERE.txt','w').write(txt)
