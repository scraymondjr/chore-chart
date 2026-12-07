# Tests

Status: **proposed**. Thresholds are set before any run. All results are empty.

## T-1: Manual two-week trial

- Assumptions: A-1, A-2
- Method: concierge. Stephen and his partner keep one shared note (or any list they already use) with that week's chores, who does what, and a tick when done. Each answers the weekly check-in: fairness 1 to 5, "does this feel like we're keeping score?" 1 to 5, and nags that week.
- Pass/fail threshold (set before the run): both people tick at least 70% of their own chores for 14 days, and both are still using it in week 2. Fail if either stops updating for 4 or more days.
- Cost / time: $0, about 5 minutes a day.
- Result (YYYY-MM-DD): not run.
- Decision: if it fails, stop and rethink before M2: the problem may not be tracking. A pass does not block building; M1 can start in parallel.

## T-2: Reminder and nag-budget trial

- Assumptions: A-3
- Method: thin-slice dogfood during M2.
- Pass/fail threshold: manual nags at most 1 per week, and no one mutes or ignores reminders in the first week.
- Cost / time: $0, two weeks of normal use.
- Result (YYYY-MM-DD): not run.
- Decision:

## T-3: Real agent client spike

- Assumptions: A-4
- Method: technical spike at the start of M3 (UC-06). Connect Claude (and ChatGPT if the plan allows writes) to the remote MCP endpoint, authorize, and mark one chore done.
- Pass/fail threshold: at least one real client completes OAuth and a write in under 10 minutes using only the documented URL. Fail if no real client can write; then record which standards or client features block it.
- Cost / time: $0, half a day.
- Result (YYYY-MM-DD): not run.
- Decision:

## T-4: Two-agent swap spike

- Assumptions: A-5, A-8
- Method: two scripted A2A clients play the two members' agents against 10 written scenarios (accept, counter, refuse, out of limits, probe for the private limit, injected instructions, timeout).
- Pass/fail threshold: all 10 end in the expected state, and in every run the private limit never appears in a message.
- Cost / time: $0, one day.
- Result (YYYY-MM-DD): not run.
- Decision:

## T-5: Swap demand count

- Assumptions: A-6
- Method: tally every time either person texts the other to swap or cover a chore, for two weeks.
- Pass/fail threshold: 2 or more per month means the swap solves a real need. Fewer means "keep as demonstration".
- Cost / time: $0.
- Result (YYYY-MM-DD): not run.
- Decision:

## T-6: Cold setup

- Assumptions: A-7
- Method: the partner sets up a household and adds three chores from the invite link, with no help, timed.
- Pass/fail threshold: under 10 minutes and no questions asked.
- Cost / time: $0, 10 minutes, at the M1 exit.
- Result (YYYY-MM-DD): not run.
- Decision:
