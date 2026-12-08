# Chore Chart

A shared household chore chart, built as a worked example of a product-model workflow: discovery, then a model of the product (data, interface, workflow, policy, use cases, specs, flows, milestones), then code one use case at a time. It is made for two people first (Stephen and his partner) and is designed so that **any AI agent can use it through open standards**, and so that **two people's agents can coordinate** (for example, swap a chore) within limits each person sets.

**Status: model complete; UC-01 (set up a household) is built and tested at the database layer; everything else is still to build.** Everything in `product/` is *proposed* until the owner confirms it in `product/decisions.md`.

## Read it in 15 minutes

1. `product/discovery/brief.md` and `assumptions.md` (3 minutes): who it's for, the job, and what could be wrong.
2. `product/milestones.md` (2 minutes): M1 a working chart for two, M2 recurrence and reminders, M3 agent-ready plus the agent swap.
3. `product/functional/flows.md` (4 minutes): the four journeys, including "an agent marks a chore done" and "the agent chore swap".
4. `product/technical/policy.md` (3 minutes): what people and agents may do, and what agents never do.
5. One spec, `product/functional/specs/UC-09.md` (3 minutes): rules plus examples, written to become tests.

## Layout

| Path | What it is |
| --- | --- |
| `product/discovery/` | Who, why, success signals, assumptions and the cheap tests for them |
| `product/technical/` | `data`, `interface`, `workflow`, `policy`, `infrastructure` (tech-agnostic), `agent-ready` (checklist mapping) |
| `product/functional/` | `use-cases/` (UC-01 to UC-09), `specs/`, `flows.md`, `work/` (per-use-case build notes) |
| `product/milestones.md` | Milestones with exit tests, and the backlog |
| `product/decisions.md` | Decisions (all proposed) and open questions |
| `docs/BUILD-LOOP.md` | How a use case goes from model to verified code |
| `supabase/migrations/`, `web/`, `tests/` | The code built so far (UC-01) |
| `docs/decisions/stack-gate.md`, `docs/SETUP-NEEDED.md` | Stack decision record and what is needed to run it for real |
| `docs/SKILL-FEEDBACK.md` | Friction found while using the product-model and product-discovery skills |
| `scripts/status.py` | Status board and consistency check (Python 3.10+, no dependencies) |
| `AGENTS.md`, `CLAUDE.md` | Rules for coding agents |

## Use it

```bash
python scripts/status.py          # the board
python scripts/status.py --next   # the next use case to build
python scripts/status.py --check  # must exit 0 before work is called done
```

## Run the tests

```bash
npm install
npm test            # 19 tests, in-process Postgres, no accounts needed
npm run typecheck
npm run build       # builds the web app into dist/
python3 scripts/status.py --check
```

Running the app for real needs a free Supabase project: see `docs/SETUP-NEEDED.md`. The stack choice is proposed in `docs/decisions/stack-gate.md`.

## Use cases

| ID | Milestone | Use case |
| --- | --- | --- |
| UC-01 | M1 | Set up a household |
| UC-02 | M1 | Add, edit and archive chores |
| UC-03 | M1 | See this week and mark chores done |
| UC-04 | M2 | Recurring chores that rotate |
| UC-05 | M2 | Reminders and overdue escalation without nagging |
| UC-06 | M3 | Any agent can discover and connect to the chart |
| UC-07 | M3 | My agent marks a chore done or adds one, within its grant |
| UC-08 | M3 | See what agents did and approve what they ask for |
| UC-09 | M3 | My agent and my partner's agent swap a chore |

## Agent standards

The agent-ready checklist comes from the App Factory model (items AR-01 to AR-18). `product/technical/agent-ready.md` maps each item to this app. The stack is not chosen: it is decided later with the `stack-picker` skill, starting from Supabase plus Cloudflare Pages.

## This repo is public-safe

No secrets, no private details beyond first names and roles. License: MIT (provisional, see `product/decisions.md` D15). The GitHub repo is public.
