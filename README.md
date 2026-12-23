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
