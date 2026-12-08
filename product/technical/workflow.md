# Workflow

Triggers, steps and side effects. Everything is **proposed**. Timers are data (see Timer in `data.md`): a scheduler only fires Timers that are due, and firing one twice does the same as firing it once.

## Workflows

### Create household
- **Id:** create-household
- **Trigger:** a person completes the setup wizard
- **Steps:** create Household and admin Member; create a single-use invite link (expires in 7 days); on join, create the second Member; optionally add starter chores the person selected
- **Side effects:** AuditEntry for each step

### Generate assignments
- **Id:** generate-assignments
- **Trigger:** a `generate` Timer for a RecurrenceRule becomes due
- **Steps:** create the Assignment for the period unless one already exists for that chore and date; choose the assignee (see rotate); create `remind` and `escalate` Timers for it; create the next `generate` Timer
- **Side effects:** if the app was down, create only the latest missed Assignment, not a backlog

### Rotate assignee
- **Id:** rotate-assignee
- **Trigger:** called by generate-assignments when assignee mode is `rotate`
- **Steps:** take the next Member in the rotation who is not away; if everyone is away, leave unassigned and tell the admin
- **Side effects:** none beyond the Assignment

### Timer tick
- **Id:** timer-tick
- **Trigger:** the scheduler runs (every 5 to 15 minutes; open question Q-6)
- **Steps:** find Timers with due time reached and no fired time; fire each by kind (`generate`, `remind`, `escalate`, `expire`); mark fired
- **Side effects:** may create Notifications, Assignments, state changes

### Send reminder
- **Id:** send-reminder
- **Trigger:** a `remind` Timer fires
- **Steps:** skip if the Assignment is done, skipped, or the Chore archived; skip if sending would break the nag budget or quiet hours (move it later instead); create and send the Notification
- **Side effects:** Notification record

### Escalate overdue
- **Id:** escalate-overdue
- **Trigger:** an `escalate` Timer fires (default 2 days after due)
- **Steps:** mark the Assignment `overdue`; send one Notification to both Members with options to do it, skip it, or start a swap; do not repeat
- **Side effects:** Notification, AuditEntry

### Complete assignment
- **Id:** complete-assignment
- **Trigger:** a Member (or an agent through a grant) marks an Assignment done, or undoes it
- **Steps:** check permission; create Completion with credit to the person who did the work; cancel open Timers for the Assignment; allow undo for 24 hours
- **Side effects:** AuditEntry; the board's tally updates

### Authorize agent call
- **Id:** authorize-agent-call
- **Trigger:** any call from an agent over MCP, REST or A2A
- **Steps:** validate the token (audience, expiry, scopes); find the AgentGrant; check reach and scope; allow, return `needs-approval`, or refuse with a fix hint
- **Side effects:** AuditEntry for every call that changes something, and for every refusal

### Request approval
- **Id:** request-approval
- **Trigger:** an agent calls a tool that needs a human, or a member asks to change another member's chore
- **Steps:** create the ApprovalRequest and an `expire` Timer; notify the approver; on approval apply the change as a normal human-attributed action; on denial or expiry do nothing
- **Side effects:** Notification, AuditEntry

### Negotiate swap
- **Id:** negotiate-swap
- **Trigger:** a swap proposal arrives (from the web, a tool, or an A2A message)
- **Steps:** check that the proposer's Mandate is active and covers it; the receiving side evaluates against its owner's Mandate by fixed rules, with no language model; accept, counter (round limit 3), decline, or escalate to its owner if outside the Mandate; on mutual agreement set `agreed-pending-confirmation` and notify both Members
- **Side effects:** messages are logged and always say they come from an AI agent; a 48-hour `expire` Timer

### Apply swap
- **Id:** apply-swap
- **Trigger:** both Members confirm a SwapProposal
- **Steps:** in one step, swap the assigned Members of the two Assignments, set state `confirmed`, write AuditEntry; if either Assignment changed meanwhile (done, reassigned), refuse and tell both
- **Side effects:** Notifications

### Conformance check
- **Id:** conformance-check
- **Trigger:** a deploy, and weekly
- **Steps:** run each Core item of the agent-ready checklist against the live app with a test agent that knows only the app's address; store the report
- **Side effects:** a failed Core item fails the deploy

## Open questions

- Q-6: scheduler frequency. A 15-minute tick is fine for chores; it decides the cost on the chosen stack.
