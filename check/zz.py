import zipfile,glob,os,sys
from playwright.sync_api import sync_playwright as S
R='/fnw/fn/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in sorted(glob.glob(R+'*/download/*.zip')):
        k=f[len(R):].split('/')[0];d=f'/tmp/zp/{k}';os.system(f'rm -rf {d}; mkdir -p {d}');zipfile.ZipFile(f).extractall(d)
        h=glob.glob(d+'/**/*.html',recursive=True);h=[x for x in h if x.endswith('index.html')] or h
        g=b.new_page(viewport={'width':1000,'height':640});g.set_default_timeout(60000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:140]));g.on('requestfailed',lambda r:r.url.startswith('file') and er.append('MISS '+r.url[-60:]))
        try: g.goto('file://'+h[0]);g.wait_for_timeout(2500);r=g.evaluate("[typeof FNA,!!document.querySelector('canvas,button')]")
        except Exception as e: r=str(e)[:100]
        print(k,round(os.path.getsize(f)/1e6,1),r,er[:3],flush=True);g.close()
