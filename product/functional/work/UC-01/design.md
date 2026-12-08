# UC-01 design: Set up a household

Written 2026-12-07 after the stack gate (D18, `docs/decisions/stack-gate.md`, proposed).

## Inputs read
- Use case `UC-01-set-up-a-household.yaml`, spec `UC-01.md`
- `data.md` (Household, Member, Chore, AuditEntry), `interface.md` (household-setup), `workflow.md` (create-household), `policy.md` (roles-and-permissions, audit-everything)

## Approach
- **Database does the work.** One migration (`supabase/migrations/0001_households.sql`) creates the tables and row-level security. All writes go through three functions: `create_household`, `create_invite`, `join_household`. Tables have no write grants, so neither the web app nor an agent token can write around the rules. Reads are limited to members of the household by a policy using `is_member()`.
- **Invites.** The token is two random UUIDs joined (about 244 random bits). Only its SHA-256 hash is stored. `join_household` locks the invite row, so two people cannot both use it. Expiry is 7 days from creation.
- **Isolation.** A non-member asking about a household gets the same `not_found` error as for an id that does not exist. Signed-out callers have no privileges at all.
- **Audit.** Each step writes an append-only audit entry (a trigger refuses updates and deletes).
- **Web screen.** A small Vite and TypeScript page: sign in by emailed link, create-household wizard, or join-from-link. The invite token is carried in the URL fragment, so it never reaches a server in a request line. Pure helpers (`household.ts`) hold validation and message text so they can be unit tested.
- **No stack-specific code in `product/`.**

## Spec to test map
| Spec criterion | Test (`tests/UC-01/`) | Kind |
| --- | --- | --- |
| AC-01 creates household, admin, invite, empty chart | `uc-01.test.ts` "creates a household..." | integration (Postgres with RLS) |
| AC-01 empty name, unknown time zone, nothing created | "rejects an empty name...", "rejects an unknown time zone..." | integration |
| AC-01 only admin invites | "only an admin can create an invite" | integration |
| AC-01 empty name is caught before the call | `web-household.test.ts` "rejects an empty household name..." | unit |
| AC-02 partner joins and sees the same chart | "adds the partner as a member..." | integration |
| AC-02 used link, expired link, unknown link, own link | four tests under "AC-02" | integration |
| AC-02 messages for those errors | `web-household.test.ts` "turns database error codes..." | unit |
| AC-03 only ticked starter chores | two tests under "AC-03" | integration |
| EV-01 isolation, direct writes, signed out | three tests under "EV-01" | integration |
| policy audit-everything | "each step is recorded" | integration |
| On-screen wording, 10-minute cold setup (A-7 / T-6) | not automated | manual with a real project |

## Risks and open questions
- **Test stand-in.** The tests run the migration in an in-process Postgres (PGlite) with a small stand-in for Supabase's `auth` schema. It proves the SQL and policies, not Supabase's real auth, email or grants. The stub mimics Supabase's default grants so missing revokes would fail. Real project checks are in `docs/SETUP-NEEDED.md`.
- **Free-tier pause** and **magic-link email limits** are spikes 1 and 2 in the stack gate.
- **One household per person** is not enforced; a person can be in several. Not in the spec; left open.
