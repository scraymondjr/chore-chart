# Stack gate: Chore Chart

**Status: PROPOSED (provisional, easy to revisit).** Not confirmed by Stephen. Date: 2026-12-07. Run with the `stack-picker` skill. Sources fetched this day are marked **Verified (2026-12-07)**; facts taken from listkit's 2026-12-05 comparison (`/workspace/listkit/product/decisions/stack-comparison.md`) are marked **Reported (listkit, 12-05)** because I did not re-fetch them; anything else is **Unverified**.

## Frame

- **App:** a two-person household chore chart that must also be operable by any agent through open standards (remote MCP with OAuth, OpenAPI, an A2A card, agent docs) and support agent-to-agent swaps (`product/`).
- **Who builds:** Stephen with coding agents (Claude Code). He already knows Cloudflare. listkit proposes Supabase, so reuse is worth something.
- **Budget:** $0 to near $0. Nobody has a deadline.
- **Horizon:** a portfolio sample and a real tool for two people. Lock-in and exit cost matter moderately.
- **Hard requirements:** (1) household isolation the database itself enforces, (2) the app can act as an OAuth 2.1 authorization server for agents (PKCE, discovery, consent), (3) one public origin that serves the MCP endpoint, A2A card, OpenAPI, `llms.txt` and well-known files, (4) a scheduler for Timers, (5) human sign-in with no password handling, (6) $0.
- **Deciding facets:** data-layer authorization (1), OAuth server for agents (2), same-origin hosting (3), cost and free-tier traps. Realtime and offline are not needed for v1.

## Candidates

| Candidate | Summary |
| --- | --- |
| **A. Supabase (data, human auth, agent OAuth server) + Cloudflare Workers with static assets (web app, MCP, A2A, discovery files)** | Listkit's proposal, with one correction: Cloudflare now tells new projects to use Workers with static assets rather than Pages. |
| **B. Cloudflare only: Workers + D1 + `workers-oauth-provider`** | One vendor, one origin, no project pausing. No row-level security. Human sign-in must be built or added. |
| C. Neon, Convex, InstantDB | Not shortlisted. listkit's research found Neon Realtime rejects RLS tables (beta), Convex's MCP component is alpha, and InstantDB Cloud is closed to new signups (**Reported (listkit, 12-05)**). None of those facts is needed here to decide, but they would not help. |

## Facts and sources

| Fact | Label | Source |
| --- | --- | --- |
| Supabase Auth is an OAuth 2.1 and OIDC server: authorization code with PKCE, discovery, JWKS, dynamic client registration for MCP clients; tokens are standard Supabase JWTs with a `client_id` claim and RLS applies to them; no separate charge (users count as MAU). You build the consent UI. | **Verified (2026-12-07)** | https://supabase.com/docs/guides/auth/oauth-server |
| Whether hosted Supabase supports Client ID Metadata Documents (CIMD) | **Unverified** (listkit also found it unclear) | |
| Supabase Free projects pause after a week of too little database activity; a few requests a day is "usually enough"; paid plans never pause. Free tier: 50k MAU, 500 MB DB, 2 active projects. | pausing **Verified (2026-12-07)**; limits **Reported (listkit, 12-05)** | https://supabase.com/kb/faqs/platform/free-project-pausing |
| Postgres RLS applies to REST and to user-scoped MCP tools; Realtime DELETE events are the gap (not used here). | **Reported (listkit, 12-05)** | https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication |
| Workers can host the MCP resource server, and `@cloudflare/workers-oauth-provider` implements an OAuth authorization server with CIMD (`clientIdMetadataDocumentEnabled`) and optional DCR, on Workers. | **Verified (2026-12-07)** | https://developers.cloudflare.com/agents/model-context-protocol/authorization/ |
| Workers Free: 100,000 requests a day, 10 ms CPU per invocation; static asset requests are free and unlimited; Cron Triggers exist (UTC, propagation up to 15 minutes). | **Verified (2026-12-07)** | https://developers.cloudflare.com/workers/platform/pricing/ , https://developers.cloudflare.com/workers/configuration/cron-triggers/ |
| D1 Free: 5 million rows read a day, 100,000 rows written a day, 5 GB, 10 databases; limits stop queries when exceeded. | **Verified (2026-12-07)** | https://developers.cloudflare.com/d1/platform/pricing/ |
| Cloudflare recommends Workers (not Pages) for new projects; Pages still works and is not deprecated. Workers custom domains need Cloudflare-managed nameservers (secondary source). | **Reported** (docs quoted by third parties) | https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/ plus three blog summaries |
| `pg_cron` availability on Supabase Free; Supabase default email limits for magic links; whether 10 ms CPU on Workers Free is enough for OAuth and MCP calls | **Unverified** | spike |

## Score (for this app)

| Facet | A. Supabase + Workers | B. Cloudflare only |
| --- | --- | --- |
| Household isolation enforced in the database | **Strong**: RLS, and agent tokens are RLS-scoped | **Weaker**: isolation is application code in one data-access layer; testable but not enforced by the database |
| OAuth 2.1 server for agents | Supabase's server (DCR yes, CIMD unverified), or run the Worker library with Supabase as the user store | Worker library, CIMD and DCR documented |
| Same-origin discovery files and A2A | Workers serve them on the app's origin; the authorization server may live on another origin (allowed by resource metadata) | One origin for everything |
| Human sign-in | Built in (magic link, passkeys not needed) | Must add (Better Auth or similar) and an email sender |
| Scheduler | `pg_cron` (unverified) or a Worker cron | Worker cron |
| Free-tier traps | Pauses after a week idle; household use should avoid it | Daily request and CPU caps; no pausing |
| Lock-in and exit | Standard Postgres dump; Workers code is portable fetch handlers | SQLite (D1); more Cloudflare-specific bindings |
| Reuse with listkit | **Yes** | No |
| Cost | $0 | $0 |

## Pick (proposed)

**A: Supabase for data, human sign-in, row-level security and the agent OAuth server, plus Cloudflare Workers with static assets for the web app, the MCP endpoint, the A2A endpoint and the discovery files.** Use Workers rather than Pages, as Cloudflare now advises for new projects.

Why: the database enforces household isolation for every read path, including tokens issued to agents, which is the safety property this app cares most about and the one UC-01's isolation eval tests. It gets human sign-in and an OAuth 2.1 server without writing them, and it reuses what listkit will already teach Stephen. The Cloudflare side is only stateless code and static files, so it stays on the free plan.

**Runner-up: B (Cloudflare only).** Choose it if the free-tier pause or the split origin proves painful in the spikes, or if Supabase's OAuth server cannot satisfy the clients' expectations (CIMD). It would mean writing row isolation and sign-in in code.

Why the others lost: C (Neon, Convex, InstantDB) lost on the facts listkit found (see above); none is needed for a household of two.

## Money path

- **Free fit:** two users and a few hundred rows are far under the Supabase and Workers free limits.
- **Upgrade triggers:** real reliance (backups matter), the pause hurts (a plain request every few days is not enough), a daily Workers cap or 10 ms CPU is hit, or a paid-only feature is needed. Upgrade on the same provider (Supabase Pro from $25 a month **Reported (listkit, 12-05)**, Workers Paid from $5 a month **Verified (2026-12-07)**).
- **Exit:** `pg_dump` for the data; Workers handlers are plain `fetch` code; the MCP, A2A and OpenAPI surfaces are standards, so agents are not locked in. If Supabase must be left, follow the stack-picker migration checklist: auth users, OAuth clients, RLS policies and the secrecy tests first.

## Spike list (before M3, and the first two before M1 ships)

1. Create a Supabase project and confirm the free project keeps running with a household's normal use (and what keeps it awake).
2. Confirm magic-link email sending works within free limits for two people.
3. Connect a real MCP client (Claude, and ChatGPT if its plan allows writes) through OAuth to a Worker MCP endpoint that calls Supabase as the user (assumption A-4, test T-3).
4. Confirm CIMD or DCR client onboarding against Supabase's OAuth server; if CIMD is missing, decide whether DCR is acceptable or run the Worker authorization-server library.
5. Confirm the Workers Free 10 ms CPU limit is enough for OAuth token checks and an MCP tool call.
6. Confirm `pg_cron` (or a Worker cron) fires Timers on the free plan, and whether a 15-minute tick is possible.

## What this decision needs from Stephen

Nothing yet for the model or the tests. To run the app for real: a Supabase project, a Cloudflare account, and the keys (listed in `docs/SETUP-NEEDED.md`).
