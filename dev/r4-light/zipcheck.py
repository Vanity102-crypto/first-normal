# zipcheck.py ZIP : unpacks the offline game into a new folder and opens it from disk
import sys,zipfile,tempfile; sys.path.insert(0,'/tmp/L')
from pw import *
d=tempfile.mkdtemp(); zipfile.ZipFile(sys.argv[1]).extractall(d); L=[]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':256,'height':144}); pg.set_default_timeout(200000); pg.on('pageerror',lambda e:L.append(str(e)[:200])); pg.on('requestfailed',lambda r:L.append('failed '+r.url[-80:]))
    pg.goto('file://'+d+'/Stillfall/Stillfall.html'); pg.wait_for_selector('#boot.off',state='attached'); t=open(d+'/Stillfall/Stillfall.html',encoding='utf-8').read(); print('opens, tall ferns inside:', 'uEye' in t, 'errors', L[:4]); b.close()
