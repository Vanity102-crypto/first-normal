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

As of 2026-12-28 afternoon. Version 81 is the current one.

**Version 81, from Callum's list:** what you can see you can no longer fly through (HANDOFF.md, "What is solid"), and the camera stays out of it too. Mooring is rebuilt: Klin's ships are drones, tusks as high as mountains stand over the valley, and his rain of spears, which was too close to Bakunawa's and the Peng's, is now a way between walls of light. The Sleeper in Lull is a hill of rock with a face in it and no longer a bird.

New since 74: fewer freezes and smoother loading, a hidden speed test (add ?bench to the game's address), the soul stage opens right after Threnody, and the new level maker: ready-made starts, a surprise level, a picture of every part, 12 skies, about 45 light and sky settings that can change along the level, 11 more creatures and landmarks to place, and your own shot from inside the level as its picture. The live server (function "stillfall", Supabase project "fractal") was updated for it on 2026-12-28. Its code is in stillfall-backend. A backup of the old server code and tables is kept apart from this copy, in Callum's Claude project files under stillfall-handoff/backups. Never put that backup in the repo: it can hold players' data.

**Version 80:** all the shapes of the fight with Klin are made in a worker (klinworker.js), so Horizon's worst frame on Callum's PC went from about 150 ms to between 12 and 25 ms. The organ in that fight can't get a tempo below zero. The speed test is the one from r11-smooth.

**Measured on Callum's PC** (RX 6700 XT, Chrome, 1920 x 945, best picture, nothing else running): about 155 frames a second on average, 124 in the slowest place. For part of the same day it gave 90 to 107 for every version and nobody knows why, so compare versions in turns, never one after the other. Compared that way, branch `r11-smooth` was NOT faster than 79. The waits for the card only move to other moments, and in the slow spells its stops in Tide were longer. It stays off.

**Stops that are left:** 130 to 180 ms in Amber about 3 s in and 75 to 95 ms on the way into Lull (the first draw with a new shader waits for the graphics driver; letting the shader rest for a second did not help), and 82 ms as the Bakunawa rises. Inside Klin's moon something can fill the whole view for a moment.

Known small glitches: hard-edged spray in Lull and faint rings in Vigil, both on phones, and a creature's leg that can pass in front of the camera in Hush.

Not checked by anyone yet: posting a level with its own picture on the live site, speed on a real graphics card since version 62 (the speed test is there for this), a phone, the sound by ear.

Not in the maker: the big boss fights (Threnody, the Kunpeng, Bakunawa, Klin, the Buddha), because each is tied to its own world.

Next: branch `r9-carry` (sun carriers in Amber, started, switched off), then the Knifewing, Shen, Raiju and the other drawings.

Branches at the time of writing, newest first:

```
r10-maker  83356f7  Merge main (78), keep the maker's part pictures, note the server that runs now
backup-78  d1027da  Stillfall 78: offline copy
main  d1027da  Stillfall 78: offline copy
r10-smooth  60b9df4  Merge remote-tracking branch 'origin/main' into r10-smooth
r10-look  626692c  Stillfall maker: newest still copies of its pages, unlinked, to look at before it goes live
r10-demo  f5b2f5e  Stillfall: the soul stage opens the moment Threnody is put to sleep, so Cinder leads straight into it the first time (it was waitin
r8-shared  b372887  Merge remote-tracking branch 'origin/main' into r8-shared
r9-buddha2  e6f990e  Stillfall: the Buddha's lips are straight, wide and full, as in Callum's drawing
r9-wordless  af286e7  Stillfall: the lesson signs sit above the droplet, clear of it
r9-buddha  aa28a37  Stillfall: the Buddha's lips read calm from below, and the gap in the stone under one eye is closed. Whole fight flown through to 
r9-beings  fe3daef  Stillfall: old dark eyes for Egel and the Dozer, hood shadow and mist for Egel
r9-space  2e0c4d5  Klin: round craters on the false moon
r9-soul  92af173  Merge main into r9-soul, and keep the camera inside the ravine
r9-kun  f95c5f2  Kunpeng and Bakunawa: no sweep while you are high in the air, more room between attacks
r9-kunpeng  f95c5f2  Kunpeng and Bakunawa: no sweep while you are high in the air, more room between attacks
r9-threnody  5b70d91  Merge remote-tracking branch 'origin/main' into r9-threnody
r9-carry  0ea33e9  Stillfall: the sun carriers, unfinished and not wired in (body and walk only)
r9-flow  f42b8fc  Stillfall: wind shaders built ahead, handoff notes, what is still quiet
```

## What comes next

1. Whatever above isn't live yet.
2. The demo check: play from the start as a stranger would, and fix what is broken or embarrassing. Try an old save.
3. A speed test on Callum's PC. The goal is about 90 frames a second. Nobody has tried a phone or listened to the sound by ear.
4. The giants between bosses: sun carriers in Amber (branch `r9-carry`, drawing 14), Knifewing in Bloom, Shen in Tide (13), Raiju in Squall (11). Not all are fights.
5. The other drawings as creatures: the sleepy gate (04), the moons with one eye (02), the crab with arched arms (01), the paddled swimmer (15), the leaf creature (16, eerie and not cute), Vernon (17, soul stage).
6. Player-made levels: the next pillar. The Far Shore is at `stillfall/levels/`, its server in `stillfall-backend/`, in a schema of its own on Callum's Supabase project.
