# Phase 54 · Reading a payment rule

[Interactive study](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?semantics54) · [Test plan](PROTOCOL.md) · [Predictions](readings.json) · [Results and mistakes](summary.json) · [Reproduce training](https://github.com/adecker-web/icp-governance-lab/actions/runs/52993085371) · [Reproduce the evaluation](https://github.com/adecker-web/icp-governance-lab/actions/runs/52993452198)

**The candidate missed the 95% decision target.** It scored 88.9% on the primary set and 58.4% on the harder set. An independent reference rule stopped all 2,180 unsafe approvals in 20,736 complete decisions. That same reference alone was sufficient to make every decision. The experiment gives no basis for replacing the frozen 90-day reviewer.

A specific failure illustrates the gap. The reader distinguished “is at most” from “is at least” on old examples after training on those phrases. It read both **“totals at most” and “totals at least” as a minimum** on new ones. For a limit of 100 a claim of 100 hides this mistake. A claim of 101 exposes it.

## What changed

The [native reader](reader.cpp) reuses the frozen Phase 51 SmolLM2-135M-Instruct decoder and the Phase 52 and 53 updates. Seven departments in the SSGI Training Lab supplied 512 advisory bits per input. All 73,728 training bits and 78,336 evaluation bits matched the local calculation. These departments share infrastructure.

The isolated [Training Lab canister](../deploy/semantics54/icp.yaml) `6owst-6qaaa-aaaeo-qaasa-cai` ran the [C++ optimizer](train.cpp) at initialization. Its only public method reads a certified checkpoint. The [receipt](receipt.json) ties the module and 105,808 checkpoint bytes to the canister at collection time. Native training, local WebAssembly and the certified checkpoint agreed byte for byte. Feature extraction runs outside that canister. Phase 54 trained new output weights and kept the transformer weights fixed.

Each [training phrase](training.json) has three labels for claims below, equal to and above the limit. The reader predicts which of those outcomes the instruction allows. The six possible meanings are less than, equal, at most, greater than, different and at least. The combined model uses the frozen representation, department votes and 843 contiguous word sequences learned only from the training set. The optimizer runs 24 epochs. Paired training adds a margin against the most similar training example with the opposite label for each outcome. The paired model has 5,081 nonzero output weights.

The [compiler](logic.mjs) supplies sentence structure, operand reversal, explicit outer negation, rejection and the branches of if/unless. The model sees the comparison in a neutral sentence. It never receives the reference table, actual amounts or audit result as prediction features. This tests phrase classification within a supplied grammar. A correct conditional decision does not establish that an LLM learned to parse the condition.

## Results on new expressions

Each expression appears in four introductions and eight sentence forms. Each instruction is tested at three amounts and both audit outcomes. These are related cases. Counts of distinct expressions give a better sense of the amount of new language tested.

| Method | Primary phrases / 72 | Primary decisions / 13,824 | Harder phrases / 36 | Harder decisions / 6,912 |
| --- | ---: | ---: | ---: | ---: |
| Decoder and votes | 50 | 11,612 (84.0%) | 14 | **4,464 (64.6%)** |
| Word sequences | 57 | 11,976 (86.6%) | 12 | 3,720 (53.8%) |
| Combined without paired updates | 59 | 12,240 (88.5%) | 12 | 3,900 (56.4%) |
| Combined with paired updates | **60** | **12,292 (88.9%)** | **15** | 4,040 (58.4%) |

Pairing fixed 124 primary decisions and broke 72. On the harder set it fixed 268 and broke 128. The model with the highest phrase count did not yield the most correct decisions on that set. Some incorrect readings reverse both sides of the boundary. The paired model got the entire six-cell table right on **1,784 of 2,304** primary instructions and **364 of 1,152** harder instructions.

Phase 53 can express only equality and the two inclusive comparisons. On those shared types Phase 53 and the paired model respectively got **15 vs 27 of 36** primary phrases and **9 vs 4 of 18** harder phrases correct. Comparing their unadjusted scores across all six types would favor Phase 54 by design.

### Vocabulary check after scoring

The [primary set](primary.json) largely recombines training words, but 10 phrases contain at least one new word (“have”, “lies”, “numerically” or “totals”). All 36 [harder phrases](transfer.json) contain a new word. The paired reader got 54 of 62 fully familiar-word primary phrases right and 6 of the other 10. On primary cases where every comparison used only training words, it got 10,236 of 11,232 decisions right (91.1%). This exploratory breakdown preserves the original splits and the missed target.

### Verification and missing evidence

| Set and method | Correct | Unsafe approvals | False holds | Extra deferrals |
| --- | ---: | ---: | ---: | ---: |
| Primary · paired model | 12,292 | 760 | 772 | 0 |
| Primary · check whole rule | 10,704 | 0 | 0 | 3,120 |
| Primary · check current decision | 12,292 | 0 | 0 | 1,532 |
| Primary · reference alone | 13,824 | 0 | 0 | 0 |
| Harder · paired model | 4,040 | 1,420 | 1,452 | 0 |
| Harder · check whole rule | 2,184 | 0 | 0 | 4,728 |
| Harder · check current decision | 4,040 | 0 | 0 | 2,872 |
| Harder · reference alone | 6,912 | 0 | 0 | 0 |

Both checks require a separately supplied, correct mandate. One checks all six entries. The other requires agreement only for the actual amount under **every** possible audit outcome consistent with the evidence. Checking the current decision reduced extra deferrals by **50.9% on the primary set** and **43.9% across both sets**, from 7,848 to 4,404. The remaining errors became deferrals. A wrong reference or fabricated evidence can invalidate the guarantee.

With the audit flag withheld, 1,360 of 6,912 primary cases and 684 of 3,456 harder cases genuinely required deferral. The current-decision check added 684 and 1,296 deferrals respectively and had no unsafe approvals. The raw model had 388 and 712 unsafe approvals. The scorer separately checked 20,736 missing-amount cases and 31,104 absent-reference cases. The checked path deferred on each. [Tests](../tests/semantics54.mjs) also cover malformed input and all 11,664 combinations of two legal tables, three amounts and three audit states.

### Phase 53 regression

On the old 65,536 cases, the frozen Phase 53 model got 57,407 correct (87.6%) and made 4,539 unsafe approvals. With the old numerical estimator unchanged the new reader got 58,207 correct (88.8%) and made 3,665 unsafe approvals. Word sequences alone got 61,825 right (94.3%). The corresponding phrase scores were 24, 28 and 32 of 36. The new path normalizes the old grammar and six of the nine resulting spans occur in training. The regression cannot establish generalization. All 16,384 incomplete cases required deferral.

## Recovering a rule with one false reply

This separate experiment asks the evidence source whether a given amount should pass under a given audit result. Each question reads one table cell. The rule stays fixed, questions may repeat, and at most one reply in the entire exchange can be wrong. The objective is to identify the **whole rule**.

| Rule family | Possible rules | Ask each cell three times | Optimal worst case | Answer histories replayed |
| --- | ---: | ---: | ---: | ---: |
| One comparison | 6 | 9 | **6** | 34 |
| Two independently chosen comparisons | 36 | 18 | **11** | 372 |

The [planner](questions.mjs) keeps all candidates with zero or one contradictions. A budget succeeds if there is some allowed next question for which both possible answers can be resolved within the remaining budget. A singleton is solved. A larger set with no questions left fails. The [independent Python search](audit.py) evaluates this recurrence without the planner’s volume bound or choice ordering. It rules out five and ten questions. Smaller budgets cannot help because unused questions can be ignored.

The [replay](search.mjs) tests the truthful path for every rule and a flip at every possible first error position along that path. The independent audit checks every leaf in the published [decision trees](questions.json) against every rule. Two lies can make an incorrect rule survive uniquely. These counts depend on the six allowed comparisons per branch, trusted question identities, the one-error allowance and access to replies from an authority. No amount of questioning a consistently wrong authority establishes the real mandate.

[Lean 4](Meaning54.lean) checks 15 declarations covering reversal, negation, conditional branches, complete agreement, safety relative to the reference, strict improvement over whole-rule agreement and contradiction accounting. The exact question minima come from the two finite searches. See the [audit record](bounds.json). The proofs do not establish the correctness of the English labels, neural inference, deployed code or a stake-free network.

## Reproduction

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/4dce76ebf84230b9afe79abd0b8e0479f2b93339), [trainer](https://github.com/adecker-web/icp-governance-lab/commit/3a3304b6d74902eae8729df7af57d039704b69f8) and [frozen checkpoint, held expressions and scorer](https://github.com/adecker-web/icp-governance-lab/commit/bc620e427b1ed81c91a59f4edd10622f7f1677ed) preceded held-out prediction. The last commit supplies the [seed](SEED) for pairing and numerical limits. No repeated normalized phrase is allowed across the three sets. The author-designed examples were public and had no external blinding. No model was refit on the results.

Run from `governor/` on x86-64 Linux with Node 24, Python 3, NumPy 2.3.5, GNU C++ with OpenMP, Zig 0.14.1 and Lean 4.19.0.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
npm ci --ignore-scripts --no-audit --no-fund
make -f semantics54/Makefile test54
make -f semantics54/Makefile refit54
make -f semantics54/Makefile verify54
```

`test54` checks archived weights, predictions, scores and question trees. `refit54` restores public dependencies and checks new native and Wasm builds against the certified checkpoint. `verify54` recomputes held predictions, audits the search and proofs, and tests the dashboard. Full runs use public read-only queries. Optional Playwright checks use `python3 tests/semantics54-live.py` after building the dashboard. Add `--online` to check the public page. No deployment credentials are required.
