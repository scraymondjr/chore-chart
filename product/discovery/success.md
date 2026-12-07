# Success

Status: **proposed**. Thresholds are set now, before any results exist.

**North-star outcome:** both people trust the chart, so chores get done on time and neither has to remind the other.

| Signal | Threshold | Window | How measured |
| --- | --- | --- | --- |
| S-1 On-time completion | at least 80% of assignments completed by their due date | weeks 2 to 5 after the chart goes live | query: Completion time against Assignment due date |
| S-2 Manual nags | at most 1 per week (a "nag" is one person asking the other to do or check a chore) | same window | two-minute weekly check-in, each person answers a number |
| S-3 Both use it | each member records at least 3 completions per week | same window | query: Completion count per Member per week |
| S-4 Felt fairness | each person scores 4 or more out of 5, and the effort split is within 10 points of the agreed split (default 50/50) | same window | weekly check-in score, plus query on effort points per Member |
| S-5 Agents are useful | at least 3 agent-assisted actions per week (mark done, add chore, or a confirmed swap) | 2 weeks after M3 | query: AuditEntry with an agent principal |

S-1 to S-4 are checked first at the M2 exit. S-5 applies from M3. The weekly check-in is a manual habit, not a feature; if it proves useful it becomes a backlog idea.

## Guardrails

Must not get worse:

- **Secrecy / safety:** zero agent writes outside a grant, zero agent deletes, zero swaps applied without both confirmations. Measure: AuditEntry review each week, and the never-do evals in the specs.
- **Cost per month:** $0 (free tiers only). Measure: usage and billing pages monthly. **Unverified** free-tier limits; see `product/technical/infrastructure.md`.
- **Nagging:** no one gets more than 2 reminders per day. Measure: Notification count per Member per day.
- **Relationship friction:** if either person says the chart feels like scorekeeping or surveillance (score of 2 or below on the check-in question "does this feel like we're keeping score?"), stop and rethink the tally display (assumption A-2).
- **Public repo hygiene:** no secrets, no personal details beyond first names and roles. Measure: review before each push.

## Instrumentation

All signals come from data the product already stores (Completion, Assignment, Notification, AuditEntry). No analytics service is needed. The check-in answers are kept by hand in `log.md`.
