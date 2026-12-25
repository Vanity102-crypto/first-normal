import sys;sys.path.insert(0,'/fnw/vh');import art
C="cam:{x:0,y:1.6,z:%s,h:0,p:%s,r:0},fov:%s,px:1.5,k:[1.7,.5,.08],l2:[1.4,2.4,.8]"
B={'cold':('ROOM(E,0,1.2,{...base});',2.1,.1,1.05,'{...base}'),'flu':('ROOM(E,1,1.2,{...base});',2.0,.02,1.0,"{...base,t:1.6}"),'migraine':('ROOM(E,2,1.2,{...base});',1.9,.04,1.0,'{...base}'),'malaria':('ROOM(E,3,1.2,{...base});',2.4,.05,1.1,'{...base,fever:1}'),'tetanus':('ROOM(E,4,1.2,{...base});',2.0,-.02,1.05,'{...base}'),'rabies':('HALL(E,1.2,0);',2.4,-.06,1.0,'{...base,far:.03,mode:"shots"}'),'ffi':('ROOM(E,6,1.2,{...base});',1.9,.05,1.0,'{...base}'),'yours':('ROOM(E,7,1.2,{...base});',2.3,-.05,1.05,'{...base}')}
sc={k:(600,860,"go(600,860,{"+C%(z,p,f)+"});"+r+f"BOSS.{k}.draw(E,{s})") for k,(r,z,p,f,s) in B.items()}
R=art.shoot(list(sc),sc,'/fnw/vh/art/d-');from PIL import Image
c=Image.new('RGB',(8*240,344))
for i,k in enumerate(sc): R[k].save(f'/fnw/fn/visiting-hours/img/room-{i+1}.webp',quality=80);a=R[k].copy();a.thumbnail((238,344),1);c.paste(a,(i*240,0))
c.save('/tmp/z.png')
