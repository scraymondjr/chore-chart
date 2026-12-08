# Data

What exists in the Chore Chart (2026-12-07). Everything is **proposed**. Names are product names, not tables. Every record has an opaque, immutable id that is never reused (agent-ready item AR-08). Times are stored with the household's time zone. The week starts on Monday unless the household changes it (open question Q-2).

Ownership in one paragraph: everything belongs to one Household and is visible to its Members. Nothing is public. Agents see only what their AgentGrant allows. The AuditEntry log is append-only.

## Entities

### Household

- **Owner:** the Member who created it
- **Visibility:** its Members only
- **Fields:** name, time zone, week start day, default split (for example 50/50), created at
- **Relationships:** has many Members, Chores, AgentPrincipals, Mandates

### Member

- **Visibility:** the other Members of the household
- **Fields:** first name, role (`admin` or `member`), away-until date (optional), reminder preferences (quiet hours, channel)
- **Relationships:** belongs to Household; has many Assignments, AgentPrincipals
- **Note:** v1 has two Members in the UI. The model allows more. The creator is `admin`.

### Chore

- **Visibility:** all Members
- **Fields:** name, optional note (plain text; agents treat it as data, never instructions), effort points (1 to 5), state (`active` or `archived`), optional RecurrenceRule
- **Relationships:** belongs to Household; has many Assignments
- **Note:** chores are archived, never erased, so history stays intact.

### RecurrenceRule

- **Fields:** period (`daily`, `weekly`, `monthly`), weekday or day of month, interval, assignee mode (`fixed`, `rotate` or `unassigned`), the Members in rotation, generate-ahead days (default 0: create at period start), next-due Timer
- **Relationships:** belongs to Chore

### Assignment

- **Fields:** the Chore, assigned Member (may be empty), due date, state (`open`, `done`, `skipped`, `overdue`), source (`manual`, `recurrence`, `swap`), the SwapProposal that created it (if any)
- **Relationships:** belongs to Chore and Member; has zero or one Completion

### Completion

- **Fields:** the Assignment, completed by (Member), recorded by (a Member, or an AgentPrincipal acting for a Member), completed at, undone at (optional)
- **Visibility:** all Members
- **Note:** credit goes to the Member who did the work. A completion can be undone for 24 hours by any Member. Effort points are counted from non-undone Completions.

### Timer

Timers are data, so they can be tested without waiting. A scheduler only asks "which Timers are due?".

- **Fields:** kind (`generate`, `remind`, `escalate`, `expire`), subject (RecurrenceRule, Assignment, SwapProposal or ApprovalRequest), due at, fired at (optional), attempt count
- **Note:** firing a Timer twice must have the same effect as firing it once.

### Notification

- **Fields:** to Member, kind (`reminder`, `escalation`, `approval-needed`, `swap-needed`), the subject, channel, created at, sent at
- **Note:** counted against the nag budget (policy `nag-budget`).

### AgentPrincipal

- **Fields:** display name, the Member it acts for, client identity (OAuth client or client metadata URL), state (`active` or `revoked`), created at
- **Visibility:** admins and the owning Member
- **Note:** an agent is never a Member. It acts *for* one.

### AgentGrant

- **Fields:** the AgentPrincipal, scopes (named after tools: read, complete own, add chore, propose swap, request change), reach (`own` assignments only, or `household`), expiry (default 90 days), created by (a Member)
- **Note:** only humans create or change grants. Scopes map one to one onto MCP tools and API scopes (AR-13).

### ApprovalRequest

- **Fields:** requested by (a Member or an AgentPrincipal), the action (for example `archive chore`, `reassign assignment`, `mark done`, `assign chore`), subject, who must agree (the affected Member; never an agent, never an admin override), state (`pending`, `approved`, `denied`, `expired`), decided by, decided at, expiry (7 days)
- **Note:** an agent can create one but can never decide one. People use the same mechanism when they want to change another member's chore.

### Mandate

The limits a Member sets before their agent may negotiate a swap.

- **Fields:** the Member, which chores may be swapped (all, or a list), max extra effort points per week the Member will take on, date window, earliest and latest due dates acceptable, max rounds (default 3), expiry, active (set only by the Member)
- **Visibility:** the owning Member only. The other side never sees any Mandate field, including through the other Member's agent.

### SwapProposal

- **Fields:** from Member, to Member, offered Assignment, requested Assignment (optional; empty means "please take mine"), round number, state (`proposed`, `countered`, `agreed-pending-confirmation`, `confirmed`, `declined`, `escalated`, `expired`, `withdrawn`), each side's confirmation (Member and time), expiry (48 hours), messages sent (text, flagged as from an AI agent)
- **Note:** assignments change only at `confirmed`.

### AuditEntry

- **Fields:** actor (Member or AgentPrincipal), acting for (Member), through (web, API, MCP, A2A), action, subject, result (`ok`, `needs-approval`, `refused`), time, reason code
- **Visibility:** all Members; append-only; never edited or deleted by anyone, including agents.

## Open questions

- Q-3: should "points" exist, or just counts of chores? Points are in the model because fairness needs some weighting. See `decisions.md`.
