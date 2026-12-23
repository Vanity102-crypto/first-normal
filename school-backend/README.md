# History school server

Accounts, forum and workshop for `/school/`. One Postgres schema (`school`) and one Supabase Edge Function (`school`),
in the same Supabase project as Fractal (`kzkprcvyyooaignmhujs`). The site finds it through `school/config.js`.

- Deploy with **Verify JWT off**. Players sign in with their own key, and only its SHA-256 is stored.
- Make yourself an editor: `update school.users set admin=true where handle='YourHandle';`
  Editors can hide posts, clear reports and pick the weekly case from the Workshop page.
- Block someone: `update school.users set banned=true where handle='...';`
- Three different people reporting a post hides it until an editor clears it.
- Tests: `npm install`, then `DATABASE_URL=postgres://... npm test`. This empties the school tables, so never use the live database.
