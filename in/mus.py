from playwright.sync_api import sync_playwright as S
import base64,numpy as np
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/');g.add_script_tag(path='/fnw/con/music.js')
    for k in ['copy-it-wrong','dept-of-buttons','fractal','flyting','old-blood','cartographers-table','novares','the-draw']:
        r=g.evaluate("""async k=>{const L=40,A=new OfflineAudioContext(1,L*22050,22050);FNMusic(k,{test:A,len:L-2});const b=(await A.startRendering()).getChannelData(0);let u=new Uint8Array(new Int16Array(b.map(x=>Math.max(-1,Math.min(1,x))*32767)).buffer),s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}""",k)
        a=np.frombuffer(base64.b64decode(r),'<i2')/32768;q=a.reshape(-1,22050);print(k,'peak %.2f rms %.3f'%(abs(a).max(),(a**2).mean()**.5),'quietest second %.3f'%((q[1:38]**2).mean(1)**.5).min())
