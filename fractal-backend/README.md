# Fractal score server

Accounts and the shared daily board. One Postgres schema and one Supabase Edge Function.

- `schema.sql`: the tables. Safe to run again.
- `functions/fractal/`: the function. `engine.js` is a copy of `play/engine.js` from the site. The server rebuilds
  each map with it to check scores, so when the game's engine changes, copy the file here and deploy again.
- `dev.mjs`, `test.mjs`: run it all locally against any Postgres.

## Where it runs

Supabase project `fractal` (`kzkprcvyyooaignmhujs`), us-east-1. The site finds it through `fractal/config.js`.
To move it to another project: run `schema.sql` in the SQL editor, deploy the function with **Verify JWT off**
(`supabase functions deploy fractal --no-verify-jwt`), then change the address in `config.js`.

## Looking after it

- Free projects pause after about a week with almost no traffic. Open the project in Supabase and press Restore.
  While it is paused the game works as normal and only the board is unavailable.
- Take a name off the board: `update fractal.players set hidden=true where name='...';`
- Players sign in with a key, and only its SHA-256 is stored. A lost key can't be recovered.

## Local

    npm install
    DATABASE_URL=postgres://... npm test     # empties the fractal tables of that database, never point it at the live one
    DATABASE_URL=postgres://... npm run dev  # http://localhost:8787/fractal/

`SITE` sets where the site files are, if they are somewhere else.
