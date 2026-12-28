# Tests for the Far Shore

`starters.mjs` one folder up makes the twelve levels that come with it. `node starters.mjs check` says if they can still be finished after the land has changed.

Here, with a local Postgres that has `stillfall-backend/schema.sql` in it (these empty its tables, never point them at the live one):

    npm i jsdom pngjs gl@10.0.0-rc.3
    DB=name node page.mjs                              the page by itself, against the real server code
    W=200 H=120 DB=name xvfb-run -a node real.mjs      the whole game, walked through the way a player does
