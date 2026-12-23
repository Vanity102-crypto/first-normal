// Supabase Edge Function. Deploy with "Verify JWT" off: players sign in with their own key, not a Supabase login.
import postgres from 'npm:postgres@3.4.7';
import { makeApi } from './api.js';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 4, idle_timeout: 20 });
// Hashes visitor addresses for rate limits. The service key is a secret every project already has.
const api = makeApi(sql, { salt: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? 'fractal' });
Deno.serve(api);
