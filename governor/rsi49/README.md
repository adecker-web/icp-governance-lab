# Phase 49 · Learning which evidence to request first

[Interactive review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rsi49) · [Protocol before training](https://github.com/adecker-web/icp-governance-lab/commit/71f5154646efbd248454d961736b5caba9706a03) · [All six runs frozen before scoring](https://github.com/adecker-web/icp-governance-lab/commit/8134994e45bb6b3e49d4b845828d78f87c9e532f) · [Rebuild](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-rsi49-verify.yml)

**The hybrid caught 1,069 of 1,288 blocked claims within five reports, up from 937.** The version that discarded older examples caught 1,083. Training changed how early the reviewer found a problem. Every policy reached the same correct decision when allowed to finish, given the modeled evidence and at most one false report.

The learner proposes changes to its own ranking code and instructions for generating the next edits. A separate gate accepts or reverses them. The experiment runs for six rounds in the offline SSGI Training Lab. Its narrow search language can order eight checks. It cannot change the verification rules, run arbitrary generated programs, deploy a successor, vote or spend. The base SmolLM2-135M-Instruct weights and seven deployed departments remain frozen. The dashboard replays the experiment. There is no background trainer or change to the 90-day trial.

## What improved

The simulator used 1,536 new filings with 48 new operation descriptions. Of these, 248 met all requirements. The primary denominator is the other 1,288. Each check needs two matching reports. A disagreement requires a third. Under one possible false report, the first two checks always finish within five reports. This is a different task from the 19-answer identification challenge in [Phase 48](../robust48/).

| Policy | Early catches | Rate | All reports in worst case |
|---|---:|---:|---:|
| Fixed order | 707 | 54.9% | 13,716 |
| Initial training failure frequency | 707 | 54.9% | 13,108 |
| Count the two warnings | 927 | 72.0% | 10,992 |
| Starting program with frozen logits | 937 | 72.7% | 10,932 |
| Empirical risk by warning pair | 1,046 | 81.2% | 10,304 |
| **Full hybrid** | **1,069** | **83.0%** | **10,076** |
| Latest batch only | 1,083 | 84.1% | 9,886 |
| Without adaptive task selection | 1,067 | 82.8% | 10,040 |
| Fixed search code with evolving adapter | 1,065 | 82.7% | 9,994 |
| Without recombination | 1,071 | 83.2% | 10,008 |
| Without adapter training | 1,004 | 78.0% | 10,708 |

The hybrid gained 194 early catches and lost 62 relative to the start. Compared with the fitted warning table, it gained 103 and lost 80. The table control was added during development before opening the test. The full model used 856 fewer reports in aggregate than the starting program when each case had one false response. Later discoveries cost time but still block payment. A valid case takes at most 17 reports. If the reviewer runs out of evidence, it must leave the case unresolved.

| Round | Proposed catches on validation | Kept | Catches on final test | Reports on final test |
|---|---:|---|---:|---:|
| Start | 312 | Initial | 937 | 10,932 |
| 1 | 357 | Yes | 1,056 | 10,048 |
| 2 | 363 | Yes | 1,068 | 10,036 |
| 3 | 359 | No | 1,068 | 10,036 |
| 4 | 369 | Yes | 1,069 | 10,076 |
| 5 | 360 | No | 1,069 | 10,076 |
| 6 | 362 | No | 1,069 | 10,076 |

The same 512 validation filings, including 418 blocked ones, guided development and selection. Early development tried one finalist, then five, then added a reward for challenge selection. Every test score above was computed after the final programs were frozen. No checkpoint was chosen by test performance. The gate prioritizes early detection, then lower total reporting cost on a tie. Round 4 gained one early catch on the test while requiring 40 additional reports. Most of the improvement came in round 1. There is no evidence here of continuing acceleration.

### Where the result is weak

- Three categories that never pay under the proposal accounted for 109 of the 132 net additional early catches. For the five potentially payable categories the count rose from 478 to 501 of 712. Blocked principal withdrawals regressed from 88 to 81 of 133. The aggregate gate can miss regressions in individual categories.
- The language and alert model has synthetic structure. Warnings are noisy, class-dependent signals drawn from the simulated fact values. Their usefulness in real applications is unknown. Half the test uses weaker warnings. The hybrid caught 544 of 628 with standard warnings and 525 of 660 with weaker warnings.
- The [exploratory follow-up](diagnose.py) reused the frozen policies and held-out wording with 16 more dossier seeds. Across 24,576 simulated cases, the full hybrid caught 17,230 of 20,557 blocked cases, versus 17,403 with only recent examples and 17,440 without adaptive task selection. These reuse the language bank and training run. They are not independent replications of learning.
- In a second diagnostic, setting only the centered advisory inputs to zero at inference changed 184 orders and yielded 1,070 early catches. The adapter had still trained with those inputs. This does not establish that the departments improved accuracy. All seven share a technical administrator.
- This is a public, internally designed exercise with correlated cases and one training seed. It cannot establish general intelligence, hidden legal ownership, NNS readiness, a reliable advantage for all five components or a safe real-world handover.

## How the loop works

These are bounded, task-specific adaptations of the following research ideas. The implementation runs locally with NumPy, the pinned C++ decoder and Lean 4. It does not require the original authors' training infrastructure.

1. **Verifiable self-play** draws on [Absolute Zero](https://arxiv.org/abs/2505.03335). After 384 initial cases, the proposer creates 192 per round. It chooses 144 solvable failure targets using prior misses, learning progress and a learned reward per target. It samples 48 without a target. The solver earns a hit for finding a failure among its top two checks. Moving the proposed failure into those checks rewards the proposer. The [world generator](world.py) fixes the vocabulary and simulates evidence. The proposer adapts a sampling policy over this grammar.
2. **Replay** draws on [Dream-RSI](https://arxiv.org/abs/2609.14858). The simulator records all eight evidence values once. An alternative ordering can be evaluated exactly off-policy because requests do not change the underlying case. The best historical replay candidate can parent new edits even if it never passed validation. This archive has no authority to replace the incumbent. The recent-only control retains weights and candidate history but scores edits and trains on just the latest 192 records.
3. **Program evolution** draws on the [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954). Each program contains eight small expressions, a token weight and an editor. The editor selects a priority rule, training targets, step size and an operation that changes expressions, copies them or shifts inputs. Its children inherit and mutate those instructions. Only the [allowlisted interpreter](agent.py) executes them. Every order must be a full permutation. No generated Python or shell instructions run.
4. **Bidirectional search** draws on [BES](https://arxiv.org/abs/2605.28814). The backward step splits a blocked conjunction into eight possible witnesses. The forward step evaluates 16 candidates, chooses fragments for each subgoal from correct and wasted probes and recombines them. That child and an additional training continuation compete with the leading three candidates. The [evolution driver](evolve.py) checks all five against the same validation cases before the fixed gate compares its best proposal with the incumbent.
5. **Self-edits and experience distillation** draw on [SEAL](https://arxiv.org/abs/2506.10943) and [SPEE](https://arxiv.org/abs/2608.02139). A program selects training emphasis and step size. The student ranks cases at each step. A teacher constructed from the student's token distribution receives the verified failure mask and the current missed subgoals. Both low-rank factors learn from the difference in those distributions. Successful and failed blocked reviews contribute. Valid cases carry no preference over failure witnesses. Validation chooses the edits. The system uses a finite editor and a privileged teacher, without full-model reinforcement learning or unrestricted self-authored text.

The [decoder](language.cpp) computes eight actual token logits A through H and a 576-dimensional hidden vector. Each of the seven [Lab departments](lab.mjs) returns advisory bits on those same vectors. The adapter applies a rank-four update to the restricted output projection with an extra branch for 512 advisory inputs. There are 4,384 fitted coefficients across both factors. Centering uses only 32 training descriptions. The program adds terms for two warning channels to the adapted scores. It sees no ground-truth operation ID or verified reports when ranking. Quantized parameters and an integer scoring rule support independent reproduction.

The 48 original descriptions yielded 24,576 advisory outputs for fitting and validation. The 48 new descriptions yielded another 24,576 for testing. Every bit matched the independent local arithmetic. The earlier payment regression is separate. The generator assigns the operation and constructs the hidden evidence. It uses the same fixed suffix for each description. Full prompt strings and simulated dossiers are disjoint between splits. Scripts verify this and stop on overlap.

Each learning arm makes 108 proposals in six rounds and uses 1,536 training examples. The full run evaluates 684,288 case presentations in adapter updates, counting repeated visits. The recent-only run uses 124,416 and the frozen adapter uses zero. Inference budgets are matched. Training compute differs, and trajectories diverge when a component changes. The control gaps cannot be attributed to a component alone.

## What is mathematically verified

[Review49.lean](Review49.lean) connects the ticket checks to the [ledger](../formal43/Exit.lean) and the panel checks to the [combined control gate](../robust48/Control.lean). [Facts49.lean](Facts49.lean) independently evaluates the ticket, seven seats and ownership in each synthetic dossier before labels can enter the training run. It reads numerical facts only. Across all six runs and validation it checks 9,728 cases, counting repeats between runs. The subsequent test has 1,536 cases. One owner identifier represents one supplied control group. The reviewer assumes those records, the book and the operation are accurate.

Ten theorems cover the modeled gates, majority rule, cost bounds, complete permutations and validation updates. With at most one error, a disagreement costs at most one extra report across the entire case. Two checks cost at most five. An arbitrary full permutation agrees with the original conjunction and costs at most 17. The deployed replay stops at the first verified failure. [Receipts49.lean](Receipts49.lean) checks all 36 gate decisions given the supplied scores. The aggregate validation objective cannot worsen under the guard. The proof does not constrain test performance.

The [independent replay](../tests/rsi49.mjs) reconstructs 42 policies' case orders from their packed factors and decoder outputs. The [verifier](verify.py) checks all 256 canonical fact masks and 1,276 reachable clean and one-error transcripts. Relabeling the facts covers any fixed permutation. The [test scorer](score.py) also exercises every reachable error location for every frozen checkpoint. The generator, model execution, Python and JavaScript runtimes, real evidence and economic assumptions are outside the Lean proof. Two coordinated false reports can defeat the model.

## Reproduce

Use the [pinned workflow](../../.github/workflows/icp-rsi49-verify.yml) on Linux with Node 24, Python 3.12, GNU C++, NumPy 2.3.5 and Lean 4.19.0.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test49
make verify49
```

After dependencies are installed, the first target runs offline. The second restores the public model files, performs read-only ICP queries, recomputes all six training runs, checks proofs and regression tests, scores the held-out split, runs diagnostics and rebuilds the dashboard. Generated files go into ignored build directories. For optional visual checks use Playwright with Chromium and run `python3 tests/rsi49-live.py` after building. Add `--online` to check the published site.

- [Frozen lineage](frozen.json) records scores, learning work, parent and checkpoint digests, validation candidates, edits and task selection. [One example generation](search4.json) includes the proposal programs and replay records. The other five have identically named files by round.
- [Hybrid checkpoints](hybrid.json) and each control's JSON store the seven programs and both adapter matrices packed as little-endian signed 16-bit values. [All outcomes](all.json), [dashboard evidence](study.json) and [diagnostics](diagnostic.json) include failures and regressions.
- The browser checks the study digest, recalculates the displayed orders from the saved token scores and compares their digests. The full rebuild also verifies the frozen source, the original JSON bytes and the scorer's string-key canonical representation. The live dashboard never runs training or signs an ICP action.
