# the game by itself in one file, to /home/claude/vh-preview.html
import re,subprocess
subprocess.run(['python3','/fnw/vh/build.py'],check=True)
h=open('/fnw/fn/visiting-hours/play/index.html').read()
h=re.sub(r'<link rel="(icon|apple-touch-icon|manifest)"[^>]*>','',h)
m='<meta name="claude:search" content="Visiting Hours, a first person 3D boss fight game drawn in ink. You play a plague doctor on ten night shifts. Each night ten people say how they feel, you pick three to five to see without knowing what they have, choose the order, dodge left, right or back when a bell rings, hit back with a cane, and keep an upgrade each morning. Has eighteen illnesses, a short tutorial, three difficulties, keyboard, mouse, touch or controller.">'
h=h.replace("</title>","</title>"+m,1);i=h.index("if('serviceWorker'in navigator");j=h.index("</script>",i)
open('/home/claude/vh-preview.html','w').write(h[:i]+h[j:]);subprocess.run(['python3','/fnw/con/one.py','visiting-hours'],check=True)
