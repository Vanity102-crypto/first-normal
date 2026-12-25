import sys,time,subprocess;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
W,H,Q,only=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4] if len(sys.argv)>4 else 'all'
CAM="window.CAM=a=>{const q=a.p,c=a.cam;const T=__sf.V.time;c.x=q.x+Math.sin(T*.5)*2.6;c.s=q.s-10.5;c.y=Math.max(q.y+3,c.y-3);c.tx=q.x;c.ts=q.s+40;c.ty=c.y+3.4;c.fov=66;a.open=a.open||a.p.vy>-6};0"
with S() as p:
    g=page(p,W,H,Q);g.evaluate(CAM);g.evaluate("()=>{__sf.V.scale=1;__sf.V.resize();__sf.V.setQuality=()=>{}}")
    def roll(nm,w,at,n,dt=1/20,pre=6):
        if only!='all' and nm not in only.split(','):return
        t=time.time();P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',f'/fnw/tr/c/stillfall_{nm}.mp4'],stdin=subprocess.PIPE)
        g.evaluate("([w,a,n,d])=>{__sf.launch(w,{at:a,auto:true});for(let i=0;i<n;i++)G(1,d)}",[w,at,pre,dt])
        for i in range(n): P.stdin.write(base64.b64decode(g.evaluate("d=>G(1,d)",dt).split(',')[1]))
        P.stdin.close();P.wait();print(nm,round(time.time()-t),'s',flush=True)
    for w in range(5): roll(f'x{w}',w,5200-215,66,1/14,4)
    roll('open',0,2560,40);roll('hor',5,2560,40);roll('bloom',2,700,30);roll('hush',4,3150,30)
    g.context.browser.close()
