# The Far Shore's server

Levels people made in Stillfall: finding them, flying them, posting them. One Postgres schema (`stillfall`) and one Supabase Edge Function (`stillfall`),
in the same Supabase project as Fractal and the Forum (`kzkprcvyyooaignmhujs`). It never touches their tables. The game finds it through the address at the top of `stillfall/play/js/farnet.js`.

- `schema.sql`: the tables (players, levels, marks, runs, hits, shots), and a few commands for looking after the levels. Safe to run again.
- `seed.sql`: the twelve levels made by Stillfall, so the lists can show and count them. The levels themselves come with the game (`farset.js`). Made by `dev/r8-shared/starters.mjs`.
- `functions/stillfall/`: the function. `api.js` is all of it, `words.js` the word filter, `rules.js` the game's own rules for a level (written by `rules.mjs`, never by hand), `index.ts` starts it.

## Looking after the levels

The easy way is from inside the game. Open Player levels, then Your levels, and take a maker name. Then run this once in Supabase's SQL editor, with your name in it:

    select stillfall.make_mod('YourName');

From then on Your levels starts with the ones people reported, and every level's page has Feature it, Hide it and It is fine.

The same from the SQL editor, with the six letter code that is on the level's page:

    select stillfall.feature('ABC123');          -- first in Featured. feature('ABC123',false) takes it off again
    select stillfall.hide('ABC123');
    select stillfall.show('ABC123');             -- back up, and reports no longer hide it
    select * from stillfall.to_look_at;          -- what people reported, and why
    update stillfall.players set banned=true where name='...';   -- can still fly, can not post, and their levels are gone from the lists

Three different people reporting a level takes it down until you look (more for a level with over 150 players). One house or school counts twice a day at most.

## What it keeps

No email, no password, no real name. The browser makes up a random key and only its SHA-256 is stored. For each player and level: how many tries, the best time, a like, a report.
Addresses are only used scrambled, with a code that changes every day, to stop floods, and those counts are cleared after a few days. Delete me in the game removes the player, their levels, times and likes.

## What it checks

Every level goes through the game's own `clean()`, so nothing in one can be bigger or stranger than the maker allows. Names and lines can only be plain letters, numbers and simple marks, with no links or handles, and go through a word filter.
A maker has to fly their level to the end before the game offers to post it, and the server turns away times nobody could fly. That is a check on honest players: somebody who takes the game apart could still lie about it, the same as with best times.

## Pictures of levels

A maker can send one picture of their own level (`PUT /level/CODE/pic`, a 960 by 540 JPEG under about 128 kB). The server opens it with jpeg-js, keeps only the pixels, turns away plain or broken ones and writes a new file from them, so nothing hidden in the file is kept. It is tied to the level, goes with it, and is dropped when the level's shape changes. Three reports hide the picture with the level, and a looker-after can take just the picture away.
What this cannot stop: somebody who takes the game apart can send any picture of that size as their own level's. Reports and Take the picture away are the answer to that. A level with no picture shows a real place from the game that is like it.

## Changing it

- After a change to `levels.js`, `sections.js`, `spacekit.js`, `farlevel.js` or `air.js` in the game: `node rules.mjs`, then deploy the function again, and put the game live after the server, not before. An old server turns away a level with a new part in it, and quietly leaves out light and sky it does not know. `node rules.mjs --check` says if it is needed. The function's own address answers with the mark of the rules it runs.
- What runs now is version 2 (Dec 28 2026): a short index.ts that takes api.js from this repo at commit 0a35d17. Either that way or all files at once is fine.
- Deploy with **Verify JWT off** (players sign in with their own key): `supabase functions deploy stillfall --no-verify-jwt`.
- The project pauses after about a week with almost no traffic. Open it in Supabase and press Restore. Until then the game works as always, and the page shows the levels that come with it.

## Local

    npm install
    DATABASE_URL=postgres://... npm test      # empties the stillfall tables of that database, never point it at the live one
    DATABASE_URL=postgres://... node pics.mjs # the pictures
    DATABASE_URL=postgres://... npm run dev   # http://localhost:8788/stillfall/levels/ and /stillfall/play/
