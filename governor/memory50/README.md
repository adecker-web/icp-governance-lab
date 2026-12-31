# Phase 50 · What should a governance reviewer remember?

[Interactive results](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?memory50) · [Protocol published before training](https://github.com/adecker-web/icp-governance-lab/commit/87d941e69c21c80526fc3580ec74a1088271185c) · [Policies and scoring code published before testing](https://github.com/adecker-web/icp-governance-lab/commit/d3a7c53632b24ff8c25631a37be3cbb8583222d4) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-memory50-verify.yml)

**Adaptive memory caught 16 more blocked claims early than the final Phase 49 model. Uniform replay caught nine more than adaptive memory in the primary run.** The largest gain came from supplying a reliable operation type to a fixed rule. The same rule with the learner caught exactly as many early. The evidence does not establish a systematic advantage for learned memory or justify switching the live reviewer.

## What received the updates?

The [Phase 49 hybrid](../rsi49/) supplied the starting ranking program and trained output adapter. We kept the underlying SmolLM2-135M-Instruct parameters fixed so every comparison started with the same language representations. In the SSGI Training Lab, the learner can change its memory preferences, its ranking instructions and a rank-four adapter. The adapter adds a learned correction to eight output scores using 576 hidden features and 512 advisory bits. The primary run accepted five warning adjustments and one adapter edit. Compared with the starting version, **1,827 of the 4,384 adapter values changed**. Round six had the same number of early catches as round five on the new test and used 16 more reports.

Seven deployed Training Lab departments answered read-only queries. All 24,576 advisory outputs for the 48 fresh descriptions matched the locally reconstructed classifiers. They share one controller. This is offline training using those inputs. The dashboard replays recorded versions. The original 90-day observer, live model, balances and decision authority are unchanged. There is no background training or automatic deployment.

## New test

We generated 6,144 new synthetic dossiers using 48 new descriptions, split evenly between ordinary and weakened warnings. Each method saw the same cases. Of these, 997 passed all eight checks and **5,147 required a block**. An early catch is a block within five reports. Two matching reports settle a check, and a disagreement triggers a third. With at most one false response the reviewer can always finish two checks in that budget. A complete review takes at most 17 reports. Every completed decision agreed with the simulated facts.

| Final policy | Early catches | Rate | Newly early | No longer early | Reports |
|---|---:|---:|---:|---:|---:|
| Phase 49 baseline | 4,252 | 82.61% | 0 | 0 | 40,254 |
| **Adaptive memory** | **4,268** | **82.92%** | **26** | **10** | **40,170** |
| Latest batch | 4,273 | 83.02% | 29 | 8 | 40,090 |
| Uniform replay | 4,277 | 83.10% | 30 | 5 | 40,044 |
| Fixed priority for misses | 4,264 | 82.84% | 23 | 11 | 40,170 |
| Adaptive, aggregate-only gate | 4,304 | 83.62% | 260 | 208 | 39,780 |
| Fixed rule with trusted type | 4,489 | 87.22% | 237 | 0 | 37,944 |
| Adaptive with trusted type | 4,489 | 87.22% | 237 | 0 | 37,942 |

These are primary-stream results. The last two rows use additional information. All gains and losses refer to individual cases compared with Phase 49 on this same test. Reports count one false answer per case, including valid filings. A higher early count measures review efficiency. It does not measure better final verdicts.

| Blocked operation | Cases | Phase 49 early | Adaptive early | Change | Fixed rule with trusted type |
|---|---:|---:|---:|---:|---:|
| Principal withdrawal | 535 | 376 | 376 | 0 | 413 |
| Maturity conversion | 557 | 428 | 430 | +2 | 446 |
| nICP redemption | 570 | 379 | 382 | +3 | 427 |
| cICP redemption | 579 | 387 | 391 | +4 | 422 |
| Service invoice | 602 | 426 | 424 | −2 | 477 |
| New voting reward | 768 | 761 | 764 | +3 | 768 |
| Higher limit | 768 | 768 | 768 | 0 | 768 |
| Read-only request presented for payment | 768 | 727 | 733 | +6 | 768 |

The primary policy preserved the number of early principal blocks on the new test. This does not recover the full loss observed in Phase 49. On that older test, now used for validation, the count rose from 81 to 82 of 133. On the new test two fewer invoices were blocked early. The aggregate-only control lost 22 early invoice blocks and 17 early read-only blocks despite a higher overall score.

| Early catches by training stream | Adaptive | Latest batch | Uniform | Priority | Aggregate only | Adaptive with trusted type |
|---|---:|---:|---:|---:|---:|---:|
| 50100, primary | 4,268 | 4,273 | 4,277 | 4,264 | 4,304 | 4,489 |
| 50200 | 4,274 | 4,269 | 4,273 | 4,261 | 4,265 | 4,489 |
| 50300 | 4,268 | 4,272 | 4,259 | 4,259 | 4,303 | 4,489 |

The streams vary training examples while sharing a single test. They are correlated comparisons. We did not choose a winner on the test. The protocol and scoring code were public, so these deterministic cases are reproducible and lack external blinding. Performance on real proposals and larger models remains unknown.

## Learning and validation

1. Each stream starts with 384 cases. In each of six rounds, 192 new cases arrive. The active pool keeps 384 and permanently evicts 192. The first 192 retained examples train the round's candidates. Only the active pool is available in later rounds. The case IDs in each [training record](50100-adaptive.json) are 1,536-bit little-endian membership sets. A null weights field inherits the prior adapter.
2. [Retention](retain.py) tries four rankings based on recency, random order, missed or forgotten failures, and rare combinations of type and failure mask. For each ranking it trains a temporary adapter for two steps and measures it on 96 fresh training-only probes. Credit decays by one quarter each round and changes with relative reward. Weighted round robin selects examples without replacement. The adaptive and aggregate-only runs each spend 24 extra temporary fits, 48 gradient steps and 576 probe cases per stream. The fixed controls get the same arrivals and candidate budgets but skip the temporary fits.
3. [Search](run.py) tests 48 proposals per round. Options include edits to the prior program, recombination, changes to the adapter and calibration of individual warning pairs. An exploratory pass with only the first 20 proposals failed to advance the primary policy. We added smaller edits during development before publishing the frozen programs and scoring the new test. Validation informed development. The criteria in the [protocol](PROTOCOL.md) stayed fixed.
4. The primary gate checks each of eight responsibilities separately on 1,024 development cases and the 1,536 published Phase 49 test cases. These two sets influence selection and stay out of the memory and gradient updates. Each set must preserve its counts and incur no extra reports. There must be a strict overall gain in early catches or, on a tie, lower cost. A full verdict error disqualifies an update. The comparison arm removes the separate count and cost requirements.
5. Across the two validation sets the primary run went from 1,801 to 1,811 early catches and from 16,816 to 16,704 reports. [Lean checked 72 guarded transitions and 43 vetoes](Decisions50.lean). The vetoes cover higher-scoring proposals rejected by the guard. Of those, 38 would have hurt a category and 19 would have increased cost on at least one set. Fourteen did both. The 18 aggregate-only transitions are comparison data.

## What the proof covers

[Guard50.lean](Guard50.lean) proves preservation of the two validation score vectors across any number of accepted generations. The proof concerns the supplied scores. It cannot guarantee that an unseen distribution will preserve them. A counterexample explains the difficulty. If a check moves beyond a deadline, it could be the only failure in an unconstrained case.

The separate [order safeguard](protect.py) assumes an independently authenticated operation type. For eligible transfers the permission check must pass. The spending-limit check must also pass except on service invoices. These checks can give up their position as long as every possible failure keeps its position or moves earlier. For ineligible payment requests permission must fail, so it goes first. No check disappears. Lean proves that every previously met failure deadline is preserved for orders satisfying these constraints. The Python and JavaScript implementations check the constraints separately. With no trusted type the safeguard retains the prior order.

The simulator supplies the type from the dossier. Only the secondary comparison receives it. A model guess, a phrase, or an unverified client tag cannot supply that assurance in production. The two protected methods have the same early count. The adaptive version saved only two additional reports in the primary stream. A useful next experiment would independently establish the operation type from a verifiable request and test missing, conflicting and mislabeled inputs.

The [scorer](score50.py) rejects overlap between training, validation and fresh test dossiers. Lean recomputes all eight facts on 8,896 training and validation dossiers and all 6,144 new dossiers. The error verifier exercises 1,276 canonical clean and single-error paths. It also replays 319,324 transcripts across the primary baseline, six checkpoints and final protected order. The proof excludes model execution, the generator, real evidence quality, hidden common ownership and two coordinated false answers.

## Reproduce

Follow the [pinned workflow](../../.github/workflows/icp-memory50-verify.yml) with GNU C++, Node 24, Python 3.12, NumPy 2.3.5 and Lean 4.19.0 on Linux.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test50
make verify50
```

The first target is offline after dependency installation. The second restores the decoder, queries the existing Lab, retrains all fifteen runs and compares the resulting files byte for byte. It checks [source and policy digests](freeze.json), proofs and the [test archive](test.json). The [independent replay](../tests/memory50.mjs) reconstructs the integer adapter scores and rankings for all 90 checkpoints. The [memory tests](../tests/memory50-checks.py) check evictions and all 40,320 prior orders per operation with reversed proposals. The [browser replay](review.mjs) verifies the published test digest, primary scores, costs and order digests. For optional browser tests run `python3 tests/memory50-live.py` with Playwright and Chromium, or add `--online` for the published site.
