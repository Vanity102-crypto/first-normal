# first normal, the workshop

This branch (`workshop`) holds everything that BUILDS the site. The finished site is branch `main`, checked out at `fn/`.
Live: https://vanity102-crypto.github.io/first-normal/

Read `OBJECTIVES.md` before deciding anything, and `NEXT.md` for what to do. Both are short on purpose.

## Getting going
- `bash setup.sh` once. It makes `/fnw` point at this folder, checks out `main` into `fn/`, installs fonts, Chrome and the art.
- `bash srv.sh` serves the site at http://localhost:8201.
- Never edit a file in `fn/` that a script writes. It gets overwritten. The table below says where the real source is.

## Where each game really lives
| Game | Source | Build |
|---|---|---|
| Slightly Off | `so/base.html`, `so/more.js` | `so/build.py` |
| Blot | `bl/` | `bl/build.py` |
| Over Here | `oh/index.html`, `oh/game.js` | `oh/build.py`, art from `node oh/test/art.mjs` |
| From Zero | `fz/game.html`, `fz/q.json`, `fz/more.py` | `fz/build.py` |
| Visiting Hours | `vh/eng.js`, `boss.js`, `feel.js` (what they say), `game.js`, `art.py`. Checks: `vh/runs.js`, `thru.py`, `teach.py` | `vh/build.py` |
| Mind the Owls (folder `terminus`) | `owl/` | `owl/build.py` |
| Proper Conduct | `pc2/game.js`, `boss.js`, `game.html` | `pc2/build.py` |
| Model Citizen | `mc/` | `mc/build.py` (not in all4.sh) |
| Copy It Wrong | `ciw/` | `ciw/build.py` (not in all4.sh) |
| Every other game | edited in place, `fn/<game>/play/` | none |

After a game's own build: `python3 con/one.py <game>`. It puts the intro, music, achievements and icons back in.

## The site
- `bash all4.sh` rebuilds everything, about 2 minutes. `bash publish.sh "message"` puts it live.
- `con/home.py` front page. `con/pages4.py` and `con/lay.py` game pages. `con/dl.py` download pages. `con/zips.py` offline zips. `con/getapp.py` app page. `con/achp.py` achievements page. `con/player.py` player. `jars.py`, `jarpage.py` tip jars. `con/slips.py` posters page. `pm/build.py` poems.
- `con/data.py` names, order, colors, one line about each game, version history.
- `con/icons.py` the 128 achievement icons, drawn in a tiny language. `con/badge.py` the gold badges. `fn/games/ach.js` runs achievements and the posters inside games. `fn/games/glide.js` throwing rows and arrow keys. `fn/games/show.js` pictures at the top of a game page.
- `po/` posters: `po/R.py <game>` first set, `po/RW.py 2 <game>` second set, `po/RW.py w <game>` wide art. Then `con/assets.py`. If you change a poster, also save it as webp in `art/`, because `po/out` is not in git.
- `tr/` films: `tr/r_*.py` records clips at 60 a second into `tr/c60`, `tr/edl.py` is the edit, `bash tr/cutall.sh <game>` cuts it, `con/sshots.py <game>` takes the stills. The clips are too big for git, so record a game again before cutting it.

## Checking your work
`check/` has bots and screenshot scripts. They write to `/tmp`. Useful ones: `check/all.py` opens every game, `check/pages.py` opens every page at three widths and fails if anything is wrong, `check/crawl.py` finds dead links, `check/zz.py` opens every offline zip, `check/full.py path/,path/ [m]` takes full page pictures (m is phone), `check/blur.py` finds blurry pictures, `check/kb.py` drives the front page with arrow keys, `check/bs.py` fights Lihua, `check/so4d.py` plays Slightly Off chapter four, `vh/tune.sh 20` runs Visiting Hours balance.
Look at a screenshot before saying something is done. Phone (390 wide) and computer, both.

## Rules that do not move
- The logo mark is 30 px, 20 across and 12 down, on every page.
- Site text: plain, first person, short. No em dashes, no semicolons, no colons in sentences. Never make up things about Callum's life.
- Kep is a round pixel blob with eyes. No teeth. The Old Blood jar has no face. Stillfall's icon is the real droplet from the game.
- Visiting Hours pages never say which illnesses are in it. No red lines or arrows in its fights.
- No posters inside Slightly Off, Stillfall, Fractal or The Draw. They break it.
- Money buttons in `fn/games/shop.js` stay off, Model Citizen recordings stay off (`fn/store-backend/model-citizen.sql` not applied), and there is no `con/DOMAIN`, until Callum says so.
- Everything stays free, no accounts, no ads, saves in the browser.
