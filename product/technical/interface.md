# Interface

Screens, agent tools, and the standards-based surfaces of the Chore Chart. Everything is **proposed**. Routes and framework names are deliberately absent. The web app is responsive, phone first, and works with no agent connected.

## Screens

### This week board

- **Id:** week-board
- **Shows:** this week's Assignments grouped by Member, status (open, done, overdue), each Member's effort points done against the agreed split, the next two weeks collapsed
- **Actions:** mark done, undo (24 hours), open a chore, start a swap, set myself away or back (rotation skips away members), ask to change a partner's chore (creates an agreement request)
- **Reads:** Assignment, Chore, Completion, Member
- **Writes:** Completion

### Chore editor

- **Id:** chore-editor
- **Shows:** a chore's name, note, effort, recurrence, assignee mode, history
- **Actions:** create, edit, archive, set recurrence, assign
- **Reads:** Chore, RecurrenceRule, Assignment
- **Writes:** Chore, RecurrenceRule, Assignment

### Household setup

- **Id:** household-setup
- **Shows:** a short wizard: household name, time zone, invite link, optional starter chores
- **Actions:** create household, copy invite link, join from link
- **Reads:** Household, Member
- **Writes:** Household, Member, Chore

### Agents and limits

- **Id:** agent-settings
- **Shows:** connected agents, their grants and expiry, the member's own Mandate
- **Actions:** connect or revoke an agent, edit a grant, create or activate a Mandate
- **Reads:** AgentPrincipal, AgentGrant, Mandate
- **Writes:** AgentGrant, Mandate, AgentPrincipal

### Activity and approvals

- **Id:** activity-and-approvals
- **Shows:** the audit log filtered by person or agent, pending approval requests
- **Actions:** approve, deny, filter
- **Reads:** AuditEntry, ApprovalRequest
- **Writes:** ApprovalRequest

### Swap inbox

- **Id:** swap-inbox
- **Shows:** swap proposals and their state, what each side's agent agreed, and a plain-language summary to confirm
- **Actions:** confirm, decline, withdraw, start a swap by hand
- **Reads:** SwapProposal, Assignment
- **Writes:** SwapProposal

## Agent tools (remote MCP)

Every tool has an input and output schema, a read-only or destructive hint, and returns problem details on errors. There is deliberately **no delete tool**. All tools act within the caller's AgentGrant.

### chart_list_chores
- **Id:** chart_list_chores
- Read-only. Lists active chores, paginated.

### chart_list_assignments
- **Id:** chart_list_assignments
- Read-only. Lists assignments for a date range and Member, paginated.

### chart_complete_assignment
- **Id:** chart_complete_assignment
- Marks one assignment done for the grant's owner. Reversible for 24 hours. Idempotent by key. For another member's assignment it returns `needs-approval` (an ApprovalRequest addressed to that member).

### chart_add_chore
- **Id:** chart_add_chore
- Adds a chore, optionally assigned to the grant's owner. Flagged as agent-created.

### chart_request_change
- **Id:** chart_request_change
- Asks for something a human must approve: archive or delete a chore, change another member's assignment. Creates an ApprovalRequest and returns its id.

### chart_get_activity
- **Id:** chart_get_activity
- Read-only. Lists audit entries for the household, paginated.

### chart_propose_swap
- **Id:** chart_propose_swap
- Opens a SwapProposal within the owner's active Mandate. Also exposed as an A2A message.

### chart_respond_swap
- **Id:** chart_respond_swap
- Accepts, counters or declines a proposal within the owner's Mandate. It can never confirm; confirmation is a human action.

## Agent-ready surfaces

The checklist item numbers (AR-nn) refer to `product/technical/agent-ready.md`.

### MCP server
- **Id:** mcp-server
- Remote MCP over streamable HTTP exposing the tools above (AR-01).

### OAuth consent
- **Id:** oauth-consent
- Shows which agent client is asking, for which household and scopes, and lets a Member approve or refuse (AR-02, AR-03, AR-13).

### REST API and OpenAPI
- **Id:** openapi-api
- REST at parity with the screens' reads and the tools' writes, described by one OpenAPI document (AR-04, AR-07, AR-09, AR-11, AR-12, AR-17).

### A2A agent card and endpoint
- **Id:** a2a-agent-card
- A card at the standard well-known path describing the app's agent and its skills (swap, status) (AR-05).
- **Id:** a2a-endpoint
- The A2A endpoint that carries swap proposals and task states, including "input required" when a human must decide (AR-18).

### Agent-readable docs
- **Id:** agent-docs
- A plain-text index, Markdown docs for each entity and tool, `robots.txt`, and an AI catalog file (AR-06, AR-15, AR-16).

## Channels

### Reminders
- **Id:** reminder-channel
- Push or email to a Member for reminders, escalations, approval and swap prompts. Subject to the nag budget. Email is the default because it needs no device setup (open question Q-5).

## Integrations

- An identity provider for human sign-in (passwordless email link proposed).
- Optional calendar feed (read-only iCal) is on the backlog, not in v1.
