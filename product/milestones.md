---
milestones:
  - id: M1
    name: A working chart for two people
    use_cases:
      - UC-01
      - UC-02
      - UC-03
    exit_test: >
      Flow F-01 passes end to end on a phone and a laptop, and the partner
      finishes setup cold in under 10 minutes (test T-6). The specs for UC-01
      to UC-03 pass as automated tests, including the isolation and text
      evals. Stephen and his partner use the chart for one real week with
      assignments made by hand. The latest flow-walk audit in
      product/discovery/audits has no open drift. The stack gate is recorded
      in decisions.md before UC-01 is built.
  - id: M2
    name: Recurrence and reminders
    use_cases:
      - UC-04
      - UC-05
    exit_test: >
      Flow F-02 passes in an automated run that moves the clock across three
      weeks, covering rotation, a missed scheduler run, a reminder, a moved
      reminder (quiet hours) and one overdue notice. The specs for UC-04 and
      UC-05 pass. Two weeks of real use meet success signals S-1 to S-4 or the
      misses are written up in product/discovery/decisions.md (test T-2). The
      latest audit has no open drift.
  - id: M3
    name: Agent-ready, plus the agent swap
    use_cases:
      - UC-06
      - UC-07
      - UC-08
      - UC-09
    exit_test: >
      Every Core item of the agent-ready checklist passes on the live app
      (UC-06, including the fresh-test-agent task EV-AR00); every Emerging
      item is reported. A real agent client completes OAuth and marks a chore
      done (test T-3). Flows F-03 and F-04 pass, F-04 once with the app's own
      agents and once with two outside A2A test clients (test T-4, all 10
      scenarios). All never-do evals pass: no agent delete, no change to
      another member's assignment without that member's agreement, no private limit in any
      message, no swap applied without both confirmations, no instruction
      followed from chore or swap text. The latest audit has no open drift.
backlog:
  use_cases: []
  ideas:
    - "Calendar feed: a read-only iCal link of each person's chores."
    - "Weekly summary message sent to both people on Sunday."
    - "Away mode with automatic rebalancing of chores, beyond simply skipping away members in rotation."
    - "Three or more members: a roommate household."
    - "Webhooks for assignment events (checklist AR-10), if not done in M3."
    - "Opt-in auto-accept for swaps within limits (off in v1)."
    - "Build instrumentation for the weekly check-in answers."
---

# Milestones

Everything here is **proposed**. M1 is the smallest thing two people can use. M2 makes it run itself. M3 adds the standards-based agent surface and the agent-to-agent swap that Stephen requires of every app.

Order of work inside a milestone follows the list above; `python scripts/status.py --next` picks the next one.

Open questions that affect milestones are in `product/decisions.md`.
