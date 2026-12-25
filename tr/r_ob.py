import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('old-blood','old-blood/play/',w=1280,h=800,dsf=1.5);r.open('title');r.go(30);r.close()
r.click('Begin the camp');r.live(300);r.click('March with');r.live(300);r.open('map');r.go(40);r.close();r.click('^March');r.live(600)
r.open('siege');r.go(6)
for i in range(3):
    r.js("document.querySelector('.trayb').click()");r.go(8);r.js("i=>{const t=document.querySelectorAll('.tile.ok');t[[0,1,3][i]%t.length]?.click()}",i);r.go(10)
r.click('Begin the siege');r.go(16)
for i in range(4): r.click('^Clash');r.go(28)
r.close();r.end()
