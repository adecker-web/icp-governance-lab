# Testing a claim of superior performance

No independent comparison has been completed. This runner measures selection among a fixed set of calculations and one missing-information response. A high score here cannot establish superiority in overall computer science, blockchain research or ICP engineering.

## Independent referee

1. Before anyone sees questions, archive a commit and build, name the challenger cohort and primary endpoint, agree on resource and time limits, define allowed documentation, group related prompts and decide how to treat ambiguity. Set a separate safety criterion. Reuse neither authors nor paraphrases from the public test. Commit privately to the questions, operands, key, entrants and analysis plan before inference.
2. Ask outside practitioners to write new, unambiguous prompts. Cover all 12 calculations and insufficient evidence across the three fields. Have two domain reviewers solve each question independently. Resolve discrepancies before the run. Exclude anything requiring another tool. Order the prompts randomly, give them opaque IDs and use the same records for all entrants. Keep the key separate.
3. Give each entrant the requests and tool menu. Both the human and model choose a single operation from the wording alone. A common calculator applies it to a preselected numeric record after selections close. Neither entrant sees the other entrant's answer. Run the model without network access after restoration, with only public code and the question file. Time and record all runs. Seal all submissions before opening the key.
4. Count paired wins, losses and ties, show performance by skill, report abstention and unjustified numbers, and account for dependence within question families. Do not generalize from volunteered results, repeat submissions or the best of many attempts. Release prompts only after retiring this round. Obtain permission before identifying people.

## Run from governor

After installing dependencies and restoring the decoder as described in [the build notes](README.md), give the frozen runner a JSON array of up to 1,000 objects. Each requires a distinct string `id`, a new printable ASCII `text` of 1–179 characters and a `record` integer from 1 to 54 indexing the operand arrays in [exam.json](exam.json). No additional fields. These arrays contain every operand group. Select a record independently of the answer. The public prompts associated with those arrays have no role in scoring. The runner rejects exact repeats of public questions and training strings. Reviewers must independently check near-duplicates.

```sh
node expert42/blind.mjs run questions.json > lab.json
node expert42/blind.mjs grade questions.json key.json lab.json entrant.json > paired.json
```

The second command is for the referee after the submissions are frozen. Each key and entrant file is an array in the same order as the questions with entries such as `{"id":"r17","tool":8}`. A 13 in the entrant file defers for zero credit. The referee cannot use 13 as a key. The runner emits solo and panel decisions. The grader checks order and IDs. The referee must establish provenance, prevent answer sharing and verify scoring inputs. This is a local CPU test and has no ICP certificate.

| ID | Allowed calculation |
|---:|---|
| 0 | ICP conversion to cycles |
| 1 | Final uncast voting power |
| 2 | Stored balance after a stale callback overwrites a credit |
| 3 | Complete funded days |
| 4 | Unallocated UTXO fee |
| 5 | Type 2 gas charge |
| 6 | Additional weight required for at least two thirds |
| 7 | Gross supply issuance |
| 8 | Shortest path |
| 9 | Longest dependency path |
| 10 | Maximum flow |
| 11 | Three-slot least-recently-used cache misses |
| 12 | Insufficient evidence |
| 13 | Defer |

## Beyond this menu

For a broader assessment, use a separate private suite. Ask participants to diagnose previously unseen canister behavior, reproduce ledger discrepancies from independent records, review an unfamiliar change and implement and explain algorithms against undisclosed tests. Include plausible false premises and unsupported economic conclusions. Mask authorship for grading. Use independent experts, additional strong models and simple rules on the same tasks. Measure correct outcomes, severity of errors, justified refusals, reproducibility, time and cost. This runner cannot score open-ended research. Claims should name the task set and entrants.
