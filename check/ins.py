from playwright.sync_api import sync_playwright as S
s=open('/fnw/fn/games/intro.js').read();a=s.index("n(146.8*K,b+.33,1.7,.2,'sine')}catch(e){}}");s=s[:a]+"n(146.8*K,b+.33,1.7,.2,'sine');window.OK=(window.OK||0)+1}catch(e){window.SE=(window.SE||[]).concat(k+':'+e.message)}}"+s[a+len("n(146.8*K,b+.33,1.7,.2,'sine')}catch(e){}}"):]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=b.new_page();g.goto('http://localhost:8201/privacy/');g.mouse.click(400,300);g.add_script_tag(content=s)
    for k in "house visiting-hours stillfall kemetropolis dept-of-buttons blot fractal flop-trot terminus headworks slightly-off copy-it-wrong proper-conduct model-citizen extinction-run flyting from-zero old-blood cartographers-table the-draw novares spiral waterlogged school".split():
        g.evaluate("k=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0';document.body.append(d);FNIntro(d,k,{done:()=>d.remove()});FNIntro(d,k,{fast:1,done:()=>0})}",k);g.wait_for_timeout(60)
    g.wait_for_timeout(500);print(g.evaluate("[window.OK,window.SE]"))
