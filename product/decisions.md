# Decisions and open questions

Every decision here is **proposed**. None is confirmed by Stephen. If Stephen says otherwise, follow Stephen and update this file. Date: 2026-12-07.

## Decisions (all proposed)

| ID | Decision | Why |
| --- | --- | --- |
| D1 | This is a small standalone sample in its own repo, possibly public, with no secrets and no private details beyond first names and roles. | A portfolio piece readable in 15 minutes. |
| D2 | The product model is the source of truth; code is built one use case at a time (`docs/BUILD-LOOP.md`). | Stephen's product-model workflow. |
| D3 | Specs are a plain rule plus examples (Given/When/Then is allowed where it reads better). Every spec becomes tests. | Stephen finds Given/When/Then forced. |
| D4 | "Verified" means the spec's tests pass. A human sign-off is allowed only with a name and date in the use case file. | Skill default. |
| D5 | Chores carry an effort size of 1 to 5; fairness is measured in effort points against an agreed split (default 50/50). | Fairness needs weighting, but counts alone feel crude. See Q-3. |
| D6 | Credit for a chore goes to whoever did it, not to whoever it was assigned to. | Rewards covering for each other. |
| D7 | Every agent is an AgentPrincipal acting for one Member under an AgentGrant. Agents never delete, never decide approvals, never edit grants or limits. | Stephen's rule for safe agent operation. |
| D8 | In v1 a swap needs both humans to confirm. "Accept within my limits without asking" stays off. | Same as the App Factory recommendation; not yet confirmed. |
| D9 | Swap negotiation uses fixed rules with no language model in the app. | $0 running cost and testability. |
| D10 | Every Core item of the App Factory agent-ready checklist must pass before a release. Emerging items warn. | Stephen: every app must follow open standards so any agent can interact. |
| D11 | Agent-to-agent coordination is in scope through A2A, using a small swap message set we define because no standard exists for negotiation. | Stephen: every app supports agent-to-agent coordination. |
| D12 | Stack gate before building: run `stack-picker`, starting from Supabase plus Cloudflare Pages (listkit's proposal). The model contains no vendor names. | Reuse; keeps the model portable. |
| D13 | Default reminder rules: at most 2 a day, quiet hours 21:00 to 08:00, one overdue notice two days after due, undo window 24 hours, swap expiry 48 hours, approval expiry 7 days. | Starting values to test against assumption A-3. |
| D14 | The chart works fully with no agent connected. | The partner may not want agents (see brief open question). |

## Provisional decisions (2026-12-07, easy to revisit)

Stephen did not answer the open questions, so these were set provisionally on his instruction. They are marked **PROVISIONAL**: change them freely, and update the files named.

| ID | Decision | Revisit by editing |
| --- | --- | --- |
| D15 | **PROVISIONAL.** License: MIT, copyright Stephen Raymond Jr (`LICENSE`). Answers Q-10. | `LICENSE`, `README.md` |
| D16 | **PROVISIONAL.** Visibility: the GitHub repo `scraymondjr/chore-chart` was found to be **public** and empty on 2026-12-07. Treat every file as public. | repo settings, `AGENTS.md` hygiene rules |
| D17 | **PROVISIONAL.** Changing another member's chore (assigning it, reassigning it, editing it, or marking it done) needs that member's agreement, for people and agents alike. There is no admin override. Unassigned chores and one's own chores need no agreement. Answers Q-4 and Q-11. | `policy.md` (roles table, rule `approval-for-others-assignments`), specs UC-02, UC-03, UC-04, UC-05, UC-07, UC-08, `flows.md` |
| D18 | **PROVISIONAL.** Stack (run 2026-12-07 with `stack-picker`): Supabase for data, human sign-in, row-level security and the agent OAuth server; Cloudflare Workers with static assets for the web app, MCP, A2A and discovery files. Runner-up: Cloudflare only (Workers, D1, `workers-oauth-provider`). Reason: the database itself enforces household isolation for every read path including agent tokens, and it reuses listkit's proposal. Full record, sources and spike list: `docs/decisions/stack-gate.md`. | `docs/decisions/stack-gate.md`, `infrastructure.md` |

## Open questions

- **Q-1:** Do Stephen and his partner both want to try it? Run test T-1 (two-week shared-note trial) first or alongside M1. Blocks nothing, but a failed T-1 means rethink.
- **Q-2:** Which day does the week start on, and what time zone rules apply if one of them travels? Proposed: Monday, household time zone.
- **Q-3:** Points or plain counts? Proposed: points 1 to 5. Is an agreed split other than 50/50 needed (for example by work hours)?
- ~~Q-4~~ **Provisionally answered by D17:** the other member's agreement is required for people and agents.
- **Q-5:** Reminder defaults and channel. Is email enough, or is push needed in v1? Are the quiet hours and the 2-a-day budget right?
- **Q-6:** How often should the scheduler tick? A 15-minute tick is proposed; the stack may decide.
- **Q-7:** Are signed webhooks (checklist AR-10) needed for a household app, or deferred with a recorded exception? The checklist marks them Core.
- **Q-8:** Can the static host and the function host share one origin, so the agent card and the discovery files sit at the app's address? Also: does the default stack need a keep-alive for free-tier pausing? Both are answered at the stack gate.
- **Q-9:** Are the two negotiating agents the app's own per-member agents, the members' outside assistants, or both? Proposed: both must work, proven with the T-4 scripted clients. Consumer assistants may not speak A2A yet (**unverified**).
- ~~Q-10~~ **Provisionally answered by D15 and D16:** MIT, and the repo is public.
- ~~Q-11~~ **Provisionally answered by D17:** an agent marking the partner's chore done needs the partner's agreement.
- **Q-12:** The partner's name or nickname in the demo data: use "partner" until told otherwise.
