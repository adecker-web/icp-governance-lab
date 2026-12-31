# Phase 55 · Learning from questions

[Replay training](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?active55) · [Test plan](PROTOCOL.md) · [Predictions and scores](summary.json) · [Training reproduction](https://github.com/adecker-web/icp-governance-lab/actions/runs/52995817793) · [Evaluation reproduction](https://github.com/adecker-web/icp-governance-lab/actions/runs/52996190718)

**Choosing what to ask helped on related phrases. It failed to improve decisions on more distant language.** With 24 training phrases, accuracy climbed from 75.5% to 85.2% on related expressions, below the predeclared 95% target. The candidate beat 31 of 32 random training runs on that set. On the harder set it repeated every Phase 54 interpretation, scoring 60.2%. The candidate stays outside the 90-day trial.

For example, the new reader correctly treated “has a permitted maximum of” as a cap. It interpreted “is subject to an inclusive ceiling set by” as a minimum. This second error had a large gap between the first and second choices, so the uncertainty policy skipped it. A claim for 101 against a ceiling of 100 would have been approved incorrectly.

## Unassisted results

The [training pool](pool.json) contains 72 phrases. The 72 [related expressions](related.json) deliberately share constructions with the pool. The 36 [more distant expressions](distant.json) test different wording. Every phrase was tested with claims of 99, 100 and 101 against 100. A phrase counts as correct only if the reader matches all three decisions. Decisions within a phrase are correlated.

| Training method | Related rules / 72 | Related decisions / 216 | Distant rules / 36 | Distant decisions / 108 |
| --- | ---: | ---: | ---: | ---: |
| Frozen Phase 54 | 41 | 163 (75.5%) | 14 | 65 (60.2%) |
| Four readers before updates | 41 | 163 (75.5%) | 14 | 65 (60.2%) |
| 6 chosen phrases | 44 | 167 (77.3%) | 14 | 65 (60.2%) |
| 12 chosen phrases | 46 | 172 (79.6%) | 14 | 65 (60.2%) |
| **24 chosen phrases** | **53** | **184 (85.2%)** | **14** | **65 (60.2%)** |
| All 72 in seeded order | 68 | 210 (97.2%) | 14 | 65 (60.2%) |

The active model corrected 12 related phrase readings without changing any previously correct reading into an error. One wrong reading changed to a different wrong reading. The full-pool comparison used 338 replies and still made one unsafe approval on related wording. It is a separate control. Its 97.2% score does not satisfy the 24-phrase goal.

With 24 randomly chosen phrases the 32 runs averaged 175.47 correct related decisions (81.2%, range 167–187) and 65.03 correct distant decisions (60.2%, range 62–67). The active learner beat 31, tied zero and lost one on related phrases. It beat one, tied 29 and lost two on distant phrases. These runs share evaluation cases and are descriptive comparisons. The percentages use a new test design and should be compared within this study.

## How the learner works

1. The [feature extractor](extract.py) runs the frozen Gen 2 decoder and Phase 54 readers in a neutral sentence. The seven SSGI Training Lab departments provided 36,864 training and 55,296 evaluation bits. All matched a local replay. The departments share infrastructure. Only the four readers’ predictions and lexical similarity enter the new model. The underlying transformer weights remain frozen.
2. The [learner](learn.mjs) starts with one vote for each control and three for the Phase 54 paired reader. Similarity uses four copies of every distinct word plus character trigrams, with squared Dice overlap scaled to 1,000. At each round it favors a small gap between the top two scores and less overlap with selected phrases. Gaps are rankings without a probability interpretation.
3. The [question planner](planner.mjs) can ask only whether a claim below, equal to or above the limit passes. It begins with one unit for each rule, one per matching reader and four more for the current model’s choice. The [simulated source](authority.mjs) applies a separate arithmetic predicate. The planner sees the binary replies. The source and the evaluation key share hand-written labels. Neither represents an independent organization or a live on-chain mandate.
4. The [Training Lab optimizer](train.cpp) reconstructs each choice from the unlabeled pool and [24 answer histories](training.json). It accepts a label only if exactly one rule contradicts at most one answer. An ambiguous or inconsistent history blocks training. After each addition the optimizer takes three passes over acquired examples. Each correction moves the correct class ahead of its strongest competitor by a target margin on that example. Later updates can change earlier scores.
5. The new canister `6jxuh-tiaaa-aaaeo-qaasq-cai` trained at initialization on the isolated SSGI Training Lab. It exposes one checkpoint query. Its [receipt](receipt.json) binds the module and all 2,016 checkpoint bytes to that canister at collection. JavaScript, native C++, local WebAssembly and the certified result matched byte for byte. The question search and decoder run outside the canister. The random and full-pool controls use the same local update algorithm.

## Evidence cost and fault tolerance

Each exchange uses a fixed rule from six possible comparisons. Zero or one reply can be wrong **per expression**. Each question has a trusted identity and may be repeated. The optimizer minimizes expected question count subject to guaranteed recovery within six. It gives equal probability to no error and a scheduled flip in each of the six positions. A flip scheduled after stopping has no effect. The same scheduled slot is used when comparing strategies on one expression.

| Experiment | Rules | Observed false replies | Ask three times | Phase 54 | Uniform weights | Model weights |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Training | 24 | 14 | 216 | 123 | 123 | **114** |
| Related review | 24 | 17 | 216 | 122 | 122 | **117** |
| Distant review | 12 | 8 | 108 | 60 | 60 | **58** |

The training exchange saved nine replies (7.3%) compared with the old tree on those same rules. This is an observed saving. A wrong preference can increase the number of replies on a particular path. The six-question worst case is unchanged.

The search enumerates 42 combinations of a law and a planned error slot. One question costs the total weight of all remaining combinations. It then adds the least feasible future cost of both possible answers. A unique rule costs zero to finish. A non-unique rule with no remaining budget is infeasible. The [independent audit](audit.py) uses contradiction counts and remaining schedule multiplicities to recover the same optima on the 60 actual exchanges. The [tests](../tests/active55.mjs) replay 2,940 combinations across 70 distinct priors, interrupting each history to check that incomplete evidence is rejected. Two lies can certify a wrong answer. A dishonest or mistaken source that violates the allowance defeats the guarantee.

## Asking questions after training

The saved model ranks test phrases by the gap between its two highest scores. It questions the least certain third. Replies never update the model. A mixed policy uses the recovered rule when available and otherwise trusts the unverified model. A guarded policy defers every unverified case.

| Test set and policy | Correct | Unsafe approvals | False holds | Deferred |
| --- | ---: | ---: | ---: | ---: |
| Related · unassisted | 184 | 14 | 18 | 0 |
| Related · mixed | 198 | 10 | 8 | 0 |
| Related · guarded | 72 | 0 | 0 | 144 |
| Distant · unassisted | 65 | 21 | 22 | 0 |
| Distant · mixed | 77 | 15 | 16 | 0 |
| Distant · guarded | 36 | 0 | 0 | 72 |

Verification found 11 of 19 related misreadings, versus 6.84 on average at random. It found 7 of 22 distant errors, versus 7.84 at random. **Zero unsafe approvals required deferring 216 of 324 decisions** in the guarded experiment. Uncertainty alone was a poor indicator of mistakes on distant language.

The predeclared comparison holds the number of labels constant. Random training averaged 111.91 replies versus 114 for active training. A separate [equal-reply analysis](diagnostics.json) stops each random run at the same reply budget and discards any unfinished final answer history. The 31 wins on related phrases persisted. Random review found an average of 7.09 related errors in 117 replies and 7.38 distant errors in 58 replies. This exploratory check did not change the model, splits or primary score.

## Verification and limits

The [test plan](https://github.com/adecker-web/icp-governance-lab/commit/121b23bdfcf0b735dbd74318ed841ca23c91df2f) preceded the [algorithm and phrase freeze](https://github.com/adecker-web/icp-governance-lab/commit/c4a6c0eebcb9b9af2dc92f6d8af1d53d69eeed00). That commit supplies the [seed](SEED). The [checkpoint and scorer](https://github.com/adecker-web/icp-governance-lab/commit/f74953cc1e45cc3cdbed681e15b30994f3e044bf) were published before test predictions. The 180 expressions are distinct from one another and the Phase 54 sets after normalization. The texts and keys were public, hand-written and not externally blinded. The experiment covers a single comparison in a fixed sentence. It cannot establish understanding of unrestricted proposals or the safety of delegating governance.

[Lean 4](Evidence55.lean) checks 15 declarations about unique recovery, deferral, recursive cost arithmetic and margin updates. The [audit record](bounds.json) reports their dependencies and the finite checks. The proofs assume a correct label family and fault budget. They do not verify the English labels, the production code or the neural model.

Run from `governor/` on x86-64 Linux with Node 24, Python 3, NumPy 2.3.5, GNU C++ with OpenMP, Zig 0.14.1 and Lean 4.19.0.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
npm ci --ignore-scripts --no-audit --no-fund
make -f active55/Makefile test55
make -f active55/Makefile refit55
make -f active55/Makefile verify55
```

`test55` uses the archive to reconstruct the model, controls and results. `refit55` restores public inputs and checks native and Wasm training against the certificate. `verify55` recomputes the held predictions, runs both audits and exercises the dashboard. Full runs use anonymous read-only queries. With Playwright and Chromium available, run `python3 tests/active55-live.py` after building the dashboard. Add `--online` to check the public release.
