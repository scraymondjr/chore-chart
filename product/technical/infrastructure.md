# Infrastructure

Logical components only, so the stack can be chosen later. **Proposed.** No vendor or framework is decided. The stack gate: run the `stack-picker` skill before any code picks a backend or host (use case UC-01 needs no stack to specify, but building it does). The default to start from is the one proposed for listkit: Supabase for data, auth and functions, and Cloudflare Pages for static hosting. See `/workspace/listkit/product/decisions/stack-comparison.md` (also proposed, not confirmed by Stephen). Reusing it means learning one stack for two projects.

## Components

| # | Component | Does | Standards or contract | Cheap option (all **unverified** until the gate) |
| --- | --- | --- | --- | --- |
| 1 | Web client | responsive screens, phone friendly, works offline-tolerant | none beyond HTML | static hosting (Pages) |
| 2 | API service | all reads and writes, permission checks, idempotency, rate limits | OpenAPI 3.1, problem details | serverless functions |
| 3 | Data store | entities in `data.md`, per-household isolation enforced in the store itself | none | managed Postgres with row-level access rules |
| 4 | Human auth | passwordless sign-in, sessions | none | the store's built-in auth |
| 5 | Agent authorization server | OAuth for agents, consent, token audience | OAuth 2.1 with PKCE, resource metadata | the same provider's OAuth server (the listkit research says the proposed stack has one) |
| 6 | Agent gateway | MCP server and A2A endpoint, well-known discovery files, `llms.txt`, robots | MCP, A2A, well-known URIs | functions on the same origin |
| 7 | Scheduler | fires due Timers | none | a database cron, or a free scheduled function |
| 8 | Notifier | email, later push | SMTP | a free transactional email tier |
| 9 | Audit store | append-only AuditEntry | none | a table with no update or delete rights |
| 10 | Swap rules engine | evaluates proposals against Mandates with fixed rules | the swap message set in `agent-ready.md` | plain code, no model, so zero model cost |
| 11 | Conformance runner | runs the Core checklist and a fresh test agent | the checklist | a script run in CI |
| 12 | Observability | errors and usage | none | platform logs |

## Portability rules

- Entities, Timers and the audit log are described by the model, not by a vendor feature, so the stack can change.
- Swap negotiation uses no language model inside the app, so the app has no model bill. Agents that call the app bring their own.
- A2A, MCP and the discovery files must be served from the app's own origin. Whether the static host and the function host can share one origin is an open question (Q-8).

## Cost

Target $0 a month for two users. Free-tier limits are **unverified** and must be re-checked at the gate. The listkit notes say one of the default stack's free tiers pauses after a week idle; a household that uses the app daily should not hit it, but a scheduled check could keep it awake (open question Q-8).

## Stack gate

Run on 2026-12-07; the result is a **proposed** decision (D18 in `product/decisions.md`, record in `docs/decisions/stack-gate.md`). It is kept out of this file on purpose so the model stays tech-agnostic.
