import sys;sys.path.insert(0,'/fnw/tr');from cut import *
J={}
def job(f): J[f.__name__.replace('_','-')]=f;return f
PL='Free in your browser'
@job
def kemetropolis():
    T=Trailer('kemetropolis',size=74,wipe='pixel',ls='0',lh=1.1)
    T.clip('Walk',.4,2.4,(.3,.72,.62),(.45,.6,.8)).card('The sun|is heavy.',.95).clip('Stealth',.2,1.4,(.5,.55,.95),w='cut').clip('NileDrift',.3,1.4,w='cut').clip('Condor',.6,1.9).clip('Glitch',1.45,2.85).card('He pushes it|for rich people.',1.15).clip('Fleet',.6,1.8,w='cut').clip('Ammit',.8,1.9,w='cut').clip('Boss',.3,2.9,(.5,.5,.95),(.5,.42,.7)).art(O2+'kemetropolis.png',1.5,(.5,.24,.8),(.5,.62,1)).end(PL,mw=420,box=100,sh=.06).save()
@job
def fractal():
    m=(.5,.52,.62);T=Trailer('fractal',size=84,wipe='tri',ls='-.045em')
    T.clip('arid',.15,2.7,m,(.45,.5,.5)).card('A new map|every run.',.95).clip('fungal',.3,2.6,m).clip('volcanic',.4,2.5,m).clip('amethyst',.3,2.4,m).card('Hold|every town.',.85).clip('tundra',.4,2.6,m).card('The land|has bad days.',1.0).clip('trouble',.6,3.6,m).art(O2+'fractal.png',1.9,(.5,.66,.9),(.55,.18,.7)).art(WD+'fractal.png',1.0,(.75,.5,.5),(.35,.5,.62),cap='Do not get greedy',pos='bl').end(PL).save(26)
@job
def flop_trot():
    T=Trailer('flop-trot',font="400 84px/1 'Tflop-trot'",wipe='iris',bg='#c9322f',ink='#fff3d8')
    T.clip('stretch',.2,2.6,(.42,.5,.8),(.45,.45,.95)).clip('trolley',.7,2.0).card('He only wanted|a walk.',1.0).clip('cow',.2,2.4).clip('ocean',.05,1.5).clip('piano',.7,2.6).card('You have|a piano.',.9).clip('roof',.2,2.0).clip('boom',.2,1.3,(.45,.4,.7)).card('Now get him|to bed.',1.0).clip('bed2',.2,3.0).art(OD+'flop-trot.png',1.5,(.45,.2,.75),(.45,.42,1)).end(PL).save()
@job
def flyting():
    T=Trailer('flyting',size=88,wipe='slash',bg='#a3271f',ink='#f3e4c0')
    T.art(OD+'flyting.png',1.2,(.5,.34,1),(.5,.34,.82)).card('Two poets.|One line each.',1.1).clip('fight',.0,1.6,(.3,.9,.7),(.3,.88,.6)).clip('fight',1.6,3.0,(.5,.3,1),(.5,.28,.9)).clip('fight',3.0,4.6,(.5,.3,.96),(.42,.3,.84)).card('Make it hurt.|Make it rhyme.',1.1).clip('fight',5.2,7.2,(.5,.14,.95),(.2,.14,.55)).art(WD+'flyting.png',1.9,(.78,.4,.45),(.6,.5,.8)).end(PL).save()
@job
def extinction_run():
    T=Trailer('extinction-run',size=120,wipe='scrib',ls='0',ink='#d8322a')
    T.clip('title',.75,2.4,(.5,.28,.78),(.5,.28,.62)).card('Draw a thing.',.8,ink='#2f77c4').clip('starter',.0,1.7,(.5,.4,1),(.42,.35,.7)).card('Do not|let it die.',.95).clip('s0',.45,1.8,(.4,.42,.86),(.36,.45,.7),w='cut').clip('s5',.5,2.0,(.42,.4,.9),(.42,.42,.75)).clip('s7',.6,2.33,(.45,.42,.95),(.45,.45,.7)).art(WD+'extinction-run.png',2.2,(.7,.75,.5),(.86,.22,.42)).art(O2+'extinction-run.png',1.4,(.5,.2,.9),(.5,.35,.8)).end(PL).save()
@job
def dept_of_buttons():
    T=Trailer('dept-of-buttons',size=78,wipe='dots',bg='#e4392b',ink='#fff')
    if os.environ.get('LOOP'):
        for i in(2,1,0,4,3,5): T.clip(f'p{i}',1.5,3.0,(.5,.44,1),(.5,.46,.86))
        return T.save(30)
    T.clip('p5',.3,1.4).clip('p5',1.4,3.0,(.5,.45,1),(.42,.42,.72),w='cut').card('Peter has|two buttons.',1.0).clip('p2',.5,3.0).clip('p1',.8,2.6).clip('p0',1.0,2.9,sp=1.2).card('Both|of them|are wrong.',1.2).clip('p4',1.4,2.7,(.5,.5,.9)).clip('p3',1.3,2.6).art(O2+'dept-of-buttons.png',1.5,(.5,.3,.9),(.5,.55,1)).end(PL).save(30)
@job
def model_citizen():
    T=Trailer('model-citizen',size=100,wipe='push',bg='#c9322f',ink='#fff')
    T.clip('a',1.2,3.0,(.55,.4,.6),(.55,.45,.8)).card('Everybody here|is a computer.',1.15).clip('room2',.9,2.6).card('Except you.',.8).clip('room3',.9,2.6).clip('a',3.4,5.3,(.6,.4,.7),(.55,.35,.5)).art(WD+'model-citizen.png',2.0,(.76,.35,.5),(.78,.7,.35)).card('Act|normal.',.9).art(O2+'model-citizen.png',1.3,(.5,.3,.9),(.5,.7,.8)).end(PL).save()
@job
def terminus():
    T=Trailer('terminus',size=92,wipe='hatch',ink='#f7b733')
    T.clip('l1',.2,2.0,(.5,.55,.9),(.4,.62,.55)).card('Owls|run the post here.',1.1).clip('l6',.2,3.0).clip('angry',.4,2.6,(.45,.45,.75),(.5,.5,.55)).card('They do not like|waiting.',1.1).clip('l6',3.0,4.0,(.4,.6,.6)).art(OD+'terminus.png',2.2,(.5,.34,.42),(.5,.4,.95)).clip('ticket',.0,1.0,(.7,.3,.6)).end(PL).save(32)
@job
def proper_conduct():
    T=Trailer('proper-conduct',size=96,wipe='scissor',bg='#c4271b',ink='#f4ead6',ls='-.06em')
    T.clip('drive',.2,2.6,(.55,.45,.8)).card('Lihua will do it|for you.',1.0).clip('drive',3.6,5.8,(.55,.55,.75),(.6,.65,.5)).card('She will do|all of it.',.95).clip('hands',.4,4.6,(.5,.5,1)).card('And she|does not sleep.',.95,bg='#1a1716').clip('night0',.2,1.6,w='cut').clip('night4',.2,2.2,(.5,.5,1),(.35,.6,.6),w='cut').card('On Friday she|brings all of them.',1.1).clip('boss1',.1,3.0).clip('boss2',.8,3.2).art(O2+'proper-conduct.png',1.8,(.42,.3,.8),(.5,.62,1)).end(PL).save()
@job
def cartographers_table():
    m=(.5,.52,.78);T=Trailer('cartographers-table',size=76,wipe='pixel',ls='-.04em',bg='#2a241b',ink='#fff6dc')
    T.clip('make',.1,2.6,(.5,.52,.9),(.45,.55,.6)).card('Make|a world.',.9).art(OD+'cartographers-table.png',2.0,(.5,.12,.7),(.5,.55,.7)).clip('war',.0,2.4,m,(.6,.5,.5)).card('Then they|both look at you.',1.1).clip('peace',.2,3.4,(.5,.5,1),(.6,.45,.8)).art(WD+'cartographers-table.png',1.8,(.3,.4,.4),(.75,.55,.5)).end(PL).save(30)
@job
def old_blood():
    b=(.32,.52,.52);T=Trailer('old-blood',size=92,wipe='push',ink='#f0b13a')
    T.clip('title',.0,1.2,(.5,.25,.95),(.5,.28,.75)).card('Your beasts|remember.',1.0).clip('siege',.0,2.2,b).clip('siege',2.6,5.6,b,(.34,.5,.4),sp=1.2).card('What hurt them|changes them.',1.1).clip('siege',5.6,6.7,b,(.34,.5,.42)).art(WD+'old-blood.png',1.8,(.8,.3,.4),(.55,.5,.8)).art(OD+'old-blood.png',1.5,(.3,.55,.6),(.62,.42,.7)).end(PL).save(28)
@job
def novares():
    T=Trailer('novares',size=120,wipe='page',ls='0')
    T.clip('open',.9,2.9,(.5,.45,.7)).card('Four small things|a day.',1.1).clip('day',.2,2.3,(.5,.5,.72),(.45,.45,.6)).clip('day',2.3,3.9,(.5,.45,.72)).card('That is|the whole trick.',1.0).art(OD+'novares.png',2.4,(.4,.76,.75),(.5,.14,.8)).end('Free in your browser',2.4).save()
@job
def the_draw():
    m=(.33,.5,.46);T=Trailer('the-draw',size=120,wipe='push',ink='#fffaf0',ls='-.01em',lh=.9)
    T.clip('draw',.0,2.4,m,(.33,.5,.4)).card('You did not|pick this.',1.0).clip('draw',2.6,4.6,(.74,.55,.5)).clip('pct',.2,3.0,m).art(WD+'the-draw.png',1.8,(.42,.4,.35),(.8,.6,.45)).card('So where|did you land?',1.0).art(OD+'the-draw.png',1.4,(.3,.6,.35),(.5,.5,1)).end(PL,sh=0).save()
@job
def spiral():
    T=Trailer('spiral',size=110,wipe='iris',lh=.9)
    d=(.665,.5,.4)
    T.clip('dial',.0,2.6,d).card('Fifteen dots.',.8).clip('dial',2.6,4.4,d,(.665,.5,.28)).art(WD+'spiral.png',1.8,(.72,.5,.4),(.72,.5,.6)).card('One minute|to come back|together.',1.3).art(OD+'spiral.png',1.8,(.5,.2,.8),(.5,.5,1)).end('Free for Android').save()
@job
def waterlogged():
    T=Trailer('waterlogged',size=96,wipe='drip',bg='#b23425',ink='#edebe2',lh=1)
    m=(.71,.57,.46)
    T.clip('demo',.2,2.4,m).card('Every prompt|drinks a little.',1.1).clip('demo',2.4,5.0,m,sp=1.3).art(OD+'waterlogged.png',1.8,(.5,.2,.9),(.5,.6,.9)).card('Now you|can see it.',.95).clip('demo',5.6,7.9,m,(.72,.6,.36),sp=1.2).end('Free for your browser').save()
@job
def visiting_hours():
    T=Trailer('visiting-hours',font="400 92px/1 Vh,serif",wipe='hatch',ls='0')
    a=lambda x,y,**k:T.clip('all',x,y,**k)
    a(.0,1.1,z=(.5,.5,1),z1=(.5,.48,.8)).card('Every illness|is somebody.',1.1);a(1.2,4.6);T.card('Do not|get greedy.',.9);a(4.75,7.4);T.card('Bring|a torch.',.9);T.art(O2+'visiting-hours.png',1.6,(.5,.72,.62),(.45,.62,.9));a(8.95,11.7);T.end(PL).save(35,size='720:450')
@job
def headworks():
    T=Trailer('headworks',size=100,wipe='push',bg='#a8402f',ink='#f6e3bd')
    T.clip('ext',.0,1.4,(.5,.5,1),(.5,.52,.8)).clip('in',.6,2.4).card('1,008 thoughts|on the floor.',1.0).clip('bot',.4,3.2).art(O2+'headworks.png',1.8,(.5,.75,.8),(.5,.5,1)).card('Somebody|has to tidy up.',1.0).clip('sneeze',.1,2.0).card('It sneezes.',.8).clip('bot',3.4,5.6).clip('orbit',.1,2.6).end(PL).save(34)
@job
def slightly_off():
    T=Trailer('slightly-off',size=96,wipe='cut',lh=1)
    T.clip('turn',.4,2.4).card('It is your shadow.',1.0).clip('shadow',.2,1.8).card('Until|it is not.',1.0,bg='#111',ink='#fff').clip('shadow',2.0,3.2).clip('run',.2,1.6).card('Then borrow|a bigger one.',1.0).clip('ride',.1,3.0).card('Everybody else|has one.',1.0).clip('crowd',.0,1.4).clip('folk',.1,1.9).card('Then the sun|gets up.',1.0).clip('sun',.1,3.0).art(OD+'slightly-off.png',1.6,(.55,.2,.7),(.5,.4,1)).end(PL).save()
@job
def copy_it_wrong():
    # each round is three seconds of looking, then drawing, then what slipped
    T=Trailer('copy-it-wrong',font='400 130px/.86 Rb,cursive',wipe='page',ls='0')
    T.clip('r0',.5,2.0);T.card('Look|for three seconds.',1.0);T.clip('r0',3.4,6.9,sp=1.25);T.card('Now draw it.',.8);T.clip('r1',3.3,7.4,sp=1.6);T.clip('r3',3.2,6.9,sp=1.4);T.card('Keep what you got|wrong.',1.1,ink='#c8321f');T.clip('end',.0,2.6);T.art(WD+'copy-it-wrong.png',2.0,(.6,.15,.45),(.78,.75,.4));T.end(PL,sz=92).save(24)
@job
def over_here():
    T=Trailer('over-here',font="900 120px/.84 'Tover-here'",wipe='iris',ls='0')
    T.card('You are|a lighthouse.',1.0).clip('first',.3,3.9,(.42,.42,.62),(.36,.4,.55)).card('Everything comes|to the light.',1.1).clip('ferry',.4,3.4).card('Everything.',.8,ink='#e8492f').clip('fish',.3,3.6).clip('fog',.4,2.6).clip('moon',.5,3.6).art(O2+'over-here.png',1.7,(.5,.5,.9),(.5,.45,1)).clip('dawn',.0,2.4).end(PL,sz=150).save(26)
@job
def blot():
    T=Trailer('blot',size=104,wipe='dots',ls='0',lh=.98)
    J=(.5,.56,.5);T.art(OD+'blot.png',1.3,(.5,.4,.62),(.5,.42,.95)).card('Somebody|spilled.',.8).clip('start',.9,3.9,(.5,.5,.9),(.5,.6,.55)).card('Two the same|have a kid.',1.0).clip('chain',.2,3.3,(.5,.62,.46),(.5,.72,.36)).card('It takes after|both of them.',1.0).clip('mid',.3,3.2,(.5,.6,.56),(.5,.62,.48)).card('Badly.',.8,ink='#c42a45').clip('full',.2,3.0,(.5,.55,.62),(.5,.5,.52)).art(O2+'blot.png',2.6,(.5,.9,1),(.5,.24,.8)).end(PL,sz=150).save(26)
@job
def from_zero():
    T=Trailer('from-zero',size=112,wipe='page',ls='-.03em',lh=.95)
    T.clip('title',.2,2.0,(.4,.45,.8),(.42,.42,.95)).clip('run',.1,3.4,(.42,.55,.85),(.45,.55,.95)).card('One pencil.',.85).clip('run',3.4,6.6,(.5,.5,1),(.85,.4,.5)).card('Do not|break it.',.9,ink='#cf2e24').clip('miss',.2,2.8,(.4,.3,.8),(.4,.25,.65)).art(OD+'from-zero.png',2.0,(.62,.72,.6),(.5,.42,1)).end(PL,sz=124).save(25)
@job
def stillfall():
    T=Trailer('stillfall',font='400 66px/1 Jo',wipe='flash',bg='#0a1020',cap='color:#fff;text-shadow:0 2px 26px #000a')
    T.clip('open',.05,1.5,cap='Amber',w='cut')
    for c,b,n in (('worm',2.2,None),('zoo',1.7,'Lull'),('w1',1.6,'Tide'),('w2',1.6,'Bloom'),('cloud',1.8,'Crown'),('w3',1.7,'Cinder'),('jet',1.7,'Shelf'),('comb',1.8,'Comb'),('w4',1.5,'Hush'),('w9',1.7,'Squall')): T.clip(c,.05,b,cap=n)
    T.clip('hor',.05,1.62,cap='Horizon').card('One long drop.',1.0,bg='#000',ink='#fff',w='cut').end(PL,2.8,sh=.0).save(31)
if __name__=='__main__':
    for k in sys.argv[1:] or J: J[k]()
