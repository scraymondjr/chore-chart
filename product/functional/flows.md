# Flows

End-to-end journeys. Everything is **proposed**. Each names its use cases and screens or tools. "Agent acts alone" and "a person must decide" are marked so handoffs are clear.

## F-01: Household setup

Use cases: UC-01, UC-02. Screens: household-setup, chore-editor, week-board.

1. Stephen opens the app, signs in, and creates a household (screen household-setup).
2. He ticks a few starter chores and adds one of his own with an effort size (chore-editor).
3. He copies the invite link and sends it to his partner by text.
4. The partner opens the link, signs in, and lands on the same board (week-board).
5. Both can now see the chores; the first assignments are made by hand in M1.

Done when the partner finishes step 4 in under 10 minutes without help (test T-6).

## F-02: The weekly cycle

Use cases: UC-04, UC-05, UC-03. Screens: week-board. Channel: reminder-channel.

1. On Monday the scheduler creates this week's assignments from the recurring chores, rotating who gets each (the system acts alone).
2. Each person sees their chores on the board. The evening before a due date, the assignee gets one reminder (the system acts alone, inside the nag budget).
3. A person does the chore and taps done. The tally updates for both.
4. If something is still open two days after due, both get one notice; the assignee can choose "I'll do it", "skip it" or "start a swap", and the partner can offer to take it, which becomes an agreement request to the assignee (a person must decide).
5. On Sunday the board shows each person's effort points against the agreed split, and the two answer the check-in (a person, outside the app).

## F-03: An agent marks a chore done

Use cases: UC-06, UC-07, UC-08. Tools: chart_list_assignments, chart_complete_assignment, chart_request_change, chart_get_activity. Screens: oauth-consent, agent-settings, activity-and-approvals.

1. Stephen tells his own AI assistant to connect to the chart. It finds the app from its address and starts OAuth.
2. Stephen sees the consent screen naming the assistant, his household and the scopes ("mark my chores done, add chores"), and approves (a person must decide).
3. Later he says "I did the dishes". The assistant lists his open assignments and marks "Dishes" done (the agent acts alone, within the grant).
4. The board shows "done by Stephen, recorded by his assistant". He can undo it for 24 hours.
5. Stephen then says "also mark my partner's laundry done". The tool returns "needs approval" and creates an agreement request to the partner (the agent stops here). The same would happen if Stephen did it by hand in the app.
6. The partner agrees or declines it in activity-and-approvals (a person must decide). The log shows every step.

## F-04: The agent chore swap

Use cases: UC-09, UC-08, UC-06. Tools: chart_propose_swap, chart_respond_swap. Screens: agent-settings, swap-inbox. Protocol: A2A (the agents) with the app as host.

1. Before it can negotiate, each person activates their own Mandate: which chores may move and how many extra points a week they will take on (a person must decide; limits stay private).
2. Stephen tells his assistant: "I can't do Tuesday's dishes, swap it with something." His agent opens a proposal for his Tuesday dishes against the partner's Saturday laundry, within his Mandate, and says it is an AI agent acting for Stephen.
3. The partner's agent checks the proposal against her Mandate by fixed rules. If it fits, it accepts. If not, it counters within her limits, up to 3 rounds. If it cannot answer inside her limits, it asks her and tells Stephen's side only "needs the other person to decide" (agents act alone up to here).
4. When the agents agree, both people get a short plain-language summary and a confirm button (swap-inbox). Nothing has changed yet.
5. Both confirm (people must decide). The two assignments change owners in one step, and the log records everything.
6. If either declines, or 48 hours pass, nothing changes and both are told.

Run it with two outside A2A test clients as well as the app's own agents (test T-4, M3 exit).
