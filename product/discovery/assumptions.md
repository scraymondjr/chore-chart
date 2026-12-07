# Assumptions

Status: **proposed**. Risk is impact times uncertainty. The riskiest three are marked **riskiest**. Nothing is `supported` yet because nothing has been tested.

| ID | Assumption | Type | Evidence so far | Risk | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| A-1 | **riskiest.** We will both actually check and update the chart every week, instead of drifting back to texts. | desirability | none (unverified); this is the usual failure of chore apps | high | T-1: two-week manual trial with a shared note, before building much | untested |
| A-2 | A visible tally feels fair, not like keeping score or surveillance. | desirability / ethics-safety | none (unverified) | high | T-1 check-in question, repeated weekly after M1 | untested |
| A-3 | Automatic reminders cut manual nagging without becoming nagging themselves. | usability | none (unverified) | medium | T-2: two weeks with the nag budget on, count nags and mutes | untested |
| A-4 | **riskiest.** A real agent client (Claude or ChatGPT) can connect over remote MCP with OAuth and mark a chore done for a household member. | feasibility | listkit's research notes that ChatGPT's MCP write access depends on the plan (**unverified**, sources conflict) | high | T-3: technical spike with a real client | untested |
| A-5 | **riskiest.** Two agents can negotiate a swap over A2A using simple rules inside each owner's limits, with no language model inside the app. | feasibility | none; A2A defines messaging, not negotiation (see App Factory research) | high | T-4: spike with two scripted A2A clients and 10 scenarios | untested |
| A-6 | We would use an agent-negotiated swap instead of just texting "can you take the trash tonight?". | desirability | none; honest guess is "rarely" | medium | T-5: count how many swaps we ask for by text over two weeks | untested |
| A-7 | A partner can join and finish setup in under 10 minutes with no help. | usability | none (unverified) | medium | T-6: partner does setup cold, timed | untested |
| A-8 | Text that agents read (chore names and notes) cannot trick an agent into acting outside its grant. | ethics-safety | none | high | injection evals in UC-07 and UC-09 specs | untested |
| A-9 | The free tiers of the chosen stack keep the monthly cost at $0 for two users. | viability | **unverified**; the stack is not chosen yet | low | stack-picker gate, then a monthly usage check | untested |

A-6 is a known soft spot. The swap flow may be more demonstration than need for a couple. It stays in because Stephen requires agent-to-agent support in every app, and because it is the sample's best test of the standards. If T-5 says "rarely", record that in `decisions.md` as "keep as demonstration" rather than treating it as a failure.
