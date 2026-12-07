# Build loop (Phase 3)

How one use case goes from the model to verified code. The model stays the source of truth; code and tests follow it. Run the loop once per use case, in the order `status.py --next` gives.

```
status.py --next  ->  design.md + tasks.md  ->  build with tests  ->  verify  ->  mark status
        ^                                                                           |
        +---------------------------- next use case <-------------------------------+
```

## Steps

1. **Pick.** Run `python scripts/status.py --next`. It names the next unverified use case in the current milestone (preferring `done` then `building` then `planned`). Do not skip ahead to a later milestone.
2. **Open the work folder.** Copy `product/functional/work/_template/` to `product/functional/work/UC-nn/`. Set the use case to `building`.
3. **Write `design.md`** (Kiro-style design). Read the use case, its spec and the technical files it points at. Describe the approach and fill the *spec to test map*: every `AC-nn` and `EV-nn` gets a named test and a kind (unit, integration, end-to-end, eval). Record risks. Implementation choices live here, not in `product/technical/`.
4. **Write `tasks.md`.** Small, ordered tasks, each tied to a spec criterion. Test first: add the failing test, then the code. If a task needs a new entity, screen, tool, workflow or policy, add it to the technical files and the use case's traceability first.
5. **Build with Claude Code.** One task at a time. Run the tests after each. Never weaken a policy rule in code; if the spec and policy conflict, stop and raise it as an open question in `product/decisions.md`.
6. **Specs become tests.** `AC-01` of `UC-03` becomes a test named for it (for example `tests/UC-03/ac-01-*.test.*`), and its examples become the test cases. The never-do evals (`EV-nn`) are mandatory, not optional.
7. **Verify.** Run the whole test suite and `python scripts/status.py --check`. Set `done` when the implementation is in place. Set `verified` only when every mapped test passes (or Stephen signs off with name and date in the use case file).
8. **Close the loop.** Update `tasks.md` ticks and the technical files to match what now exists. Log any friction in `docs/SKILL-FEEDBACK.md` and any user-facing surprise in `product/discovery/log.md`.
9. **Milestone check.** When the last use case of a milestone is `verified`, walk the flows named in its exit test. Run a flow-walk audit (see the product-discovery skill, procedure C) with someone who did not build it, and save it to `product/discovery/audits/YYYY-MM-DD.md`. Open drift means the milestone is not done.

## Rules of the loop

- **A use case is `verified` only when its tests pass.** No exceptions for "obvious" criteria.
- **One use case at a time.** If you find a gap, add a backlog idea or an open question; do not widen the current use case.
- **Model first, then code.** If the code needs something the model lacks, change the model in the same change, then the code.
- **Agent surfaces stay at parity.** Any new entity, screen or tool also appears in the MCP tools, the OpenAPI document and the docs at the same time (checked by UC-06's evals once they exist).
- **Public repo hygiene.** Read the staged diff before every commit. No secrets or private details.
- **Stack gate first.** Before the first line of app code (UC-01), record the stack decision in `product/decisions.md`.

## Suggested order

M1: UC-01, UC-02, UC-03. M2: UC-04, UC-05. M3: UC-06, UC-07, UC-08, UC-09. The first use case to build is **UC-01 Set up a household**, after the stack gate.

## Known gap in the tooling

`status.py` does not read `work/`, tests, or discovery audits. Whether tasks are ticked, tests exist, and an audit is clean is checked by the agent and the reviewer, not by the script. See `docs/SKILL-FEEDBACK.md`.
