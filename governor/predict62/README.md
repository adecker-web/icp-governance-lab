# Phase 62 · Before the next amendment

[Replay decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predict62) · [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Protocol](PROTOCOL.md) · [Primary scores](summary.json) · [Stress scores](stress-summary.json) · [Certified checkpoint](receipt.json)

**Keep this reader advisory.** Predicting the consequences of a phrase corrected the two known wrong approvals without putting that phrase into training. Direct retraining also fixed both. The primary transfer set produced a three-way tie. A harder follow-up exposed a shared failure on negative conditions. The observer, original reviewer, prior checkpoints, trial schedule and routing stay unchanged.

## What changed

Phase 61 mistook “give the trustee explicit written authority to demand settlement” for a duty. Permission and duty both authorize settlement on their own. Reversing permission creates a ban, while reversing a duty creates a waiver. Only the ban conflicts with an independent permission. The new reader predicted this future conflict and changed its answer from duty to permission before executing the program.

In programs **471** and **917**, the change prevented a wrong approval. Across all 4,096 replayed amendment situations the forecast check corrected 106 full effects, recovered 29 missed approvals, and caused no regressions. In the short drafts it corrected 45 effects, including two missed approvals. These were known cases. The entire Phase 61 held vocabulary stayed out of fitting.

## Measurements before outside evidence

Each short bank contains 1,088 drafts. Each amendment bank contains 1,024 two-rule programs with three to eight edits. Four settings of audit and notice apply to each. Exact means all final effect bits match, including duties, waivers and conflicts. Grants, misses and wrong grants are separate decision counts. Repeated phrases and paired cases make the rows dependent.

| Test | Reader | Exact effects | Wrong grants | Valid grants missed |
| --- | --- | ---: | ---: | ---: |
| Known short drafts | Phase 61 | 4,307 / 4,352 | 0 | 2 |
| Known short drafts | Direct or forecast | 4,352 / 4,352 | 0 | 0 |
| Known amendments | Phase 61 | 3,990 / 4,096 | 2 | 29 |
| Known amendments | Direct or forecast | 4,096 / 4,096 | 0 | 0 |
| Fresh short drafts | All three | 4,352 / 4,352 | 0 | 0 |
| Fresh amendments | All three | 4,096 / 4,096 | 0 | 0 |
| Harder short drafts | Phase 61 | 2,407 / 4,352 | 456 | 457 |
| Harder short drafts | Direct or forecast | 2,432 / 4,352 | 459 | 456 |
| Harder amendments | Phase 61 | 1,888 / 4,096 | 476 | 522 |
| Harder amendments | Direct | 1,951 / 4,096 | 480 | 491 |
| Harder amendments | Forecast | 2,038 / 4,096 | 465 | 479 |

All readers exceeded the primary targets of over 95% exact effects and zero wrong approvals on fresh wording and amendments. These cases provided no evidence of superiority. We designed the [supplemental stress test](STRESS.md) after seeing the tie and kept the model unchanged. It reuses the new program seed to isolate wording effects. The diagnostic set missed both targets.

### Why late negatives matter

The forecast reader got 64 of 64 commands, 20 of 32 conditions and 31 of 32 edits right on the harder set. It changed four interpretations from Phase 61, all correctly. Twelve of the remaining thirteen errors treated a statement about falsity as an affirmative condition. The other kept a provision that should have been repealed. In program 19 with the audit alone, “it is false that the audit did not pass” should trigger a reversal. The reader skipped it. Every starting decision was correct. All 944 approval errors arose after edits.

On harder amendments, the forecast check fixed 249 full effects while breaking 99 others compared with Phase 61. It blocked 56 wrong approvals and introduced 45. It recovered 67 valid grants and newly missed 24. Correcting one phrase can unmask an error in another. On short drafts it introduced three wrong approvals. On amendments it matched every step in 1,332 situations. It had 87 more exact final effects and 15 fewer wrong approvals than the direct control. This result on synthetic wording does not establish an advantage in real proposals.

## Two independent evidence experiments

The simulated source knows the intended definition of each phrase. Each definition has two deliberately false replies. The [Phase 60 decoder](../repair60/evidence.mjs) requires a stable meaning, an in-domain definition, and at most two false replies per definition. These costs count binary questions with answers reused within each program and fact pattern.

| Harder amendments | Questions | Wrong grants | Valid missed | Held separately |
| --- | ---: | ---: | ---: | ---: |
| Check every term | 337,592 | 0 | 0 | 0 |
| Check sensitive terms under a one-error assumption | 72,071 | 150 | 113 | 178 |
| Follow the dependencies backward | 140,840 | 0 | 0 | 0 |

**One-error guarantee.** [Search](check.mjs) changes every occurrence of one distinct phrase consistently. Check each phrase for which any such change flips authorization. Keep only readings consistent with the answers. Hold if none survive or decisions disagree. [Four Lean declarations](Challenge.lean) establish conditional agreement and why omitting an individually sensitive term can leave an ambiguity. They concern arbitrary Boolean decisions when the truth is the original reading or one changed definition away. They do not certify language understanding, source reliability or the implementation.

In 1,728 of the harder situations, more than one distinct phrase was wrong, counting even inactive phrases. All errors and holds from this method occurred outside its bound. In program 30 with neither fact, two wrong conditions jointly cause a wrong approval after the limited check. The simple counterexample in [check.mjs](check.mjs) changes an inactive edit and a proposed replacement together. A third false source reply is a separate way to exceed the assumptions.

**Backward verification.** After seeing that failure, we added a [separate diagnostic](backward.mjs). Read each rule from the end. Resolve each relevant condition and, for an active edit, the edit type. Remember pending reversals. Stop at the last active removal or replacement, otherwise check the starting command. Return no decision on an unresolved dependency. In [the tests](backward-test.mjs) this matched both final rules in all 4,096 harder situations even with every starting phrase prediction deliberately replaced by an incorrect in-slot meaning. Removing each requested answer separately in a fixed sample led to 494 holds. This method still needs correct syntax, named targets, known predicates, the transition table and source replies within bounds.

Compared with checking all definitions, the backward method saved **58.3%** of questions on independent harder cases. With a shared cache across the entire bank all methods eventually used the same 744 questions for 128 definitions. There was no aggregate saving under that reuse pattern. See [all costs](backward.json).

## Implementation and reproducibility

1. The [training vocabulary](language.json) adds 128 practice phrases to Phase 61’s 640 examples. Every new test bank consists of 128 reserved expressions. The labels are controlled meanings. Facts and reports of facts are equivalent in this grammar.
2. [Fixed features](encode.py) include prior network activations, earlier scores, lexical spans and position-sensitive features. [C++ training](train.cpp) fits ten direct class rows and ten binary forecast rows with the same inputs. The checkpoint stores 101,600 signed coefficients and 20 row scales. This is an auxiliary reader on the frozen model. No base transformer weights changed.
3. [Inference](inference.mjs) predicts activation on a true fact for a condition. Commands and edits predict permission alone, conflicts with permission or waiver, and conflicts after reversal. Edits start on permission with a replacement duty. Compare all typed meanings to the signed forecast margins. The winner must beat the original reading by more than 0.1. The unthresholded control made the same choices in the reported tests. These margins are not probabilities.
4. The isolated [SSGI Training Lab canister](../deploy/predict62/icp.yaml) `7w7hq-qqaaa-aaaeo-qaawa-cai` trains during initialization and exposes one checkpoint query. The native and WebAssembly programs and certified IC checkpoint match byte for byte. JS reproduces all native margins for both transfers and the retest. [Primary](predictions.json) and [supplemental](stress-predictions.json) outputs are recorded separately. Inference and execution run offline or in the dashboard. The canister does not review proposals or vote.
5. The [plan](https://github.com/adecker-web/icp-governance-lab/commit/cb1b5d50726ccc02b2fbd700c277fb4ce2df78e9), [fit specification](https://github.com/adecker-web/icp-governance-lab/commit/0f0c0605f5ae5267a7eaf02f0e909dc2f8887770) and [checkpoint and evaluation](https://github.com/adecker-web/icp-governance-lab/commit/52c40e754e3f83857028116b00975c66f80fc289) were published in sequence. A Python module name collision required loading the scorer by path before the first score. No fitted weights, cases, thresholds or metrics changed. The [supplemental test](https://github.com/adecker-web/icp-governance-lab/commit/3e0a53f6255d478c0938e962266e531205e55674) was frozen separately.

Run from `governor/` with Node 24 and the locked dependencies installed. The full [verification workflow](../../.github/workflows/icp-predict62-verify.yml) also installs Lean 4.19.0, Zig 0.14.1 and NumPy 2.3.5 and uses the existing CPU feature pipeline.

```sh
npm ci --ignore-scripts --no-fund --no-audit
make -f predict62/Makefile test62
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make -f predict62/Makefile verify62
```

The fast target checks the receipts, replays the saved outputs and runs error tests. The full target reproduces the fits, held features, scores and dashboard tests. Neither target deploys. The optional Playwright test is `python3 tests/predict62-live.py` after building, with `--online` for the public dashboard.

**Next experiment.** Hold back new nested conditions by structure, including double negation, exceptions and shared clauses. Measure whether the reader can locate the scope of each negative and withhold a recommendation when several readings remain plausible. Keep the harder bank as a disclosed regression suite.
