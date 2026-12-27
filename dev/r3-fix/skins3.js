const sf=__sf, S=sf.save; S.st={km:200,bounce:50,endless:200,ride:30,deep:900,rolls:12,air:1,airF:1,wolf:0}; Object.assign(S.won,{warden:1,unhurt:1,vigil:1,soul:1}); for(const w of [0,1,2,3,4,5,6,7,8,9,10]){ S.md[w]=3; (S.cip||(S.cip={}))[w]=[1,1,1]; } S.form='drop';
const st=document.createElement('style'); st.textContent='.shp{grid-template-columns:repeat(5,1fr)!important} .shp button:nth-child(-n+8){display:none!important} #fin .box{width:1260px!important;max-width:none!important} .fh,.mdt{display:none}'; document.head.append(st);
document.getElementById('bFin').click(); await new Promise(y=>setTimeout(y,3000)); document.querySelector('.shp').scrollIntoView(); await new Promise(y=>setTimeout(y,4000)); return 1;
//SHOT skins_big
