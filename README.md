# first normal

Everything I make, on one spiral. Each world is a cartridge you can load.

The home page is one file, `index.html`. No trackers, no ads, no cookies, and nothing loads from anywhere else.

Fonts inside: Pixelify Sans and Jost, both under the SIL Open Font License 1.1.

## Games

`games/` is the shelf. Each game has its own folder with a site page, `play/` (the game), `download/` (an offline zip) and `img/`.
`peter-panic/` only forwards to `dept-of-buttons/`, the name it has now.
`fractal/` and `school/` (First Normal Forum) have accounts and use Supabase, see their `-backend` folders.

To update a game, replace its `play/index.html`, rebuild the zip, and raise the number at the top of its `sw.js`.
To add one to the shelf, copy one `<a class="g">` block in `games/index.html`.

## Games shelf, archive and edges (December 2026)

- `index.html` is the storefront: a row of app icons that changes the whole window, a daily pick, a random picker, search, filters, sorting, recently opened, art and coming up. The spiral lives at `world.html`, and old links to it still work.
- `store-backend/schema.sql` is the tally of plays and downloads. It keeps totals only. `store-backend/model-citizen.sql` holds recordings for Model Citizen and is not applied yet.
- `one-line-world/` holds the art. The print files are not in here on purpose.
- `games/edge.js` draws one moving edge per game, between sections and as the cover when a link has `data-go="<game>" data-c="<colour>"`. Add a painter to `E` to give a new game its own.
- `archive/index.html` holds the older projects. Its text and objects come from the worlds on the home page.
- `proper-conduct/` replaced Static Shift. `static-shift/` only forwards there.
- `posters/`, `jars/` and `poems/` are plain pages. Money links go in two lines at the top of `games/shop.js`: SUPPORT for tips and PRINTS for paper posters. Until then nobody is asked for money.
- `extinction-run/` is the solo game. `flyting/` is the November 2026 redesign with the online rooms left out until they open.
- The posters are drawn by scripts, one technique each. `games/vt.js` makes the poster you press become the poster you land on. `games/edge.js` has one quiet edge per page now.
- `terminus/` is Mind the Owls, a new game since December 23, 2026. The old metro tycoon is in the git history.

## Player, slips and ratings (December 2026)

- `player/?g=<game>` frames `<game>/play/` and plays the studio intro (`games/intro.js`). Opened on its own, each game carries the same intro inside its file. Recently played games and the days in a row live in the browser only.
- The mark sits 20 across and 12 down on every page. Keep it there.
- The "Where it slipped" part of each page says what was being copied and what came out. The rest of them are at the bottom of `copy-it-wrong/`.
- Ratings are `shop_rate` and `shop_ratings` in `store-backend/schema.sql`. Totals only, no text, and nothing shows until three people have rated.
- `games/wide/` is the full screen art, `posters/wide/` the same thing as wallpapers.
- `copy-it-wrong/` is a new game since December 23, 2026.
