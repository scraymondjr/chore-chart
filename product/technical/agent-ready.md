# Agent-ready checklist for the Chore Chart

Stephen's rule: every app follows open standards so any agent can interact with it, and supports agent-to-agent coordination. The full checklist, labels and evidence live in the App Factory model: `/workspace/app-factory-product-model/product/technical/agent-ready.md` (items AR-01 to AR-18; that file is itself **proposed**). This file only maps each item to this app. It is not a copy of the requirements; read the source for the wording. Labels and tiers below are copied from it as of 2026-12-07 and may have moved.

Tier **Core** blocks a release when it fails. Tier **Emerging** is built and reported but only warns. All items are evaluated by use case UC-06 (the `EV-ARnn` evals) unless noted.

| Item | Short name | Label | Tier | How the Chore Chart meets it |
| --- | --- | --- | --- | --- |
| AR-01 | Remote MCP server | de-facto | Core | mcp-server exposes the chart_* tools |
| AR-02 | OAuth for agents | standard | Core | oauth-consent, short-lived tokens, token tied to this app |
| AR-03 | Client identity document | emerging | Emerging | accept metadata-document client ids; consent shows the verified domain |
| AR-04 | OpenAPI description | standard | Core | openapi-api |
| AR-05 | A2A agent card | de-facto | Core | a2a-agent-card; skills are swap and status |
| AR-06 | Agent-readable docs | emerging | Emerging | agent-docs |
| AR-07 | Machine-readable schemas | standard | Core | JSON Schema for every entity and tool, same as the tools declare |
| AR-08 | Stable identifiers | de-facto | Core | opaque ids; deleted or archived ids return "gone" |
| AR-09 | Idempotency keys | emerging standard | Core | chart_complete_assignment, chart_add_chore, chart_propose_swap |
| AR-10 | Signed events and webhooks | de-facto | Core for webhooks | assignment and swap events; may be deferred (open question Q-7) |
| AR-11 | Rate limits | standard for 429 | Core for 429 | per-agent limit with Retry-After |
| AR-12 | Problem-details errors | standard | Core | every error is problem+json with a fix hint |
| AR-13 | Scoped, short-lived tokens | standard | Core | scopes equal AgentGrant scopes |
| AR-14 | Agent identification | emerging | Emerging | log the OAuth client on every AuditEntry; signature checks later |
| AR-15 | robots and AI usage | standard for robots.txt | Core for robots.txt | agent-docs |
| AR-16 | AI catalog index | emerging | Emerging | agent-docs |
| AR-17 | Bounded, paginated results | de-facto | Core | every list tool and endpoint |
| AR-18 | Machine-readable "needs a human" | de-facto for A2A states | Core | `needs-approval` result, A2A input-required |

## Agent-to-agent (beyond the checklist)

The checklist covers being operated by an agent. Stephen also requires agent-to-agent coordination. A2A defines how agents exchange messages and track tasks, not how they negotiate (per the App Factory research; **unverified** here). So this app defines a small message set for swaps (propose, counter, accept, decline, escalate) carried over A2A, evaluated by fixed rules against each owner's Mandate, with a human confirmation at the end. See flow F-04 and use case UC-09.
