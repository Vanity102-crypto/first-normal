# Stillfall handoff, Dec 27 2026

Repo: Vanity102-crypto/first-normal. Branch `main` is the live site (GitHub Pages). Branch `workshop` builds the rest of the site. The game is stillfall/play/index.html and stillfall/play/js/*.js, with no build step. Raise `const C` in stillfall/sw.js with every publish so players get the new files. Rebuild stillfall/download/stillfall-offline.zip from workshop's con/zips.py.

## Live now (main)
- Round one: river of time start screen, level maker, soul stage, new creatures, droplet shapes and medals, Cinder Warden boss.
- Rower (sky whale) back, far fewer and smaller water dots (cache 42).
- Part one of round two (cache 43): Fathom (way deep water, world 14), sharper visuals (VISUALS.md is the research), better levels, maker and level checker, new sound mix (soundmix.js), enemies in Shelf, Crown, Tide, Cinder and Hush.
- Part two of round two (this publish, cache 44 if the publish below landed):
  - Water: one kind with two switches, See through and Can go under. Hold to dive, let go to rise. Old saved levels map onto the switches. Tidal waves in Tide and Squall, whirlpools, wave pools, reef life (tide.js, tidefx.js, reef.js, watersnd.js).
  - Space: planets you skim with rims, rings, moons and pull, rock belts, gas clouds, comets, a black hole and a star (space.js, spacelay.js, spacekit.js, spacesnd.js). Also maker parts.
  - Soul stage remade as a river of souls with a ferryman (soulriver.js), and it is its own level in the river once seen.
  - Walking cyclops in the soul stage (cyclops.js, cyclopsbody.js, viewer play/?see=cyclops).
  - The seated stone giant in Hush that strikes with its palms (buddha.js, budsculpt.js, budfx.js, budsnd.js), and ravines in Lull (ravine.js, ravfx.js, cut.js). Maker parts "Seated giant" (letter W) and "Ravine" (letter Y).
  - Shelf at night under a blood moon (bloodmoon.js), damage heals at every new world (heal.js), wing sparks only from wings you have, ten new droplet shapes with harder unlocks (forms2.js, feats.js).

## Not live, half done
- **Three-headed wolf boss**, branch `r3-wolf` (use commit 5af39b0 or later, older ones have a syntax error). Built: smooth skinned body (wolfbody.js), fight in wolf.js with three burning chain rings to fly through (each drops a third of the health bar), five attacks with tells, win by reaching the gate, soul portal after (soulgate.js), health bar (wardhud.js), sounds (wolfsnd.js). Dodge test: 20 of 20 human-like runs won. Why it is off: in Cinder it does not read as a wolf (it looks like a glowing mass). Next steps: stand it up on its legs in idle and wake poses, thin the red fog on it, more contrast in the hide against the red sky, then render front, side and three quarter in play next to the reference images.
- Whirlpools, wave pools and reef life are in, but had no fresh visual check in the last pass.
- Space rock belts at the highest maker density cannot always be dodged; consider a lower cap.
- The cyclops body is about 150k triangles, drawn twice with its reflection. Lower its mesh resolution in cyclopsbody.js if phones struggle.
- Nothing was tested on a real graphics card or phone, and no sound was heard by ear (only rendered and measured).
- The Stillfall page pictures on the site still show the old game.

## Branches
r3-wolf, r3-water, r3-space, r3-soul, r3-giant, r3-buddha, r3-fix each hold one helper's work with its test scripts in dev/r3-*/ (dodge proofs, renders). Main has all but r3-wolf merged.

## Testing without a GPU
Headless Chrome with swiftshader, set window.__test=true so the game does not run its own loop, then drive it with __sf.frame(dt). __sf.begin(world, {at}) starts a flight. __sf.V.setQuality(0) for speed. See dev/r3-*/ for examples.
