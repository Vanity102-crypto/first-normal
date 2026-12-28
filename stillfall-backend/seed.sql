-- The levels made by Stillfall. The levels themselves come with the game, this is only for counting and finding them. Made by dev/r8-shared/starters.mjs. Safe to run again.
insert into stillfall.levels(code,name,line,print,len,things,looks,kinds,pic,guess,diff,looked,featured_at) values
('SHORE1','Noon that never left','Ride it down, let go on the way up','b3949ced1b3de08f092c406dd1170cb2183ad6b54160ed97e872a3663e981dae',3200,38,'{0}','{0}','{}',0,0,true,now()-interval '0 minutes'),
('SHORE2','Lampwater','Every light down there is awake','f0bb1104230aa746a316fa6d74903333f388c3d4dc18d59ea617054732c61d81',3600,41,'{2}','{1,2}','{}',0,0,true,now()-interval '1 minutes'),
('SHORE3','Gates out walking','They were here first. Go under','edcbb624f3bc41d060d1cb8fccfceff236b2f13328ee07d62570c05086a99a40',3800,33,'{6}','{0}','{}',0,0,true,now()-interval '2 minutes'),
('SHORE4','Three moons, one road','Skim them. They do not mind','32ed486dabfe4e85e9e02bc70b698278f431adb37e9d9d79974ee6485f8f58d7',4200,31,'{5}','{4}','{}',0,0,true,now()-interval '3 minutes'),
('SHORE5','Rowers over the snow','Start high, stay high, wave','3d598ab23b4d2bdfbb7ad2a80b30f53755996cc0e6b6896906da34aaf65ce09b',4400,29,'{7}','{0}','{}',0,0,true,now()-interval '4 minutes'),
('SHORE6','Glass cathedral','Somebody froze in the middle of a song','301d0d43c4f0bb2ca21d62f90481460e8928e757891cb9720412a204d4429a0d',4000,44,'{4}','{0}','{}',1,1,true,now()-interval '5 minutes'),
('SHORE7','Red moon, black teeth','There is always a gap','2b0b9632196d7dc53e70a1bd0fda519d46bd9770b958e716c9813996f296615f',3800,57,'{8}','{0}','{}',3,3,true,now()-interval '6 minutes'),
('SHORE8','The sea stood up','Go when it goes','404827a6cfd19431381403e99b5cf54957b1a581020ee57ad195ebe22c9ca158',4200,25,'{9}','{1}','{}',1,1,true,now()-interval '7 minutes'),
('SHORE9','What the ground eats','It heard you land','88bf7975bdcb8121e3c41952b0fa0b2df32c75157141ceac6bb4587e2836e82b',4200,46,'{3}','{0}','{}',3,3,true,now()-interval '8 minutes'),
('SHOREA','Throat of the star','It pulls. You lean','cc98a460176f0fddeca5c0fab157b1153209e8da0818a940868aa28063316fae',4600,29,'{10,5}','{4}','{}',2,2,true,now()-interval '9 minutes'),
('SHOREB','Down, and then further','Hold your breath. You do not need it','564caa4b0ee004632868bea23ffe0b15dba42c271815151ec3d0f4e7f97cb60b',4400,39,'{1,2,6}','{1,2}','{}',0,0,true,now()-interval '10 minutes'),
('SHOREC','All the way out','Sand, sea, snow, and then nothing at all','861017ecded320b15aebb98b3a091362a8d57bfa9d347cba7eb36c28b7a6e27b',9600,57,'{0,6,4,2,10}','{0,1,4}','{}',0,0,true,now()-interval '11 minutes')
on conflict(code) do update set name=excluded.name,line=excluded.line,print=excluded.print,len=excluded.len,things=excluded.things,looks=excluded.looks,kinds=excluded.kinds,guess=excluded.guess;
