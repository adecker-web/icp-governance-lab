# Phase 60 · Correcting both decisions

[Replay the study](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?repair60) · [Original 90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Test plan](PROTOCOL.md) · [Results](summary.json) · [Predictions](predictions.json) · [Lab checkpoint](receipt.json)

**Keep Phase 60 advisory.** The reader met both targets on new contrastive phrases, then scored 84.1% on less familiar language and authorized settlement incorrectly 122 times. A separate evidence checker corrected both approvals and refusals when a simulated source made at most two mistakes per decision. Real proposals do not come with that source or an assured error bound.

The original reviewer, routing, observer, previous models and trial clock are unchanged. The new [SSGI Training Lab canister](../deploy/repair60/icp.yaml) serves a checkpoint and has no voting, settlement, routing or promotion method.

## What carried over to new drafts?

Each reader gets the same expressions in the same templates under the same four audit and notice settings. An exact situation requires agreement on permission, prohibition, duty and waiver. An exact draft must match in all four settings. A wrong grant authorizes payment when the reference withholds it. A missed grant does the reverse.

| Fresh test | Reader | Phrases / 96 | Exact situations / 4,352 | Exact drafts / 1,088 | Wrong grants | Missed grants | Missed conflicts / 200 | Missed duties / 652 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Contrasts | Phase 59 | 79 | 3,360 (77.2%) | 716 | 239 | 255 | 81 | 120 |
| Contrasts | Phase 60 | 96 | **4,352 (100%)** | 1,088 | 0 | 0 | 0 | 0 |
| Distant wording | Phase 59 | 77 | 2,939 (67.5%) | 602 | 332 | 344 | 90 | 193 |
| Distant wording | Phase 60 | 86 | **3,658 (84.1%)** | 836 | 122 | 166 | 38 | 93 |

The primary contrast test uses matched expressions such as “may perform” and “may not perform.” On distant wording the new reader corrected 912 situations and broke 193 previously exact ones. It prevented 229 of the previous wrong grants and introduced 19. It recovered 229 previously missed grants and missed 51 previously correct ones. Seventeen incorrect approvals involved a conflict. Accuracy in the four distant blocks ranged from 748 to 1,088 of 1,088.

### A closer look at 122 wrong grants

After scoring, we grouped the errors by [which phrases were misread](patterns.mjs). Three phrases appeared in 120 wrong grants. In 98 cases the indicated phrase was the only distinct expression read incorrectly. This concentration reflects reuse of a small vocabulary. The table describes the observed drafts and does not estimate future improvements.

| Phrase in a draft | Intended → predicted | Situations where approval was unwarranted | Wrong grants | As sole misread expression |
|---|---|---:|---:|---:|
| repeal a binding order to initiate | Waive → Require | 90 | 40 | 40 |
| failing proof of the fact that | Unless → If | 135 | 33 | 25 |
| failing verification by the trustees that | Unless → If | 137 | 47 | 33 |

For example, draft 749 reads “After handover, repeal a binding order to initiate settlement.” The intended effect removes the duty to pay. The model read the embedded order as an instruction to pay. This suggests testing whether a future reader can recognize the action being withdrawn and separate it from the withdrawal itself. New tests should use independently written examples and hold out entire families of expressions.

### Earlier tests became practice

The frozen Phase 59 predictions reproduced the archived scores on both older tests. On the former primary test, Phase 60 corrected all 52 mismatched situations including one missed grant. On the former harder test it corrected all 960 mismatches, **including all 109 missed grants and all 233 wrong grants**. Neither set acquired new errors. Every trained control also scored perfectly on both practice sets. This demonstrates recovery of known cases.

### Training choices

| Reader | Contrast correct | Wrong grants | Distant correct | Wrong grants | Distant missed grants |
|---|---:|---:|---:|---:|---:|
| Selected Phase 60 | 4,352 | 0 | 3,658 | 122 | 166 |
| No paired updates | 4,306 | 3 | 3,681 | 86 | 128 |
| Keep earlier scores | 4,352 | 0 | 3,791 | 83 | 165 |
| No additional word features | 4,255 | 0 | 3,775 | 95 | 89 |
| Additional word features alone at inference | 4,256 | 48 | 2,606 | 454 | 605 |
| Earlier practice only | 4,069 | 10 | 3,641 | 72 | 196 |

The control that kept the previous scores had the best distant accuracy (87.1%). Paired updates helped on the primary test and hurt on the second. Additional practice reduced missed grants while increasing incorrect ones on distant wording. The candidate was selected before scoring. No reader met both targets on both fresh tests.

## How correction works

1. [Encode](encode.py) two earlier sets plus 96 additional practice expressions using the frozen transformer and previous adapters. The extractor ran off canister. It checked 147,456 practice and 98,304 fresh advisory bits across seven Lab departments. The 5,601 inputs include 2,048 signed word and word sequence features. During inference the main reader masks the score positions from Phases 57, 58 and 59.
2. Simulate a teacher that knows the authored meaning. Ask about the presence of individual effects or whether a condition activates in a true fact setting. The [288 transcripts](trace.json) contain 1,632 replies with exactly two wrong replies among the first three in each. [Lean](Recovery.lean) checked that each transcript left only its intended interpretation. This is indirect supervision from the reference data. It does not establish that the model discovered the reference policy unaided.
3. [Recover](train.cpp) each target inside the training canister from the transcript, without a direct label in its training batch. The Phase 59 prediction selects initial mistakes for extra practice. Fit a six-class linear readout with updates for incorrect or low-margin readings and pairs of similar phrases with different recovered meanings. Focus the next pass on remaining errors, then continue margin training for ten passes total. The candidate went from 30 errors to zero on practice after the first pass. The underlying transformer stays frozen. Learning occurs at installation, with no online changes during the trial.
4. The [Lab canister](receipt.json) `7ezqj-4aaaa-aaaeo-qaava-cai` trained 33,606 float32 parameters. Of those entries, 22,106 are nonzero. Seventeen score positions per class are masked and some sparse features never activate. [Native and WebAssembly builds](build.py) agree with all 134,424 bytes of the certified checkpoint. The [manifest](manifest.json) records the module, data, practice curves, model digests and proof checks. The [dashboard](../ui/repair60.mjs) verifies the archive digest, runs three sample vectors through an independent [float32 reader](inference.mjs) and recomputes all eight main scores. The [full verifier](receipt.mjs) checks archived Internet Computer certificates separately.

## What two false replies can and cannot change

A decision concerns one claim already earned before a hypothetical end to staking. The exercise reads a draft under fixed facts. It does not change the policy protecting existing claims or judge the merits of a transition. Each of at most two clauses can be silent, permit, forbid, require (also granting permission) or waive. A grant needs permission without a ban or a duty–waiver conflict. Silence and waiver alone do not grant permission.

The [checker](evidence.mjs) asks about one effect of one clause at a time. Repetition is allowed. The unknown explanation stays fixed and the source can lie at most twice across the decision. Keep every explanation with at most two contradictions and answer only when all remaining explanations agree. An incomplete transcript stays on hold. Malformed, extra or out-of-order replies invalidate the transcript. Claims beyond the domain require separate review. The full checker can reach its answer without consulting the reader.

| Goal | One clause | Two clauses | Paths checked with 0–2 errors, both sizes |
|---|---:|---:|---:|
| Authorization alone | 5 | 12 | 1,044 |
| All four combined effects | 11 | 20 | 2,439 |

These are minimum worst-case reply budgets for these questions and the full 5- or 25-state domain. The [C++ search](search.cpp) and [independent JavaScript recurrence](verify.mjs) group candidates by error count. For every state with disagreement they try every separating question and minimize one plus the larger of the two successor costs. A constant question cannot reduce the worst case, since a truthful reply leaves the state unchanged. The [stored policies](plan.json) attain those bounds. The verifier exhausts all reachable placements of zero, one and two false replies for each supported truth. The same method gives 8 replies for a known active instruction and 5 for a conditional link during training.

[Lean](Learn.lean) proves that a supported truth within the error bound survives and that agreement on any chosen property gives its correct value. It checks missing, inconsistent and over-budget examples. The proof covers a mathematical decoder. The minimum budgets come from exhaustive computation. Neither certifies general English, the source, real governance decisions or all application code.

### Cost on the distant test

| Method | Valid grants kept / 1,300 | Wrong grants | Valid grants missed | Situations held | Replies used |
|---|---:|---:|---:|---:|---:|
| Reader alone | 1,134 | 122 | 166 | 0 | 0 |
| Require evidence, none available | 0 | 0 | 1,300 | 4,352 | 0 |
| Check proposed grants only | 1,134 | 0 | 166 | 0 | 8,797 |
| Check both, cap 5 | 608 | 0 | 692 | 2,048 | 21,760 |
| Check both, cap 8 | 916 | 0 | 384 | 480 | 27,424 |
| Check both, cap 12 | 1,300 | 0 | 0 | 0 | 28,268 |

Replies one and three were false whenever requested. Checking both directions used 19,471 additional replies to recover 166 valid grants. With all truthful replies authorization used 23,344. Summing the maximum over allowed error placements for each situation gives 34,928. For all effects the corresponding totals were 33,684 with scheduled errors, 48,828 truthful and 57,532 at worst. Contradictions can consume the error allowance early and shorten a particular path.

**A third false reply can cause a false grant.** For a single prohibition three false reports of permission make the checker approve. Of 2,141 two-clause authorization paths with exactly three wrong replies, 697 granted incorrectly and 648 denied incorrectly. These are exhaustive path counts without assigned probabilities. The guarantee requires a trustworthy enough independent source. A real source might be missing, systematically wrong or unable to determine the effects.

## Scope and reproduction

All examples are synthetic and author-written. Each test uses four blocks of 24 expressions with the [same 272 templates and reference interpreter](../scope57/study.mjs). The four fact settings per draft are related. The syntax, slots and possible meanings are supplied. The outer directive determines the effect, even for nested verbs, and reports are equated to facts. Names, discretion, separate actors and changes over time can matter in actual proposals. A real lack of evidence need not imply a false fact. The expressions were screened for exact normalized matches against the checked practice sets. Related wording remains. The study was unblinded and does not screen pretraining or measure accuracy on live NNS proposals.

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/bd74d2c818df267dbdfd926967a239d1ad69bde8) and [vocabulary, training and question algorithms](https://github.com/adecker-web/icp-governance-lab/commit/c7582da978e1e9ae84c61012e0fb60958682e4f2) were public before fitting. The [weights and scoring rules](https://github.com/adecker-web/icp-governance-lab/commit/338e491e52b3bd0de98d32436ea1b29cd79d4806) were public before fresh extraction. The [results](https://github.com/adecker-web/icp-governance-lab/commit/bc7d126521e5af90b9446d70d9734fa83f6d776d) preceded the descriptive error grouping.

Run from `governor/` with x86-64 Linux, Node 24, g++ with OpenMP, Python, NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1. See the [workflow](../../.github/workflows/icp-repair60-verify.yml), [base license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make -f repair60/Makefile test60
make -f repair60/Makefile verify60
```

The first command after setup checks the stored receipts and results. Full verification restores dependencies, uses anonymous advisory queries, rebuilds the proofs, model and controls, reproduces the tests and checks the dashboard. It performs no deployment. An optional browser test with Playwright and Chromium runs via `python3 tests/repair60-live.py` locally or with `--online` on the public dashboard.
