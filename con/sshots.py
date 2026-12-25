"""The pictures you shuffle through at the top of a game's page. Cut from the 60 a second footage, so they are sharp."""
import subprocess,os,sys
R='/fnw/fn/';C='/fnw/tr/c60/'
S={
'visiting-hours':[('all',.6,'Knock first.'),('all',1.52,'The first one hesitates.'),('all',2.05,'It swings when you stop looking.'),('all',4.1,'It is warm.'),('all',10.5,'It glints right before. That is all you get.'),('all',11.05,'Hit it before it gets its arm back.')],
'kemetropolis':[('Walk',1.6,'He pushes it for a living.'),('Boss',1.9,'Ra-Aten. The sun that has never lost.'),('Condor',1.6,'Riding a condor through 26 drones.'),('Glitch',2.1,'Kep has a third dimension now.'),('Stealth',.9,'Sneaking out. Dashing smells.'),('NileDrift',1.1,'Drifting the Nile in 2400 BC.'),('Raymi',1.6,'A rhythm festival, for some reason.'),('Ammit',1.5,'Your heart gets weighed.')],
'dept-of-buttons':[('p0',.6,'Two buttons. Both of them are wrong.'),('p0',2.6,'Then you see what you did.'),('p1',2.5,'It gets worse.'),('p2',2.6,'Peter is doing his best.'),('p3',2.6,'Nobody trained him for this.'),('p4',2.6,'He wants to go home.')],
'model-citizen':[('a',2.4,'Everybody here is one small brain.'),('room1',1.9,'Do your card while it stares at you. It pays.'),('room2',2.0,'The Canteen. Blend in, then do something weird.'),('room3',1.9,'The Gym.')],
'extinction-run':[('title',3.5,'Unit 1. How to survive the end of the world.'),('starter',1.6,'Pick somebody.'),('s0',1.6,'Spend your points.'),('s3',.2,'Snack time is a gamble.'),('s5',1.5,'The quiz fights back.'),('s7',2.2,'It gets out of hand.')],
'flop-trot':[('stretch',1.5,'He stretches.'),('piano',1.7,'You have a piano.'),('cow',2.1,'And a cow, a goose and a shark.'),('boom',1.0,'And this.'),('roof',1.2,'He keeps walking.'),('ocean',.7,'Even here.'),('moon',2.0,'Even there.'),('bed',1.6,'Give him a ride.'),('bed2',1.2,'He has to be in bed before dark.')],
'terminus':[('l1',2.4,'Tap a switch, turn the track.'),('l6',2.0,'Six owls. They all want something else.'),('angry',2.0,'Some of them sleep on the job.'),('ticket',1.6,'Every shift ends with a ticket.')],
'proper-conduct':[('drive',1.4,'She says one thing.'),('drive',2.4,'She types another.'),('drive',4.6,'She needs two small things.'),('hands',2.9,'She is not a person. She can have as many hands as she wants.'),('cut',1.4,'Cut her off.'),('boss1',1.5,'On Friday she brings all of them.'),('boss2',2.4,'Cut every string.'),('night0',1.6,'Then there is after hours.'),('night4',2.0,'They stayed late too.')],
'cartographers-table':[('make',2.4,'Press a button, get a world.'),('war',1.2,'Then let them fight over it.'),('war',3.6,'See who is left.'),('peace',1.2,'Somebody has to make peace.'),('peace',4.4,'The book writes itself.')],
'old-blood':[('title',.8,'Seven sieges on the road to Ninefold.'),('siege',3.6,'You see their line before you place yours.'),('siege',5.2,'Then they meet.'),('map',.8,'Between sieges everybody is at camp.')],
'novares':[('day',.5,'Four plain things a day.'),('day',2.2,'Cross them off.'),('day',3.6,'It adds up.'),('open',3.2,'His name is Pere. He keeps the margins.')],
'the-draw':[('draw',1.0,'You do not get to pick.'),('draw',4.8,'Same parents, same money, a different county.'),('pct',2.9,'Then move the money.')],
'copy-it-wrong':[('r0',1.6,'Look for three seconds.'),('r0',5.0,'Now draw it.'),('r0',7.6,'That bit is new.'),('r3',4.8,'By the fourth one it is yours.'),('end',2.2,'Five copies later.')],
'stillfall':[('st',0.0,'Amber'),('st',0.4,'Lull'),('st',0.9,'Tide'),('st',1.4,'Bloom'),('st',1.9,'Crown'),('st',2.4,'Cinder'),('st',2.9,'Shelf'),('st',3.4,'Hush'),('st',3.9,'Squall'),('st',4.4,'Horizon'),('st',4.9,'Vigil')],
'headworks':[('ext',.8,'Somebody\u2019s head.'),('bot',4.2,'A thousand loose thoughts.'),('bot',3.2,'Carry as much as you can.'),('sneeze',1.4,'It sneezes.'),('orbit',2.6,'Tidy up and the color comes back.')],
'slightly-off':[('walk',1.2,'Him.'),('turn',1.4,'You.'),('shadow',1.6,'He walks, you follow.'),('run',1.4,'Then you let go.'),('ride',2.0,'Chapter two. You borrow somebody bigger.'),('crowd',1.0,'Chapter three. Everybody has a shadow but him.'),('sun',2.0,'Chapter four. The sun got up.')],
'over-here':[('first',2.2,'Put the light on somebody.'),('fish',2.0,'That is not a boat.'),('ferry',3.0,'Six people and a lot of moths.'),('fog',2.4,'You can still find them.'),('moon',3.0,'You were too bright.'),('dawn',1.7,'Then it is morning.')],
'blot':[('start',3.0,'Early on.'),('chain',2.2,'Two the same have a kid.'),('mid',4.0,'It takes after both of them.'),('full',2.4,'It gets crowded.')],
'from-zero':[('title',1.2,'One pencil.'),('run',2.0,'Every right one in a row is worth more.'),('run',5.4,'Nobody gets to nine.'),('miss',2.4,'It breaks if you guess.')],
'fractal':[('arid',2.4,'Hold every town at once.'),('fungal',2.6,'A new map every run.'),('volcanic',2.4,'Reach too far and it breaks.'),('trouble',3.0,'The land has bad days too.'),('amethyst',2.4,'Ten stages.'),('tundra',2.2,'Everything costs supply.'),('mesa',2.4,'Do not get greedy.')],
'flyting':[('fight',1.0,'He goes first.'),('fight',4.4,'You answer him.'),('fight',6.6,'It has to rhyme.')],
'spiral':[('dial',1.8,'Fifteen dots drift apart.'),('dial',4.0,'They make patterns on the way.')],
'waterlogged':[('demo',2.0,'Every prompt drinks a little.'),('demo',6.6,'Now you can see it.')],
}
def cut(k):
    for i,(c,t,_) in enumerate(S[k]):
        o=f'{R}{k}/img/s{i+1}.webp';src=f'{C}{k}_{c}.mp4'
        cr={'spiral':'crop=1000:625:1220:260,','waterlogged':'crop=1120:700:780:260,'}.get(k,'')
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',src,'-frames:v','1','-vf',cr+"scale=1600:1000:force_original_aspect_ratio=increase:flags=lanczos,crop=1600:1000",'-c:v','libwebp','-quality','84',o],check=True)
if __name__=='__main__':
    for k in sys.argv[1:] or S: cut(k)
    from PIL import Image;c=8;L=[(k,i) for k in (sys.argv[1:] or S) for i in range(len(S[k]))];rows=[];
    ks=sys.argv[1:] or list(S);o=Image.new('RGB',(c*244,len(ks)*155),'#777')
    for r,k in enumerate(ks):
        for i in range(len(S[k])): o.paste(Image.open(f'{R}{k}/img/s{i+1}.webp').convert('RGB').resize((240,150)),(i*244,r*155))
    o.save('/tmp/sh.png');print(sum(os.path.getsize(f'{R}{k}/img/s{i+1}.webp') for k in ks for i in range(len(S[k])))//1024,'KB')
