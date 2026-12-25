import sys,os,json,datetime,zipfile
sys.path.insert(0,'/fnw')
import art;from art import *
T={
'fn':('First Normal','FirstNormal','Name: keep','The umbrella everything else sits under. This is your own pixel mark, untouched.',[('#1B1A17','ink'),('#F3EEE5','paper'),('#B8432F','red'),('#E2B13C','yellow'),('#FBF8F2','white')],'Pixelify Sans Bold, Jost','Everything snaps to one pixel grid. Shadows are hard, black and offset.','Smooth the mark, round a corner, blur a shadow, or give it a color.'),
'day':('Dayboat','Dayboat','Name: new','The boat the sun rode by day in Egypt, and the small American boat that goes out and comes home the same day. Said the way it looks.',[('#2B211B','silt'),('#EDE3CC','linen'),('#B9552B','hull'),('#A9E000','hi-vis')],'Limelight, Jost SemiBold','The spiral works alone on the shirt. Hi-vis green only shows as one small sewn tab.','Pyramids, ankhs, gold foil, or fake distressing.'),
'for':('First Normal Forum','Forum','Name: changed','The history platform was also called First Normal, so two things shared one name. Forum was already yours, and it is where laws got argued.',[('#E2B13C','yellow'),('#1B1A17','ink'),('#B8321F','speaker'),('#FBF8F2','white')],'Pixelify Sans Bold, Jost','You are always the red block, facing the room. Records are drawn as the real object they were kept on.','Parchment textures, laurel wreaths, marble busts, brown and orange.'),
'fra':('Fractal','Fractal','Name: keep for now','Your split wordmark stays. The new mark shows the whole game: land breaks into smaller land, and the last piece goes red.',[('#1A1712','dirt'),('#C6FF3D','held'),('#8FBF22','far'),('#FF4B2E','lost'),('#F3F7E6','chalk')],'Unbounded Black, Jost','Only triangles. Red only ever means you are about to lose something.','Circles, glow, hexagons, or Mandelbrot swirls.'),
'sti':('Stillfall','Stillfall','Name: keep','The first half of the word stands still. The second half slides down the dune.',[('#F2A33C','amber'),('#B8432A','dune'),('#5E2338','shade'),('#4E9A97','other world'),('#CFE6DF','air')],'Jost SemiBold','Flat bands of color. The drop always shows a different world than the one it is in.','Hairline capitals, A drawn as a triangle, lens flare, purple nebulas.'),
'but':('Dept. of Buttons','Buttons','Name: changed','Peter Panic is already an Adult Swim game from 2016. Your own joke building had the better name, and Peter still gets his credit.',[('#E5321F','button'),('#5DB7F5','sky'),('#14121A','marker'),('#4FBF62','lawn'),('#C9B6EA','office')],'Londrina Solid Black','The two buttons are his eyes. Every line is fat marker and slightly wrong.','Yellow, straight rulers, drop shadows, or a third button.'),
'kem':('KEMETROPOLIS','Kemetropolis','Name: keep','Every letter is a tower with its lights on, and the sun is stuck in the word. Kep is copied pixel for pixel from your game.',[('#1B1440','night'),('#FFE9B0','limestone'),('#FFD34D','sun'),('#8FBF2C','Kep'),('#2FD6C3','window')],'Drawn from Press Start 2P','Teal is only ever a lit window or the ground line. Kep stays small next to everything.','Neon pink grids, hieroglyph fonts, or redrawing Kep.'),
'spi':('Spiral','Spiral','Name: keep','Fifteen dots, same as the app. The last one is the only red one, and it doubles as the dot on the i.',[('#CFAC7F','kraft'),('#2A1A0F','seed'),('#A8361C','last dot')],'Overpass ExtraBold','Three colors, no lines. If it is not a dot or a number, take it off.','Rings, progress bars, streaks, gradients, or a dark blue sleep theme.'),
'par':('Paradollia','Paradollia','Name: keep','A placeholder until you draw your own. The shape is cut so nobody agrees on what it is. I left out the girl, the guards and the doll.',[('#3A1D66','purple'),('#3F6BE0','blue'),('#F58AC6','pink'),('#FFF6FB','paper')],'Caprasimo, cut and tilted by hand','Cut paper edges and one hard offset. Ask people what they see before you tell them.','Smooth gradients, sparkles, or a shape with one right answer.'),
'hea':('Headgate','Headgate','Name: keep','The H is a real headgate: two posts, a plank you crank up, and water getting out under it.',[('#1E2A5A','night'),('#F0DDAE','moon'),('#B4442B','plank'),('#4FA39A','ditch water'),('#15161F','ink')],'Sancreek, Smythe','The water line runs under the title on every cover and rises book by book.','Dreamcatchers, feathers, real tribal patterns, bullet holes, sepia.'),
'cri':('The Perfect Crime','PerfectCrime','Name: keep','A tag with nobody written on it. It could be a toe tag or a coat check, and the book never tells you which name belongs there.',[('#C6D6C6','clinic'),('#2C443D','tile'),('#D8B478','tag'),('#A8281E','string'),('#1C2A26','ink')],'Six Caps, Jost','Clinic green and quiet. The tag stays blank on every version.','Black with red splatter, chalk outlines, fingerprints, typewriter fonts.'),
'wed':('Wedjat','Wedjat','Name: keep','Your four directions ball, twisted like a pinwheel so it looks like it can roll between devices. The wireframe is the hologram.',[('#10231F','dark glass'),('#F4EBD6','white'),('#D13B2A','red'),('#EDB52E','yellow'),('#15130F','black')],'Drawn from single lines','Mood is shown by which color spreads. The eye never changes shape.','Robot faces, chat bubbles, blue glow, or a sparkle icon.'),
'flo':('Flop Trot','FlopTrot','Name: keep','These are the letters your game already has, and they beat mine. FLOP hangs off pins, TROT is standing in his shoes, and the Os are his two button eyes.',[('#2E7D68','wallpaper'),('#FFFAF0','stuffing'),('#FFD23C','mustard'),('#2E7FC2','left eye'),('#D62F36','vest')],'Drawn by the game itself','Everything looks sewn. If it has an edge, the edge has stitches.','Plastic shine, 3D renders, or a doll that is actually scary.'),
'wat':('Waterlogged','Waterlogged','Name: keep','Painted like a ship hull: black above the water, red below. The numbers up the side are the gauge.',[('#17191C','topside'),('#B23A26','below water'),('#EDEBE2','stencil'),('#F3B9A4','wet stencil')],'Saira Stencil One, Jost','The water line is the interface. Everything under it is red.','Frosted glass, teal gradients, water drops, or a leaf.'),
}
FL='<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;600&amp;family=Pixelify+Sans:wght@700&amp;display=swap" rel="stylesheet">'
def page(title,w,h,body):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FL}
<style>
body{{margin:0}}
a{{color:#B8432F}}a:hover{{color:#1B1A17}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
def sized(sv,w,h): return sv.replace('<svg ',f'<svg width="{w}" height="{h}" style="display: block; flex: none" ',1)
BW,BH=1200,880
FLOPIMG='<img src="/_blob/37614bbf56bafe03b7fc4fddee97e775" alt="Flop Trot" style="position: absolute; left: 400px; top: 200px; width: 760px; height: 145px">'
def board(k):
    n,_,v,why,cols,ty,al,ne=T[k]
    mk=lambda z:sized(svg(240,240,getattr(art,'m_'+k)(),label=n+' icon').replace('id="drm"',f'id="drm{z}"').replace('#drm)',f'#drm{z})'),z,z)
    ch=''.join(f'<div style="display: flex; flex-direction: column; gap: 6px; width: 88px"><div style="height: 44px; background: {c}; border: 2px solid #1B1A17; box-sizing: border-box"></div><div style="font-size: 15px; line-height: 1.2">{m}<br>{c}</div></div>' for c,m in cols)
    lab=lambda t:f'<div style="font-size: 17px; font-weight: 600">{t}</div>'
    return page(n,BW,BH,f'''<div style="position: relative; width: {BW}px; height: {BH}px; box-sizing: border-box; background: #FBF8F2; color: #1B1A17; font-family: Jost, Futura, sans-serif">
{sized(svg(W,H,getattr(art,'h_'+k)(),label=n+' logo'),BW,540)}{FLOPIMG if k=='flo' else ''}
<div style="border-top: 4px solid #1B1A17; padding: 30px 40px 0; display: grid; grid-template-columns: 430px 300px 1fr; column-gap: 40px">
<div style="display: flex; flex-direction: column; gap: 10px">
<h1 style="margin: 0; font-family: 'Pixelify Sans', Jost, sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05">{n}</h1>
<div style="font-size: 18px; font-weight: 600; color: {"#A33A27" if "keep" not in v else "#5F594F"}">{v}</div>
<p style="margin: 0; font-size: 19px; line-height: 1.4">{why}</p>
</div>
<div style="display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: flex-end; gap: 16px">{mk(128)}{mk(56)}{mk(28)}</div>
<div>{lab('Letters')}<div style="font-size: 18px; line-height: 1.35">{ty}</div></div>
</div>
<div style="display: flex; flex-direction: column; gap: 14px">
<div>{lab('Always')}<div style="font-size: 18px; line-height: 1.35">{al}</div></div>
<div>{lab('Never')}<div style="font-size: 18px; line-height: 1.35">{ne}</div></div>
</div>
</div>
<div style="padding: 20px 40px 0; display: flex; gap: 14px">{ch}</div>
</div>''')
MW,MH=1760,940
def main():
    cells=''
    for k in ITEMS:
        n,_,v,*_r=T[k];red='keep' not in v
        cells+=f'<div style="display: flex; flex-direction: column; gap: 10px; width: 216px"><div style="border: 4px solid #1B1A17; box-shadow: 8px 8px 0 #1B1A17; width: 208px; height: 208px">{sized(svg(240,240,getattr(art,"m_"+k)(),label=n+" icon"),208,208)}</div><div style="margin-top: 10px; font-size: 24px; font-weight: 600; line-height: 1.15">{n}</div><div style="font-size: 18px; color: {"#A33A27" if red else "#5F594F"}">{v}</div></div>'
    return page('All fourteen',MW,MH,f'''<div style="width: {MW}px; height: {MH}px; box-sizing: border-box; background: #F3EEE5; color: #1B1A17; font-family: Jost, Futura, sans-serif; padding: 56px 64px 0">
<div style="display: flex; align-items: center; gap: 30px">{sized(svg(37,38,runs(LOGO,1,0,0,{'#':'#1B1A17'}),label='First Normal mark'),111,114)}
<h1 style="margin: 0; font-family: 'Pixelify Sans', Jost, sans-serif; font-weight: 700; font-size: 76px; line-height: 1">fourteen things, fourteen looks</h1></div>
<div style="margin-top: 54px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); column-gap: 20px; row-gap: 44px">{cells}</div>
</div>''')
if __name__=='__main__':
    os.makedirs('dz/project',exist_ok=True)
    B={'Main.dc.html':{'x':0,'y':0,'w':MW,'h':MH,'title':'All fourteen'}}
    open('dz/project/Main.dc.html','w').write(main())
    for i,k in enumerate(ITEMS):
        f=T[k][1]+'.dc.html';open('dz/project/'+f,'w').write(board(k));B[f]={'x':(i%3)*(BW+80),'y':MH+140+(i//3)*(BH+120),'w':BW,'h':BH,'title':T[k][0]}
    at=datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    json.dump({'v':3,'createdOnFiles':{'v':1,'at':at},'title':'First Normal: names, logos and styles','launch':{'view':'canvas'},'pages':[],'boards':B,'order':list(B),'notes':{},'designSystems':[]},open('dz/project/canvas.json','w'))
