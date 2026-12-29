# Stillfall handoff, Dec 27 2026

Repo: Vanity102-crypto/first-normal. Branch `main` is the live site (GitHub Pages). Branch `workshop` builds the rest of the site. The game is stillfall/play/index.html and stillfall/play/js/*.js, with no build step. Raise `const C` in stillfall/sw.js with every publish so players get the new files. Rebuild stillfall/download/stillfall-offline.zip from workshop's con/zips.py.

## Live now (main)
- Round one: river of time start screen, level maker, soul stage, new creatures, droplet shapes and medals, Threnody (the Cinder boss, called the Warden back then; the files still are).
- Rower (sky whale) back, far fewer and smaller water dots (cache 42).
- Part one of round two (cache 43): Fathom (way deep water, world 14), sharper visuals (VISUALS.md is the research), better levels, maker and level checker, new sound mix (soundmix.js), enemies in Shelf, Crown, Tide, Cinder and Hush.
- Part two of round two (main f1c6856, cache 44, then 9ed223f, cache 45, both checked live):
  - Water: one kind with two switches, See through and Can go under. Hold to dive, let go to rise. Old saved levels map onto the switches. Tidal waves in Tide and Squall, whirlpools, wave pools, reef life (tide.js, tidefx.js, reef.js, watersnd.js).
  - Space: planets you skim with rims, rings, moons and pull, rock belts, gas clouds, comets, a black hole and a star (space.js, spacelay.js, spacekit.js, spacesnd.js). Also maker parts.
  - Soul stage remade as a river of souls with a ferryman (soulriver.js), and it is its own level in the river once seen.
  - Walking cyclops in the soul stage (cyclops.js, cyclopsbody.js, viewer play/?see=cyclops).
  - Ravines in Lull (ravine.js, ravfx.js, cut.js). Maker parts "Seated giant" (letter W, buddha.js, budfx.js, budsnd.js) and "Ravine" (letter Y).
  - Shelf at night under a blood moon (bloodmoon.js), damage heals at every new world (heal.js), wing sparks only from wings you have, ten new droplet shapes with harder unlocks (forms2.js, feats.js).

## Not live, half done
- **The Mountain That Sits, the Buddha boss: LIVE from cache 51.** He is 7,000 m tall (`MH` in mountain.js), sits past the end of Hush and is on the skyline from the start of the level. He never moves from his place. Once he wakes he keeps a set distance ahead of you (`DIST`), and the level grows (`ext`) until he is at rest.
  - How it goes: silk lines run from his open eye to the snow with stone monks climbing down them. Fly through a line to cut it; when all of an eye's lines are cut (`NEED` 3, 3, 4) it closes. Eye two brings a storm and lightning, eye three opens a thousand arms at sunset. Palms of earth stand up out of the snow and slap down. At the end the ground is his open hand: it carries you, he bows, the gate opens. Three hits and you start again at the eye you were on.
  - mountain.js is the fight (`PLAN` is what he does and when), mountfx.js draws him, his palms, monks, silk, lightning, the skies of each phase (`mood`) and the camera (`camera`), mountsnd.js his sounds and music, mounthud.js the three eyes on screen, mountskin.js unpacks buddata.js.
  - The sculpture is made offline in C in dev/bud2: `bash dev/bud2/bake.sh out ../../stillfall/play/js/buddata.js` (3 to 10 minutes). Never edit buddata.js by hand. The maker's Seated giant uses the same carving.
  - Checks: `node dev/bud2/dodge.mjs 8` flies whole fights with a 0.25 s reaction, `solo` tries each attack alone, `way 0` to `way 3` looks for a way out of every attack (found in all tries). `node dev/bud2/run.mjs script.js W H` takes pictures of the real game.
  - What he brings down is sized by how fast you can get to one side (`reach`), so a slow flyer is never trapped.
  - Not checked: a real graphics card or phone, and the sound by ear (only measured).
- **Three-headed wolf boss: LIVE from cache 48.** He is about 2,200 m tall (`K` in wolf.js), stands over Cinder's last gate and is on the horizon from the start of the level.
  - wolf.js is the fight: three burning rings on chains, fly through each one. Ring one gone: his chest opens (`schest`, `lava`, `seaStep`) and lava floods the land, the heat lifts you unless you dive. Ring two gone: he pounces over you (`spounce`), fly out between his legs. Ring three gone: he howls, burns apart, and a wind carries you to the gate and the soul stage. Distances are the constants at the top (`HOME`, `NEAR`, `RING.d`); attack warnings are in `TELL`.
  - wolfbody.js is his body (skin, blades of fur, bones), warden.js draws him and his attacks, wolfair.js is the haze, smoke banks, ruins and falling lumps of lava, wardfx.js is what he does to the ground and sky, wolfsnd.js and wolfmus.js are his sounds and music, wardhud.js his health bar, soulgate.js the portal after him.
  - Round r9: he tears the clouds open with his roar (`airs`, `clear` in wolf.js, the veil in wolfair.js) and they stay open for the fight. `lean()` in warden.js is the camera that keeps his three heads and you in the picture. `way()` in wolf.js runs before every blow: if a slow flyer with a 0.7 s reaction would have no way out, he holds the blow back. His body is built in small steps (`prep()` in warden.js). No words in the fight.
  - `node fair.mjs` tries every blow from many places and speeds with a 0.6 s reaction (0 hits). `LAG=0.6 sh cb2.sh human 0 15` runs whole fights. `see.js` measures how much of him is in the picture.
  - Checks, in dev/r3-wolf/rig: `sh cb2.sh human 0 19` runs 20 fights with a 0.25 s reaction (20 of 20 won, 0 hits at cache 48). `WHAT=roar,mv_chest_1_1.8 node game.mjs p4.js` renders moments of the real game in Node. `sg.js` plays from the wake to the soul stage. Needs `npm i gl@10.0.0-rc.3 jsdom` next to the scripts and the path in host.mjs.
  - Not checked: a real graphics card or phone, and the sound by ear.
- Whirlpools, wave pools and reef life are in, but had no fresh visual check in the last pass.
- Space rock belts at the highest maker density cannot always be dodged; consider a lower cap.
- The cyclops body is about 150k triangles, drawn twice with its reflection. Lower its mesh resolution in cyclopsbody.js if phones struggle.
- Nothing was tested on a real graphics card or phone, and no sound was heard by ear (only rendered and measured).
- The Stillfall page pictures on the site still show the old game.

## Last pass (cache 45)
- The ferryman has a warm lamp, but his hood and robe are still mostly dark. Next: stronger or longer reaching light, and check his robe material takes the soul lights.
- The tidal wave is steeper with a curling lip and more spray, but it reads as a steep breaker, not a towering wall. Next: a hollow near vertical top third, changed in tideH (tide.js) and the profile (tidefx.js) together, then rerun dev/r3-water/t4.mjs.
- Callum's quality bar for everything: everything living moves (breathing, weight, eyes that follow, eased starts), feet planted with no sliding, the world reacts to steps, waves and landings, nothing passes through anything, no popping, flicker or snapping loops, nothing that looks tiled, mirrored or machine made. Check with short captures in motion, not only stills.

## Light and looks (live from cache 47, new land, sea and grass on r4-light after cache 64)
- **Under water:** aqua.js draws one patch of waves into a light map each frame. Everything reads it: the net of light on the floor (`underK`, `underL` in shaders.js), the shafts and lamp glow (`uwFS`), the surface from below (deep.js). `soften()` gives smooth normals. Corals and kelp are in deep.js, glowing life in abyss.js, the giant shapes in abyssbig.js.
- **Cast shadows:** shade.js, two maps from the sun (62 m and 400 m either side). A mesh throws one with `mesh.castShadow = true`, and takes them if its shader multiplies sunlight by `cloudSh(P)`. Off at the lowest quality, off on phones below the highest quality, and the first thing `adapt()` drops when a machine is slow (`V.shade.set`, picture scale under 0.84). The old painted shadows come back by themselves. Cost: about 15 to 20 draws and 50 to 120 thousand triangles a frame.
- **Dune shade:** the slow sun march in `bakeFS`, 44 short steps. Fewer steps bring back round dark patches.
- **Worlds:** each palette in worlds.js has one key light (`sunC`), a cooler `amb`, and haze (`fog`, `mist`, `hor`). `ice` puts bare ice in Hush and Crown, `cap` is snow and is lit for snow, so keep its colour near .5.
- **Stone (`objFS`):** wet from rain and near the sea, sea light thrown up it, a thin edge of sky light.
- **Cinematic:** grade and focus in `finalFS` and `dofFS`, small camera sway in main.js.
- **Watch out for:** a whole number passed as a varying has to be read with `floor(x+.02)`, or pixels flicker between two values. Empty shadow maps must be cleared once or nothing draws at the lowest quality. shaders.js and view.js have very long lines, so merge conflicts there need both sides kept by hand.
- **Testing:** dev/r4-light. `tour.py PORT OUT WxH w6@900,w14@1500ds5h9` takes pictures (`d` dive, `c` cinematic, `q0` to `q2`), `cost.py WORLD AT QUALITY` counts what the shadows add. On a real machine, `?mp=8.3` draws 4K worth of pixels and `?sh=0` leaves the shadows out.
- **Never read a shadow map in a vertex shader.** Direct3D 11 can't build it and the page loses its graphics. `tools/glcheck` (run by stamp.py) refuses it. Grass uses `cloudS0` at the corners and looks at the near map per pixel.
- **One height for the ground:** `height()` holds everything, crests too, so what you see, land on and place things on is the same. terrain.js has it twice, in JS and in GLSL, and both must match (`dev/r4-light/match.py` checks to centimetres).
- **Land:** `land` has 13 numbers. The last four are relief: spurs, washes, ledges, crags. It's gentle within 30 m of the path and full from 180 m. Ledges on steep ground turn into stripes, so keep them low there. The ninth number is water: from 4 up the sea is level, with waves and no valleys.
- **Things in the sea:** floating things ride `rise()`, rooted ones stand on `floorAt`. Weed, coral and marine snow move with `surge()`, the same three swells as the surface. Whatever grows stands on the lowest ground under its whole foot (`low` in deep.js, `foot` in reef.js), and nothing grows where that would half bury it. `dev/r4-light/roots.py` measures every arm of every plant. Drops on the camera glass are off under water, they read as bubbles. Reef rock is one sum, `rockY` in deep.js, for its shape, the coral on it and bumping into it.
- **Reefs (deep.js):** otherworldly on purpose, never a copy of an Earth reef. Eleven kinds, from `shapes()`: branching antlers, rolled croziers, spiral shells, open-mouthed tubes, kelp, tilted halos, barrels, pillars, leaf flowers, rubble and sea grass, each in a near and a light far version. `patch()` lays out one 26 m square: heaps of rock with ledges, growth crowded on them, thinning into sand, shelves down slopes, and a way through kept open. `TH` gives each stretch three colours of its own. `grow()` roots everything on the lowest point under its foot; after a change run `roots.py PORT 14,1900`. `reef()` works out only a few new squares a frame. `reeftri.py` counts triangles.
- **Tall ferns (`weedVS`, `weedFS`):** the tallest plant has its own material. `aW` holds how far each corner lies from its blade's middle line, so blades fold down to nothing near the camera, or between it and the droplet. Never bring the dotted fade back for them.
- **How much reef is drawn:** `LEVEL` in deep.js, five levels, measured in Fathom's thickest stretches with `levels.py PORT 14,300`. Settings Light, Fine and Full start on 0-based levels 1, 2 and 4, and phones one lower.

| Level | Grows out to | Fine shapes within | Most of each plant, near and far | Most of each rock | Share of plants kept | Triangles |
|---|---|---|---|---|---|---|
| 0 | 130 m | 12 m | 14 and 110 | 70 | 45% | about 0.28 million |
| 1 | 156 m | 18 m | 30 and 180 | 100 | 65% | about 0.65 million |
| 2 | 208 m | 24 m | 60 and 300 | 150 | 85% | about 1.2 million |
| 3 | 234 m | 29 m | 95 and 450 | 210 | all | about 1.6 million |
| 4 | 260 m | 34 m | 130 and 640 | 260 | all | about 2.0 million |

  `pace()` watches frame times under water. Over 11.8 ms (85 a second), or 1.3 times the screen's best, it goes down a step at a time and keeps the change only if frames got 4.5% faster. It goes back up after a smooth spell. Shadows only at Full. `pace.mjs JSDIR` plays it against made-up machines. It's off in tests (`__test`).
- **Stone arches:** one every 190 m of reef (`arcAt`), most over the way through and 34 m or more wide. `bump()` turns the droplet aside.
- **Out at sea (course.js):** `seaKind()` takes away what walks and swaps stairs, dishes and trees for ruins that can stand drowned. `fit()` in view.js puts a ruin's foot under the lowest trough. `gc.py` lists anything over water that hangs.
- **Sky behind you:** `skyMap` runs the painted sky on past its right edge and melts it into the left one, so there's no seam or mirror. `back.py PORT OUT ids` looks straight back.
- **Whirlpools:** foam comes from `eddy()` in shaders.js. Never let a turning speed that depends on the distance from the middle run with `uTime`: it winds up into rings.
- **Nothing is built in the middle of a frame:** `hold()` in view.js keeps a thing out of the picture until its shader is ready, and `early()` in shade.js builds the shadow versions ahead. In tests it's off unless `window.__hold` is set. `late.py` names anything that would still stop the picture.
- **Shaders ahead of time:** `sweep()` in view.js goes through the scene at every world start and builds what isn't built yet, six at a time, and `warmPost()` builds the full-picture passes side by side before the start screen. `hold()` stays as the last guard. `tools/stalls.py` flies a world and lists every frame that builds or uploads something.
- **Grass:** blades are stored in packs, neighbours together, so the graphics card can skip whole tufts outside the picture. Its haze is worked out at the corners.
- **Not done:** frame rate on a real graphics card or phone has not been measured since this work. Before it, Lull and Hush ran at 85 fps on an RX 6700 XT, with single stops of 237 and 532 ms.

## How to publish now (since cache 58)
1. Pull main first, never force push.
2. Run `python3 stillfall/tools/stamp.py`. It raises the cache number in sw.js and gives every game file an address with its own content in it (the import map in play/index.html), so a browser can never mix old and new files after an update. Skipping it leaves changed files at their old addresses for up to 10 minutes in players' caches.
3. Rebuild the offline zip (`dev/r4-bakunawa/zip.py REPO ESBUILD`), commit, push.
4. Before the push, from `dev/r4-light`, against a local server: `worlds.py PORT 0,1,2` opens each world and an `old` saved level, `starts.py PORT new,old,ow11,won,lost,broken,kill` starts the game with new and old saves and after lost graphics, `zipcheck.py ZIP` opens the offline copy, and `gc.py` runs tools/groundcheck.js. Fly the boss tests when boss files changed.
5. After the push, wait for the Pages deploy, then read stillfall/sw.js on the real site: it names the version.
Notes: View now takes `new View(canvas, { pp })` (pp is the power preference, used by the lighter retry). `V.warm()` is now async and builds shaders with compileAsync. If the 3D start fails, the start screen shows the real reason in small print and a Try again button; a code error first fetches every file fresh once.

## Branches
r3-wolf, r3-water, r3-space, r3-soul, r3-giant, r3-buddha, r3-fix each hold one helper's work with its test scripts in dev/r3-*/ (dodge proofs, renders). Main has all but r3-wolf merged. r3-int is the merged branch that main was pushed from.

## Testing without a GPU
Headless Chrome with swiftshader, set window.__test=true so the game does not run its own loop, then drive it with __sf.frame(dt). __sf.begin(world, {at}) starts a flight. __sf.V.setQuality(0) for speed. See dev/r3-*/ for examples.

## The Buddha and Everwake, second pass
- **Speed:** the wind at your back carries you at `PACE` (112 to 124 m/s) and `way()` in mountain.js lays strings of prayer wheels, updrafts with a dive after them, and wind tunnels. `drop()` puts a wind down each side of a palm. `raise()` is the hand that comes up out of the snow, fly through its fingers.
- **Fair:** attacks wait in `queue`. `serve()` lets one go only when `open()` finds a way out for slow and quick hands alike. Check any change with `node dev/bud3/fair.mjs 40` (Buddha) and `node dev/bud3/evfair.mjs 40` (Everwake): they fly it hundreds of times with 0.6 s of reaction. Last run: 237 of 240 and 76 of 80 flights without a hit.
- **Everwake** (boss.js) lays every attack round one bending line, `path()` and `at()`, and nothing is put within `HW` of it. Its rings glide to your height. It is `EYE` 2400 m to the lids at `FAR` 6000 m, the clouds open in front of it (`shafts`), and its gold is carved by `heaven.early()` when Vigil is next, not at page load.
- **Movement:** `move()` in mountain.js. Springs (`spr`) for his body and arms, breath held before a blow, eyes first and head after, fingers one at a time.
- **Face:** from Callum's drawing 19, in `dev/bud2/sdf.h` (`headsd`, the lines are `brow_`, `ul_`, `ll_`, `ml_`). `look.c` shows it in a second, `pack.py` bakes `buddata.js`.
- **No words:** the beads round his neck (mala.js) count the lines left, his lids drop, and the first line of the fight has wheels leading through it. mounthud.js only hides the progress line.
- The giant of the soul stage (cyclops.js) walks and looks, it has no attacks.

## The Bakunawa (world 15, Ebb)
A night sea under the last of seven moons, from the Visayan story of the serpent that eats moons and gives the last one back when people beat gongs at it. Its gate stands after Fathom's in the river of time. `play/?see=bakunawa` goes straight to it on the first press.
- **The fight (bak.js, plain numbers, no drawing):** calm, climb, dark, shards, maw, free. Seven gongs: one to try, two more end the dark, three more end the falling moon, and the seventh is the moon itself, stuck in its throat. `NEED` sets how many, `ATK` holds every warning time and size. Three hits send you back to the start of the part you were in, with your gongs. A new part gives a wing back.
- **The sea (ebb.js):** its floor parts are moved ahead of you as the fight goes on (`put`), and its level goes up and down (`level`). `sea.up` bends its top (swells, rings, the whirlpool) for the droplet, the camera and the picture alike.
- **The beast:** bakhead.js sculpts the head off to one side in a worker, bakbody.js wraps skin round lines of points on the graphics card (neck, three arches, two far coils, the tail, one length far down under you). One unit of the head is `HS` = 24 m, so it is about 2.4 km long.
- **The rest:** baksea.js (water, real reflections, moon, six rings), bakkit.js (gongs, boats, houses, moon rocks, raked light, mist), bakview.js (puts it all where the numbers say, tips the view up), bakhud.js, baksnd.js (sounds, and music that gains a player with each gong).
- **Tests:** dev/r4-bakunawa. `sim.js` flies it with a pilot that sees everything 0.35 or 0.6 s late: the whole fight in about 3 minutes with no hits. `zip.py` builds the offline zip without the rest of the site.
- **Not checked:** a real graphics card or phone (only software drawing at phone size), and nobody has listened to it, only measured it.

## The Peng (world 16, Roost)
The bird from the Zhuangzi whose back is no one knows how many miles across. Winter pinned it to the mountains with seven spikes of ice, and its back is the level. Its gate stands after Crown's in the river of time, and `play/?see=peng` goes straight to it.
- **How you win:** hold to dive through each spike. One wakes it, two more on the climb, three in the storm. Then it goes for you with its beak until the third strike sticks: ride up the beak and through the ice on its brow, and it flies.
- **What it does:** a wall of feathers with one gap, a wing that rakes the ridge (stay low), falling ice (stay out of the rings), a beak strike (leave its shadow). Every one has 2.2 to 2.9 s of warning. Three hits puts you back at the start of the part you were in, with the ice you broke.
- **Files:** `peng.js` is the fight as numbers. `roost.js` is the ground of its back, the same sums in numbers and in the shader, and `terrain.js` asks it first (`over`). `penghead.js` sculpts the head in a worker. `pengbody.js` holds the shaders, `pengview.js` puts it all in place each frame, `pengsnd.js` is its music and sound.
- **Cost:** about 55 to 65% of a Crown frame on software graphics, 420,000 to 650,000 triangles, no loop over 6 steps, no shadow read in a vertex shader. Nothing is built at start. `early()` builds it, and the Bakunawa, while you are in the world before, three shaders at a time.
- **Tests:** dev/r5-bird. `ps.sh PORT '{T:235,re:0.6}'` flies the whole fight with a pilot that sees everything 0.6 s late. No hits at 0.35 or 0.6 s.

## Names
Every name a player reads for a boss, creature, droplet shape or Threnody's attacks is in `play/js/names.js`, and nowhere else. The letters and ids on the left are what saves and levels use, so never change those. `?see=threnody` opens the Cinder boss's viewer, and the old `?see=warden` still works.

## Worms and serpents (cache 66)
- Worms are items `t:'worm'` made in course.js. The first one of a world always comes 1,900 m in, 250 m high and thick, so the whole arch fits in the view. The others stay as tall as the world says and never come before 2,600 m.
- `wake()` in sim.js works out from your speed when it should rise, so its back is up just before you get there. It waits under the ground until then (`wormHead` never goes below -0.5). The ground shakes and sand flies 1.2 s before. Worms put down in the maker have no `wait` and rise at once, as before.
- `snakes: [how many, smallest, biggest]` on a world puts down the great serpents (Tide and Horizon). They have their own dice, so nothing else in the level moves. Every part of a long animal now follows the ground under it (`bend` in sim.js, used by the picture and by touch).
- `V.prep(w)` builds the worm's shader ahead. Tests: `dev/r6-land` (up.sh starts a page and keeps it, one.sh runs a test in it, stop.sh closes it with its browser).

## Creature models (branch r7-models)
The bosses, the wild ones and everything in the sea were looked at from all sides and in motion, and whatever was lumpy, floating or made no sense was made again. The Rower is as it was.
- **New files:** `clay.js` (limbs, hands, heads and eyelids as smooth shapes, `limb()` gives back a list, so write `...limb(...)`) and `strange.js` (the thirteen land creatures, exactly as they were in cache 64, moved out of creatures.js). Both need the import map, so run stamp.py before publishing.
- **Buddha:** hands, right arm and foot carved again (`dev/bud2`, `buddata.js`).
- **Land creatures:** same bodies as cache 64. New is only that they stand on the ground as it is drawn, and the low ones tilt with it. A cleaned up set comes on its own branch.
- **The giant in the soul stage:** a neck, collarbones and shoulders that run on into the arms (cyclopsbody.js). `node look.mjs OUTDIR giant` draws him standing still.
- **Sea:** `reef.js` has rays, ribbon eels and anemones (still called mantle, coil and cup inside). `abyss.js` has schools of real fish and great jellies, and hides them while you are above the water.
- **Threnody:** `rig.shift(d)` moves the planted paws along when the world's origin moves 4096 m. Without it all legs fold up in the air for a few seconds.
- **The stall when the Buddha woke:** `V.meet(o)` hands one part at a time to the graphics card before the fight, and `V.renew(s)` lays changed land again a few rows a frame. Use `renew` and not `V.fresh()` when something changes in the middle of a flight. Not timed on a real graphics card yet.
- **Looking at a model:** `cd dev/r6-models && node look.mjs OUTDIR grazer,ram,turtle` draws it from several sides.
- **Merged in:** main at cache 65, with the conflicts in sim.js and view.js settled.

## The Kunpeng
The Peng is now one whale-bird, and the fight has a second half. All its parts are drawn from numbers, so the picture and what can hurt you always agree.
- `peng.js`: the fight. Parts: calm, wake, climb, storm, beak, then `turn` (it rolls you off and climbs away), `fall` (through cloud, over an ocean, it dives past you), `kun` (beside you over the sea) and `free`. In `kun` it runs moves (`mv_quill`, `mv_shed`, `mv_sweep`, `mv_leap`), then `mv_tire`: a wing hangs with ice on it, and you dive through the ice. Three of those win. `OUT` says which moves come before each. No words anywhere: each move has its own call, wind-up and mark on the water, and the eyes in its feathers open before it acts (`eyes`).
- `kun.js`: where its whole body is. Only the head decides; the rest follows the head's own path. `kunview.js` hangs the wings, mantle, crest, whiskers and tail feathers on it. `kunsea.js` is the ocean, the stone pillars, the birds and its reflection.
- `penghead.js` is the sculpted head, `pengbody.js` the body, the feathers and the standing feathers on its back (`pileVS`), `roost.js` the ground of its back and of the ocean.
- Tests: `node dev/r9-kun/fair.mjs all 2` tries every attack from many places, speeds and drifts (RE is how late you react, ST how hard you steer). `fairbak.mjs` does the same for the Bakunawa. `fight.mjs 0.6 6` flies the whole fight.
- Attack times are in `ATK` at the top of `peng.js` and `bak.js`. If you change one, run the tests again.

## Publishing, step by step
1. Commit, `git fetch origin main`, merge main. If only the import map in `play/index.html` conflicts, take either side: stamp.py writes it again.
2. `node --input-type=module --check < file` for every file in `play/js`.
3. `python3 stillfall/tools/stamp.py` (new cache number, addresses, and glcheck, which must be clean).
4. `python3 dev/r4-bakunawa/zip.py . <path to esbuild>` for the offline zip.
5. Commit, push the branch and `HEAD:main`. Never force.
6. Wait for the Pages deployment (`gh api repos/Vanity102-crypto/first-normal/deployments?per_page=1`, then its statuses) and check that `stillfall/sw.js` on the site has the new number.
Checks each time: `stillfall/tools/groundcheck.js` in every world, the boss fights for anything that changed, and a new, an old and a finished save.
## The Far Shore (levels people made)
- **What it is:** Player levels on the start screen, the second gate on the river, and a plain web page at `stillfall/levels/`. Find a level, press it and fly, like it, go on to the next. Post is in the maker.
- **Files, all in play/js:** `far.js` is the page and what happens around a flight, `farcss.js` how it looks, `farpic.js` picks a level's picture, `farshots.js` lists them (made by `pics.py`, never edit it by hand), `farnet.js` the server's address and the player's key, `farlevel.js` what the game and the server both need to know about a level, `farset.js` the twelve levels made by Stillfall (made by `dev/r8-shared/starters.mjs`, never edit it by hand). The name of the place is `PLACE` in `names.js`.
- **In main.js** it only hears about flights: `far.began` when one of a made level starts or starts over, `far.ended` at its end, `far.own` when the maker tests its own from the start. A level is put in place once the picture is dark (`pre` in `begin`), because the one before it may still be on the screen. Doing it earlier crashes the picture.
- **What counts:** only flights from the start and not in chill mode. A level has to be flown to the end by its maker before it can go up.
- **Server:** `stillfall-backend/`, its README says how to look after the levels. After a change to `levels.js`, `sections.js`, `spacekit.js` or `farlevel.js`, run `node rules.mjs --check` there. If it is out of date, `npm run rules` and deploy the function again. After a change to the land, `node dev/r8-shared/starters.mjs check`.
- **With the server off** the page shows the twelve levels that come with the game, and everything else is as before.
- **Tests:** `dev/r8-shared/test`. `real.mjs` runs the whole game in Node with software graphics, no browser, in about 15 seconds.
- **Pictures are real shots from the game, never drawings.** Each of the twelve has its own in `play/pics` (800 and 1600 wide). A level somebody posts gets the closest shot from `play/pics/set`: same world, same kind of ground, same light, same biggest thing. It isn't a photo of that very level, and no browser ever sends a picture in.
- **To take new ones:** `dev/r8-shared/test/shoot.mjs` runs the game in Node and takes shots from a list of camera places (its first lines say how). `dev/r8-shared/house-shots.json` has the twelve, `scenes.mjs` writes the list for the set. Look at them, delete the weak ones, then `pics.py` packs them and writes `farshots.js`.
- **No words in flight:** a player's level hides every line of text while it is flown (`nowords`).
- **Reports:** three different people reporting a level take it down until you look (more for one with over 150 players). Pick a maker name in the game, then run `select stillfall.make_mod('Name');` once in Supabase's SQL editor, and that player gets Hide and Feature buttons.
- **Never tried on the live server:** posting, liking and taking down a level from a real browser with 3D. The same steps pass against a copy of the server.
- **Next, best first:** race the ghost of the best flight. A first visit that puts you in a level at once. Start your own level from one you liked. News for makers on how many flew theirs. A new theme every week. A photo of each posted level itself, taken by a scheduled job that runs `shoot.mjs`.

## Where the round nine tests are
The test pilots named below (dev/r9-wild, r9-flow, r9-kun, r9-soul, r3-wolf, r9-beings, r9-space, bud3) stay on their own branches and off the site. Fetch one with `git checkout origin/r9-kunpeng -- dev/r9-kun`, run it, and leave it out of the publish. The branches: r9-wild, r9-flow, r9-threnody (dev/r3-wolf), r9-kunpeng, r9-soul, r9-beings, r9-space, r9-buddha (dev/bud3).

## What is solid (81)
You can only run into what you can see. `solids.js` cuts each landmark's own shape into a grid of cells once and keeps the droplet out of the cells there is stone in, so an arch lets you through and its legs do not. `stance()` there is how a landmark stands, and view.js draws with the same function: change it in that one place. Towers and trees still cost a hit, everything else turns you aside (`bump()` in sim.js). The camera is kept out of the same things (`camera()` in main.js). The autopilot's times stay the same in nine worlds of eleven, so the main line is clear of them.

## The way into Fathom and Ebb (83)
- **What was wrong:** Fathom and Ebb have land and water in parts (`sec`) that lie in one fixed place, `world number * LEN`. Flown into through a gate, the game kept the ground of the world before, so Fathom had no sea, only dunes, until you were below where its top should be. Started from the menu they were right, and that was the only way 82 was tested.
- **Now:** `portal()` hands a next world with a `sec.own` to `fixed()` in main.js, which starts that world in its own place inside a short flash and puts back speed, water, score, time and the run. `arrive()` is what every gate does last: the name, the time, the save. Endless and the title flight never go to these two.
- **Always test the gates, not only the menu.** Fly every crossing along `WAY` from the world before, boss worlds with the boss beaten, and look at a picture on the far side.

## Klin (world 17, Mooring), made again for 82
A warlord as big as a galaxy whose face is a swarm of his own drones, from Callum's drawing (`stillfall-art/00-klin.jpg`: tall helm, falling eyes, dark face panel, stars). Callum's word on 81: too easy, too small, no health bar, ships instead of a swarm. No words in the fight.
- **The fight, about 330 s:** `calm`, `rise` (the galaxy opens and the swarm closes into his face), three times `war` (dodge, then) `cut` (cut through the planet he throws) `world` (down its shaft, through the machine cities, to its core) `burst` (it goes up behind you), then `dive`, `eye`, `free`. Three hits start the same part again (`back()`, `resume()`).
- **Attacks:** `salvo` (artillery, marked on the ground first), `sword` (strikes one after another, each marked by its line), `boulder` (captured planets on harnesses), `row` and `iris` inside. Numbers in `ATK`.
- **Health:** `klinhud.js`, five segments, one for each wound, no words.
- **Files, all in play/js:** `klin.js` is the fight as plain numbers. `mooring.js` is the ground (0: the river, 1 and 2: the shaft), once in JS and once in GLSL, and they must stay the same. `klinfig.js` is his head traced from the drawing. `klinhost.js` moves the swarm on the card in one draw. `klingeo.js` shapes (made in `klinworker.js`), `klinbody.js` shaders, `klinview.js` places everything, `klinsnd.js` music and sounds.
- **To see him:** `play/?see=klin`, or in the console `__sf.V.klin.b.resume({ st: 'war', rung: 2 })` after a reset.
- **Tests flown for 82:** whole fights by a pilot 0.2, 0.35 and 0.5 s late (won every time, 2 to 5 hits), and a way out of every run of sword strikes from 30 starts in each stage. The old `dev/r9-space` tests are for the old fight and no longer fit.
- **Not checked:** a real phone, and the sound by ear.

## Bosses that do one thing each (82)
- **Bakunawa:** `whirl()` and `swirl()` in bak.js. It breathes in and the sea falls in on itself on your line (`ATK.eddy`, drawn with the same `SEA.wh` as the big one at the end). It pulls, its eye hurts, and skirting it close slings you on. Most of the falling moon pieces are gone.
- **Kunpeng:** `blow()` and `wind()` in peng.js. One wing beat, then a wind across its whole back that carries you while its feathers stand up against it (`ATK.gale`). The falling ice is gone.
- **Heads:** `headFor()` in bakbody.js and pengbody.js sculpts each head once, and `warmRest()` in view.js asks for both when the start is done. If a head is still not ready the fight waits (`b.wait`) and the neck stays hidden, so nobody sees a neck without a head.
- **Threnody:** each head's chain has to be broken three times (`LINKS` in wolf.js, two in chill mode). The first two only crack it (`crack()`, event `wd_crack`), the bar (`wardhud.js`) goes down a piece each time, and a head going to sleep takes one of your hits away. The fight went from about 65 s to about 170 s. Medal times leave the fight out, as before.
- **The Buddha:** his plan runs 1.2, 1.3 and 1.4 times as fast with each eye. Everwake does two things at once more often. Both still go through the same checks for a way out.

## The rare ones
Enormous things that are only sometimes there. They are not bosses, most can't be beaten, and none has a word on screen: sound, light and motion explain them.
- **When:** `rare.js` decides. Something never met comes about 7 times in 10, and is certain if the last world that could have had one had none, so a first full playthrough meets at least two. After that about 1 run in 5. Never in today's fall, on autopilot or in a made level. `lay()` clears worms, beams and titans out of its stretch when the course is laid out, so nothing pops away in front of you. It starts once the flight has been quiet for a few seconds, and at the latest at `must`.
- **Files:** each has its numbers in one file and its looks in another. `rareview.js` picks what is drawn and builds shaders ahead, `rarekit.js` has dust, lights and ribbons for all of them, `raresnd.js` the sounds and music. Events start with `xr_`.
- **`?rare=fetch`** makes it come every time its world is flown.
- **The Fetch (Horizon):** `fetch.js`, `fetchview.js`. Your double, 850 m across, in whatever droplet shape you wear. It repeats your flight 1.5 s late: turns, rolls, boosts, and a clean landing becomes an earthquake. A cloven stone stands ahead. If you line up with the gap it does too, and breaks. If you go round, it goes on into the light. It never hurts you.
- **Tests:** dev/r9-wild, on branch r9-wild only. `shots.sh SHEET COLUMNS script.js ...` renders moments of the real game in Node (needs `npm i gl@10.0.0-rc.3 jsdom pngjs` in the folder you copy it to). `f8.js` flies in from Squall and times it: 0.01 ms a step, 1.5 ms for the break.



## The order of the worlds
- `WAY` at the end of worlds.js is the way through: Lull, Amber, Tide, Fathom, Squall, Ebb, Bloom, Cinder, Still (the soul stage, shut until Threnody is beaten), Shelf, Crown, Roost, Hush, Horizon, Mooring (Klin), Vigil. (Since 82, Callum's wish: Lull first, and a journey from meadow to sea to fire to the heights to space. A save's old place is moved over in main.js.) Move a world there and everything follows: the river of time, what comes next, what is open. World numbers never change, because saves use them.
- `CORE` is the first eleven worlds, the ones with places, ciphers and medals. `FREE` is what endless and today's fall pick from. `ORDER12` is the order before cache 72: `up12()` in main.js uses it once to carry an older save over (`save.ow` 13), so nobody loses a world. `save.ow` 14 is the same for Mooring, which came in just before Vigil.

## Lines made for speed
Ground shapes, wind and currents in the ten worlds between the bosses, put where test pilots found it flat, quiet, or impossible to get speed back. No words anywhere: you see them, hear them and feel them.
- **lines.js** is all of it as plain numbers. `PLAN` says what each world has and where, in metres from its start. `L` are shapes of the ground: rollers to pump (Lull, Shelf, Horizon), half-pipes and slots with banked walls (`B`), and high spines off to one side (`D` over 0, `side`). `S` are streams: wind along the ground, currents at sea. A stream only ever adds speed, and lets you steer out.
- **Two ways through:** the wide streams on the way you fly anyway run at 120 to 130 m/s. The narrow ones on the spines, in the slots and in the quick water off to the side run at 150 to 158, with rings on them so you can see there is one.
- **The ground is still one height:** `lineAt()` in lines.js and `lineH()` in its GLSL are the same sum, and both sit inside `height()` and `smoothH()`. Checked against the baked map to within 13 cm in eight worlds, which is as fine as that map stores heights. At most 8 shapes in view (`NLN`).
- **A stream inside a shape** follows that shape's line by itself, winding and all. At sea a stream says its own `M`.
- **linesfx.js** draws them: sand, seeds, spores, ash, snow and dust in thin sheets on the ground, foam and smooth dark water at sea. `LOOK` has how thick, how white, how much it glows and how fine, for each world. The shader is built in `prep()`.
- **Sound:** `stream` in audio.js as it picks you up, and the wind in your ears rises while it has you (`run` in `wind()`).
- **Nothing hard stands in them** (`linesClear`). Keep new things out of a line, or build them round it. In Lull, 4100 to 4900 is kept free for the sleeper.
- **Measuring:** `dev/r9-flow/flow.mjs 0,6` flies worlds with a quick and a slow pilot and sets the slow one down every 130 m. `all.sh 1` does them all in half a minute. `QUIET.md` has the stretches from before and after.
- After changing `PLAN`: run flow.mjs, groundcheck.js, and take the medal times again (`REF` in medals.js is only for browsers where the worker can't run).
- **Not checked:** speed on a real graphics card, a phone, and the sound by ear.

## The soul stage, rebuilt
A long way down under the lake and back up, 12100 m, about 90 seconds. In order: lake 0, falls 330, stair 800, ravine 2700, the floor that drops 3560, the bearers 5000, the high river 6460, the hall that folds 7720, the giant's lake 9320, the climb 10350, the gate at the end.
- soulland.js: the ground as a table (floor height, width, walls, bends), the same numbers for the flight and the picture. terrain.js asks it first while you are down there (`SOUL.on`).
- soulrun.js: everything that moves and what it does to you, no drawing: slabs off the walls, dropping floor, bridges, teeth, frames, doors, bells, the river's pull, the spiral hands. Hits only cost speed.
- soulreach.js and soulhands.js: Callum's spiral hands, shape and look. soulkit.js: the stone pieces and the bearers. soulview.js: the light of each stretch, shaders, where things stand.
- soulmus.js: the music, one part for each stretch. The danger sounds are in soulriver.js `sfx` (names that start with so_). No words anywhere.
- Test without a browser: `node dev/r9-soul/fair.mjs fly 9` flies the whole stage with a pilot that reacts 0.6 s late, `way` tries every danger from every place at 56 to 140 m/s. Last run: 3816 tries, 15 touched, none at the slowest speed.
- New files need the import map: run stamp.py when you publish.
- Not checked: frame rate on a real card, the sound by ear, a phone.

## No words in flight
- main.js flying() is true in play and photo; card(), say() and lore() show nothing then. Menus, pause, the river, the maker and the Far Shore keep their words.
- The lessons of the first minute (teach) become signs: #tip.cue with two chevrons that sink (fall down the slope), rise (let go and float) or pulse left and right (steer), and the orb glows (#orb.call) when it is the orb's turn. CSS is in index.html next to the reduced motion rule.
- Hidden in flight by CSS: the score, the names on the boss bars (#wdHp, #bkHp, #mhud), the time on a medal. The boss bars themselves stay until each boss shows its own wounds on its body (the boss threads).
- The site's achievement notes (FNA in index.html) wait while window.FNHOLD() is true, so none pops up in flight.
- Damage already shows on the droplet (a wing comes off, V.lose); the words that went with it are gone.

## The beings from Callum's drawings 
The drawings are in `/mnt/project-files/stillfall-art/` (numbered, upright copies). Each being keeps the drawing's own outline: its body file turns page positions straight into model units, so a line can be checked against the page.
- **Files:** `being.js` is where each one stands and what it is to the droplet (numbers only, asked by `course.js` and `sim.js`). `beings.js` moves them, lights them and makes their sounds. `beingkit.js` has the tools for bodies and the one shader they all wear. `egel.js`, `sleeper.js` and `dozer.js` are the bodies, built in a worker (`beingworker.js`, list in `beingmade.js`) while you are still in the world before. `beingride.js` is the Sleeper's back as numbers, the same for the picture and for the ride.
- **The look:** Egel and the Dozer share `OLDEYE` in `beings.js`: nearly black, wet, a worn iris in the lid's shadow. Keep eyes dark, a pale ball with a small pupil looks like a cartoon. Egel's hood shadow is in his `own` shader lines, his mist is `fogs()` and `drift()`.
- **Medals:** the autopilot flies past all three; its best is now 62.2 s in Amber (63.4 before) and 40.6 s in Lull (35.9 before). `medalw.js` works the times out again when `being.js` changes.
- **Adding one:** a body file that returns `Body.done()`, a line in `beingmade.js`, a place in `ORDERS` and `beings()` in `being.js`, and a class with `pose()` in `beings.js`.
- **Done:**
  - 20 **Egel** in Hush, 54% of the way, off to one side, about 330 m above the snow. His hand comes up to his lips as you get near, his eyes follow you, and near him the sound drops away (`hush()`, the master volume) and the snow hangs still (`alive.still`). One long shh and a slow heart are all that is left.
  - 21 **the Sleeper** in Lull, crown 79% of the way (4,108 m), in the stretch r9-flow keeps free. Since 81 it is no bird: a hill of bedded rock with his outline, chin on the ground, grass over its hoods, and light in the line of its shut eye that comes up as you get near. Never give it feathers on the face, lashes or a bare lid again. Fly past its chin, or take the three columns of its breath over its head and ride the hood down for about 750 m. `onDeck()` in `being.js` is what holds you up, only when you come from above.
  - 04 **the Dozer**, the sleepy stone gate, in Amber, on open ground a little past the start (`beings()` looks for a flat spot you can see from afar). He sleeps with one long lid down over both eyes, half lifts it as you come, and the way through between his legs gives you a push. His legs are solid.
- **Where the others go:** 01 the crab, in Tide: its arms stand up out of the sea as an arch, it bows so you can skim its brow, then heaves you up. 02 the sleeping moons with one open eye, drifting in Shelf's night. 15 the paddled swimmer in Fathom, its paddles rowing one after the other along his arrows, trumpets sounding. 16 the leaf one in Bloom, old and eerie. 08 the long necked walker, 06, 07 and 09 as herds or giants on land. 05 the many eyed one for Horizon. 17 Vernon and 03 the hands belong to the soul stage, 10 and 12 to the Kunpeng, 19 to the Buddha, 00 is Klin, 11, 13 and 14 are with the encounters. 18 and 22 stay out.
- **Tests:** `dev/r9-beings`, run in the Node rig of `dev/r3-wolf/rig` (host.mjs, game.mjs; use this folder's `see.pre.js`): `e1` and `e2` look at Egel, `s1` and `s2` at the Sleeper, and `s2` also flies the breath and the ride and prints the way. `d1` looks at the Dozer and `d2` flies through him.
- **Not checked:** a real graphics card, a phone, the sounds by ear.

## Speed: nothing may stop the picture (r10-smooth)
A slow average was never the trouble, single long frames were. The rule now: no shader is linked inside a draw in flight, no more than about 6 MB of shapes goes to the card in one frame, and no long sum runs in one go.
- **`V.hold()`** (view.js) runs just before every draw. It hides whatever has no finished shader yet, and lets at most 4 new things or 6 MB into the picture a frame (all at once only while the screen is dark). A mirror that draws the scene before the picture itself must do `const held = V.hold(5); r.render(...); for (const o of held) o.visible = true;`, with its own layer number, as `baksea.js` and `kunsea.js` do. Without it, seven shaders were built in the middle of the Bakunawa's rise.
- **`V.feedCard()`** runs last in the frame and hands one new thing a frame to the card where nobody sees it (`meet()`: 4 by 4 pixels). A shape over 2 MB goes over in parts, one kind of number a frame (`cardPart()`), and stays out of the picture until it is all there. Not on phones, except for big things that should be showing.
- **The next world's course** is laid 1.5 ms at a time (`builder()` in course.js, `laying` in main.js). `lay()`, `settling()`, `foes()` are generators: every `yield` is a place it may stop. Add one in any new loop that asks for many heights. `build()` still does it in one go. `dev/r10-smooth/laid.mjs [older play/js]` proves every world's course comes out the same, thing for thing.
- **Threnody's hard parts** are built in steps like his hide and coat (`hardSteps()` in wolfbody.js).
- **The sand** asks the land through a net a metre wide (`net()` in sand.js) where it asked three times for each grain.
- **Changing quality or shadows in flight** repaints the land a few rows a frame and the sky over 48 frames beside the old one (`setQuality`, `shade.set`), so nothing blinks. All at once only at the start or in the dark.
- **`?bench`** on the game's address is the hidden speed test (`bench.js`): one click, about 4 minutes, every world and boss, a table and a Copy button. It never touches the save.
- **Names:** the View class is one big shared bag, and other files hang things on it too (`V.part`, `V.cast`). Look for a name everywhere before you use it. A second `feed()` silently took every creature out of cache 75. glcheck.py now finds a method written twice, not one that is also set from outside.
- **Tools, `dev/r10-smooth`** (Node with a software card: `npm i gl jsdom pngjs`, then `sh run.sh NAME script.mjs ...`): `stall.mjs` lists links inside draws and big uploads, `spike.mjs` says what a slow frame of script was made of (run it alone), `ground.mjs` proves each world's creatures and landmarks arrive and runs groundcheck, `shots.mjs` and `sheet.py` take pictures, `soft.mjs` changes quality in flight, `bench.mjs` runs the speed test, `count.mjs`, `prof.mjs`, `share.mjs` count and time. The rig runs the real workers now. Before that it took the way round them, which is why it never saw the creatures go.
- **Not checked:** real milliseconds on a real card or a phone. The rig shows what is done in a frame, not how long a card takes over it. The first `?bench` table from a real PC says what to do next.
- **How `?bench` works:** open `.../stillfall/play/?bench`, press Start and leave the window in front. It flies the autopilot through every world and the big moments of each boss for a few seconds each. Each row of the table is a place: frames a second, the slowest ones, the longest frame, the time the card and the script took, and what caused the long frames (a shader, shapes or pictures going over, script, memory being freed, or the card itself). Copy takes the table and the longer details with it. The scenes are the list `scenes` in `bench.js`. Card times need the browser's timer extension, without it that column stays empty.
- **Glitches seen and not fixed:**
  - Crown, about 385 m in: once, pale blurred rectangles close to the camera. Six more pictures of the same place did not show them.
  - Lull, about 720 m, tall phone shape: the white spray beside the droplet had a hard, stepped edge and a purple foot, like a paper cut-out.
  - Hush: a walker's leg can pass right between the camera and the droplet. It thins out by dither, which shows as fine stripes near its foot.
  - Vigil, phone shape: very pale around the Eye, the rings are hard to make out against the cloud.
  - The step from high to medium quality in flight was never seen in a picture at the moment the sky swaps. Going up, and shadows on and off, were.

## The level maker, rebuilt (branch r10-maker)
- **Order to go live: the server first, then the game.** Done for this version on Dec 28 2026: the function `stillfall` runs version 2, which takes its code from `stillfall-backend/functions/stillfall` at commit 0a35d17, and its address answers with rules abdf029456ac. The version before it is commit 9d64def (a backup of code and tables is kept outside the repo). Next time: `node rules.mjs`, deploy with the JWT check off, see that the address answers with the new mark, then put the game live. An old server loses light and sky it does not know and turns new parts away.
- **Pages:** Build, Light, Land, Level. `maker.js` is the page and the 3D handles, `makercss.js` its styles, `makerlight.js` the Light and Land pages, `makergen.js` Surprise me and rings laid along a real autopilot flight, `air.js` every light and sky setting with its range, `moments.js` things that happen along the way.
- **A new light or sky setting** is one line in SPEC in `air.js`: name, range, how to read and set it on a world. The page, the saving and the server's check all come from that line. Then `node stillfall-backend/rules.mjs` and deploy.
- **A new part** is a letter in KIT (`levels.js`), its words in `names.js`, what it does in `made()` in `course.js`, whether it hurts in `farlevel.js`, and its picture from `dev/r10-maker/kit.mjs` and `kit.py`. Letters added now: S Egel, R the Sleeper, P the Drowsy Gate, o the great Hollowkeel, m Sandmaw, f Glass Fins, e Cinderlings, i Thin ice, q light turns, h thunderclap, a new music. S, R, P and q can stand once in a level.
- **Saved levels:** `air` and `eve` per part of a level and the pace and wake numbers of a thing are only written when they were changed, so every old level and link gives the same print and the same look.
- **Not offered as parts:** Threnody, the Kunpeng, Bakunawa, Klin and the fight with the Buddha. Their fights live in the sky, sea and land of their own world. Everwake can cover a whole level, and the seated giant can be placed.
- **The level's picture:** the camera button in the maker, or the photo view when flying your own level. It is kept in the browser (`stillfall-pics`) and goes up when the level is posted. See `stillfall-backend/README.md`.
- **Tests:** in `dev/r10-maker`, with gl, jsdom and pngjs: `xvfb-run -a node maker.mjs` (86 checks). `look.mjs` writes still copies of every page as plain web pages, to see the layout with no game. Then `dev/r8-shared/test` page.mjs (70) and real.mjs (38), and `stillfall-backend` test.mjs (88) and pics.mjs (30) on a local Postgres.
- **Not seen yet:** the maker on a real graphics card, on a phone, and by ear.
