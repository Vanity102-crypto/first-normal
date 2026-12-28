# Stillfall: start here

For a new Claude chat or a Claude Code session that takes over the work. Written Dec 27, 2026, evening. Read this whole page, then `stillfall/HANDOFF.md`, which explains every system, how to test and how to publish.

## How to start

**In Claude Code** (best for building): open the repo `vanity102-crypto/first-normal` and paste:

> Read stillfall/CLAUDE.md, stillfall/START-HERE.md and stillfall/HANDOFF.md. Then run `git fetch` and compare the branches listed in START-HERE with main. Tell me in a few lines what is live, what is finished but not live, and what is half done. Then carry on with the first open item under "What comes next".

**In a normal Claude chat** (good for ideas, single files and reviews): attach `stillfall-handoff.zip` and paste:

> This is my browser game Stillfall. Read START-HERE.md and HANDOFF.md in the zip first. Don't change anything yet. Tell me what's live and what's half done, then ask me what I want next.

A chat can't push to the site. Ask it for whole files or a patch, and put them in with Claude Code.

## What Stillfall is

A browser flying game in another world: you dive, glide and land to keep your speed. Made with three.js, no build step. The live game is the branch `main`, at `stillfall/play/`. Every push to `main` changes the public site.

## Callum's rules (they hold for everything)

- Another world to escape to. Stylized, mystical and strange, never realistic animals, never cartoony, never something that looks machine made or "made in roblox".
- No text anywhere while you fly. Light, sound, motion and the creatures themselves tell you everything. Words stay in the menus, the pause screen, the level maker and the Far Shore.
- Anything that breaks world logic, mysticism or immersion stays out. Everything added serves a purpose of its own.
- Bosses are enormous, stay in view, and move with weight. Every big attack shows where it lands and can be dodged at the slowest normal speed.
- Nothing flat or slow for long. There is always a way to gain speed.
- Everything stands on the ground and makes sense where it is. No bubbles, no lumps, no holes in the sea.
- Keep the old creatures, and keep the sky whale (the Rower) exactly as it is.
- Threnody, the Cinder boss: three heads, black, red and orange, a chest that opens and floods lava. The soul stage opens only after him.
- Old saves keep everything they had.
- Real pictures from the game on the Far Shore, never drawn ones.
- Callum's drawings are the source for creatures. They're in `art/` in the zip. 18 (space suit) and 22 (curly, with a flower) stay out.

## Never do this

- Never read a shadow map in a vertex shader. It crashed the game on Callum's PC (RX 6700 XT).
- Never push to `main` without the steps under "How to publish now" in HANDOFF.md. `stamp.py` is the one people forget, and without it players get a mix of old and new files.
- Never force push, and never edit the baked sculpture files by hand.

## The world order

Amber, Lull (cyclops), Tide, Fathom, Bloom, Cinder (Threnody), Still (the soul stage), Crown, Roost (Kunpeng), Shelf, Hush (Buddha), Squall, Ebb (Bakunawa), Horizon, Klin's space world, Vigil (Everwake, the finale).

## Where the work is

Version 72 is live: the Far Shore, freeze fixes, tall ferns, and now these four, together: `r9-wild` (the Fetch, your giant double in Horizon), `r9-flow` (slopes, wind and currents in ten worlds), `r9-threnody` (parts the clouds, in view, fair), `r9-order` (the world order).

Being finished: `r9-wordless` (no text in flight), `r9-buddha` (speed, fairness, a new face from drawing 19, a bigger Everwake), the Kunpeng rework, `r9-soul`, `r9-space` (Klin as a vast head made of ships, the Argo is his ship), `r9-beings` (Egel in Hush, the sleeping giant in Lull), real pictures for the Far Shore.

Branches at the time of writing, newest first:

```
r9-kun  81c46ea  Merge main (cache 71) into the Kunpeng
r9-threnody  5b70d91  Merge remote-tracking branch 'origin/main' into r9-threnody
r9-carry  0ea33e9  Stillfall: the sun carriers, unfinished and not wired in (body and walk only)
r9-flow  f42b8fc  Stillfall: wind shaders built ahead, handoff notes, what is still quiet
r9-wild  adb3ba6  Stillfall: the Fetch, your own huge double in Horizon, and rare.js, which decides when the rare ones come
r9-order  29df08a  Merge main (cache 71, the Far Shore) into the world order
main  4ca730a  Stillfall: the Far Shore, a place to find, fly and post levels people made (cache 71)
r8-shared  658d15d  The Far Shore: fixes from looking at every screen, better level pictures, and the test copies taken out
r4-light  e4e64ab  Stillfall: tall ferns from another world in place of the kelp, a reef that thins on slower machines, rounder arches and calmer sand
r8-look  5dba0d9  Stillfall: still copies of the Far Shore's screens, unlinked, to look at before it goes live
r6-stall  da9d408  Merge main (version 68) into the stall work. The boss files stay as main has them (their own threads now prepare them); kept: world
r6-land  6a8fe9c  Stillfall: an otherworldly reef with stone arches, ruins at sea rooted under the waves, and the Buddha comes out of the sky in one p
r8-shared-workshop  03f2693  Stillfall's Far Shore: privacy, sitemap and the link on its page
workshop  03f2693  Stillfall's Far Shore: privacy, sitemap and the link on its page
r7-creatures  1146bad  Merge the reef work (r4-light 6c40bf6) into the creature branch; the fish of open water are moonwicks now too
r8-buddha-rise  b23d690  Stillfall: the Buddha comes out of the sky in one piece. The colour of the air on him was taken from the left on one half and
r4-sky  3d52a8c  Stillfall: no edge in the sky behind you. The painted sky now runs on round the back and melts together
r6-ground  0593af9  Merge main (cache 66) into the ground fixes
```

## What comes next

1. Whatever above isn't live yet.
2. The demo check: play from the start as a stranger would, and fix what is broken or embarrassing. Try an old save.
3. A speed test on Callum's PC. The goal is about 90 frames a second. Nobody has tried a phone or listened to the sound by ear.
4. The giants between bosses: sun carriers in Amber (branch `r9-carry`, drawing 14), Knifewing in Bloom, Shen in Tide (13), Raiju in Squall (11). Not all are fights.
5. The other drawings as creatures: the sleepy gate (04), the moons with one eye (02), the crab with arched arms (01), the paddled swimmer (15), the leaf creature (16, eerie and not cute), Vernon (17, soul stage).
6. Player-made levels: the next pillar. The Far Shore is at `stillfall/levels/`, its server in `stillfall-backend/`, in a schema of its own on Callum's Supabase project.
