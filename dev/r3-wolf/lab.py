import sys, time; sys.path.insert(0,'/tmp/t')
from pw import *
shots=[a.split('=') for a in sys.argv[1:]]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':520,'height':340}); logs=[]
    pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
    pg.goto('http://127.0.0.1:8311/stillfall/play/wolflab.html'); pg.wait_for_function('window.ready',timeout=300000)
    for name,js in shots:
        pg.evaluate(js); pg.screenshot(path='/tmp/r3-wolf/'+name+'.png')
    print('\n'.join(logs)); b.close()
