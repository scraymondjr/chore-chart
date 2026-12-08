# What the app needs from Stephen to run for real

Nothing here is needed to run the tests (`npm test` uses an in-process Postgres and no accounts). Do not create paid resources. Everything below is free-tier.

1. **A Supabase project** (free plan). Needed values, to be placed in `web/.env.local` (never committed):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (the public "anon" key; the service-role key must never go in the web app)
2. **Apply the migrations** in `supabase/migrations/` to that project (`supabase db push` after `supabase link`, or paste them into the SQL editor).
3. **Auth settings:** enable email sign-in; add the site URL and the local dev URL as allowed redirect URLs.
4. **A Cloudflare account** (free plan) only when deploying: `wrangler deploy` of the static app (`wrangler.jsonc` is included). A custom domain is optional and out of scope for now.
5. **For M3 only:** the same Supabase project's OAuth 2.1 server turned on, and a Worker for the MCP and A2A endpoints.

See `docs/decisions/stack-gate.md` for the spike list that should run first.
