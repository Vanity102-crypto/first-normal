const sf=__sf, S=sf.save; S.st={km:200,bounce:50,endless:200,ride:30,deep:900,rolls:12,air:1,airF:1,wolf:0}; Object.assign(S.won,{warden:1,unhurt:1,vigil:1,soul:1}); for(const w of [0,1,2,3,4,5,6,7,8,9,10]){ S.md[w]=3; (S.cip||(S.cip={}))[w]=[1,1,1]; } S.form='drop';
document.getElementById('bFin').click(); await new Promise(y=>setTimeout(y,3000)); document.querySelector('.shp button:nth-child(9)').scrollIntoView(); await new Promise(y=>setTimeout(y,3000)); return [...document.querySelectorAll('.shp button')].filter(b=>b.getAttribute('aria-disabled')==='true').length;
//SHOT skins_all
