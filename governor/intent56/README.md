# Phase 56 · Testing the staking handover

[Open the interactive study](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?intent56) · [90-day experiment](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Test plan](PROTOCOL.md) · [All scores](summary.json)

**Keep the candidate advisory.** Its English reader scored 82.8% on related wording and 49.5% on unfamiliar wording. Both missed the 95% target. The original reviewer, its clock, the observer and the trial router remain separate. No canister here has a vote, transfer endpoint or promotion command.

## What changes for the end of staking

A policy can stop all new voting rewards, preserve the accounting identities for every ticket sequence and leave every old claim unpaid. [Settlement56.lean](Settlement56.lean) proves this for a hypothetical freeze using the [Phase 43 abstract ledger](../formal43/Exit.lean). For a valid unused ticket with positive amount at most the outstanding balance, the intended transition reduces what is due and increases what was issued. The frozen transition changes neither. This is a property of a presented, authenticated claim. It says nothing about when a ticket arrives or whether the network eventually processes it.

The reference requires principal release, conversion of accrued maturity, separate nICP and cICP redemptions, and eligible invoices for node operators and AI reviewers. It forbids new voting rewards and unilateral cap increases. In the abstract ledger the two invoice types share one cash and budget check. Ownership, payment authorization, backing and policy choices are inputs. The study does not change any ICP or liquid staking protocol.

The cross-check tries every permit, block and missing state for these eight duties. Only the chosen reference passes all 6,561 combinations. Each of the other 6,560 has a concrete one-unit example or an omitted rule. Of 256 fully specified policies, **63** block both forbidden actions while denying one or more required actions. This count follows from the six independent positive obligations. All 256 patterns of omissions from the intended policy are included. The policy test checks a supplied specification. It cannot establish that the specification is socially or economically correct.

## Six upgrades

| Upgrade | Implementation and limit |
| --- | --- |
| Automatic formalization | [Compiler and evaluator](logic.mjs) parse controlled English into typed handover instructions or three-cell comparison masks. The grammar provides the slots. The learned reader supplies their meaning. Unsupported or conflicting clauses fail closed. |
| Contrastive semantic training | [Training loop](train.cpp) aligns each reading with another admitted paraphrase and penalizes a small margin to the nearest alternative. The unpaired arm removes both terms. |
| Hyperbolic representations | The learned 16-dimensional projection maps text inside a Poincaré ball. Fixed prototypes encode related actions, paired obligations and families of comparisons. This is a small supplied hierarchy. The flat control uses squared Euclidean distance with the same coordinates and training schedule. |
| Generated counterexamples | The learner searches for the first ticket class, permission bit or order cell distinguishing two readings. The policy checker produces a one-unit ticket. Comparator witnesses try 0, 1 and 2 against 1. |
| Specification completeness | [Audit](logic.mjs) separates omissions, blocked valid duties and forbidden grants. Checking only the prohibitions accepts the freeze. The model can defer on a missing or conflicting instruction. |
| Proof-driven recursive learning | [Builder](build.py) generates [23 first-round proofs](Round1.lean) and [8 second-round proofs](Round2.lean). Lean checks each first distinguishing cell before correction. The deployed optimizer checks the model's actual prior reading and recomputes the cell before learning. The second round uses the updated model. |

## Training and verification

The isolated SSGI Training Lab canister `6au73-faaaa-aaaeo-qaata-cai` is on subnet `oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae`. It trains during initialization, certifies the checkpoint digest and exposes only the `checkpoint` query. [The receipt](receipt.json) contains two IC certificates and the 136,192 model bytes. [The manifest](manifest.json) binds the module, centered input features, model, correction trace, phrase list and comparison arms. [The receipt verifier](receipt.mjs) checks the saved module and certified data against the IC root key at the recorded time. This verifies correspondence to a binary. The labels and merits of a proposal need separate review.

The frozen Gen 2 SmolLM2-135M-Instruct stack includes the Phase 52 and 53 updates. [Extraction](extract.py) runs the transformer off canister and verifies 512 advisory bits per phrase against seven Training Lab departments. It centers the pooled final feed-forward inputs and prior normalized readouts using just the 128 initial phrases. It supplies the grammar slot, 1,536 pooled gates, 576 prior hidden features, 512 hashed lexical features and 512 advisory bits. The current low-rank branch maps the centered gates to an additive term at the scaled, pooled hidden readout. The task adapter leaves the base weights and token generation unchanged. The 8,448 adapter and 25,600 semantic projection parameters are jointly trained on the Lab. Native C++, WebAssembly and deployed checkpoint bytes agree. [Browser inference](inference.mjs) reproduces all 96 held readings during verification. The dashboard replays two from [stored features](example.json) and uses [saved results](predictions.json) for the rest.

The initial fit uses eight epochs over eight training phrases per meaning. Each of two follow-up rounds adds mistakes from 64 correction phrases and trains for four epochs over the base and all admitted phrases. Across rounds 31 proofs cover 27 unique phrases. Errors on this reused practice set went from 23 to 8 to 8. The challenger annotator supplies the intended meanings. Lean proves differences under those annotations. It cannot prove the English itself, and the optimizer does not run a Lean kernel on chain. Four negative tests alter a prior reading or a cell in either round. The optimizer rejects each change. See the [trace](trace.json).

## Fresh test results

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/6c5eb8b0a2c95823e78ed1c36b79933dc3487426) and [trainer and phrase lists](https://github.com/adecker-web/icp-governance-lab/commit/e8cd452fbe26d6cca9c89c3998527ee425a55520) preceded fitting. The [checkpoint and evaluator](https://github.com/adecker-web/icp-governance-lab/commit/bbfeec6d8ce4fa1c7c1a46399bc6d013f0b0138d) preceded held inference. There was no tuning on held results. The 96 synthetic test phrases have no exact normalized overlap with the 192 training and correction phrases or 432 expressions in the previous two studies. They are public, manually labeled and share constructions. No external blinding, random-seed replication or real proposal evaluation was performed.

Each set has six verbs crossed with 24 action subjects and 18 comparisons tested below, at and above a limit. A wrong subject leaves the intended ticket without an instruction. It counts as a deferral. An incorrect approval here means permission where the **given clause** requires denial, even when that clause itself would fail the policy audit. Shared words cause correlated errors. For instance “do not enable” causes 24 incorrect approvals in the related set. These decisions are not 396 independent proposals.

| Measure | Related | Unfamiliar |
| --- | ---: | ---: |
| Phrases exactly right | 43/48 | 27/48 |
| Complete clauses exactly right | 120/144 | 64/144 |
| Phase 55 boundary decisions on the same inputs | 50/54 | 31/54 |
| Phase 56 boundary decisions | 44/54 | 34/54 |
| Unassisted decisions correct | 164/198 | 98/198 |
| Incorrect approvals / false holds / deferrals | 28 / 6 / 0 | 43 / 9 / 48 |
| Correct with separate rule / deferred | 162 / 36 | 85 / 113 |
| Unintended approvals on separate wrong-action probes | 0/1,008 | 40/1,008 |
| Full drafts exactly translated including mutations | 34/51 | 0/51 |
| Valid full drafts passed | 2/3 | 0/3 |
| Flawed full drafts passed | 0/48 | 0/48 |

**Evidence cost.** Requiring exact agreement with a correct, author-supplied formal reference resolved 247 of 396 decisions, all correctly, and deferred 149. This is an answer-key control. Access to that reference alone would suffice for these synthetic decisions. When the formal reference is missing, the checked path defers. Phases 55 and 56 agreed on two incorrect comparisons, one per set. A shared mistake cannot substitute for independent evidence.

The separate wrong-action tests probe all seven other ticket types for each clause. Of 2,016 probes the model incorrectly permitted 40, explicitly blocked 8 and left the rest unspecified. Each full-draft test starts with three intended proposals per set, flips each duty in turn, and separately removes each duty. Repeated or conflicting actions made 49 of 51 unfamiliar drafts invalid. Zero false passes with no accepted unfamiliar valid draft is insufficient for operation.

| Training condition | Related correct / 198 | Unfamiliar correct / 198 | Incorrect approvals / 396 |
| --- | ---: | ---: | ---: |
| All upgrades | 164 | 98 | 71 |
| Before feedback | 137 | 85 | 59 |
| After one round | 140 | 91 | 73 |
| Same epochs with no corrections | 162 | 87 | 73 |
| Euclidean distance | 166 | 98 | 70 |
| Without the contrastive terms | 166 | 102 | 72 |
| Without the new adapter | 166 | 98 | 70 |
| Lexical features alone | 165 | 75 | 66 |

The full model got 13 more decisions right than extra epochs alone. The control had fewer examples per epoch, so this does not isolate a benefit from proof checking over the same labels. The flat, unpaired, frozen and lexical controls replay the full model's admissions to hold the lesson list fixed. Removing contrastive terms increased correct decisions by six and added one wrong approval. The new rank-four branch and the curved geometry showed no independent gain here. Phase 55 supported only comparisons. On the identical 108 boundary cases it had 81 correct to Phase 56's 78. Avoid comparing unrelated headline percentages across phases.

## Reproduce

Run in `governor/` on x86-64 Linux with Node 24, g++ with OpenMP, Python with NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1 on PATH. The [public workflow](../../.github/workflows/icp-intent56-verify.yml) installs pinned dependencies. Full evaluation restores the public transformer and uses anonymous queries. It makes no deployments.

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make -f intent56/Makefile test56
make -f intent56/Makefile verify56
```

The short target verifies archived receipts, scores and cases. The full target regenerates features, Lean files, the controlled fits, Wasm, all held predictions and the UI. With Playwright and Chromium installed, run `python3 tests/intent56-live.py` for responsive layout and interactions, adding `--online` for deployed assets and the observer. The dashboard uses a locally stored digest to detect archive mismatches. Verification of certificates is separate. See [the frozen model license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).
