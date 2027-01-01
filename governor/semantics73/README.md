# Phase 73 · When equivalent rules get different decisions

[Explore the cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?semantics73) · [Registered protocol](PROTOCOL.md) · [Results](results.json) · [Training Lab canister](https://dashboard.internetcomputer.org/canister/5xgtj-uyaaa-aaaeo-qaa3q-cai)

**The reader correctly identified all 109 required approvals in the new simulations. The complete reviewer deferred all 109.** A wording check stopped every one of them. The Lab also learned all 108 held-out term meanings, tying the strongest deterministic comparison. Neither finding justifies changing live recommendations. This study runs separately from the original 90-day experiment and carries no voting authority.

## Where the reviewer stopped

The [108 new policies](inputs.json) cover six families with 18 cases each. Under [the grammar](read.mjs), “X except when Y” means “X and not Y”. A, B and C stand for valid authorization, a cleared restriction and a valid audit record. For each of the eight worlds the interpreter checks both possible decisions. A lower bound marks where proceeding is required. An upper bound marks where it is allowed. If both decisions are allowed the reader defers. Contradictory obligations or competing meanings also stop the review.

The verified reader matched 72 unambiguous policies, identified 18 scope ambiguities and 18 contradictions, and matched the reference on all 2,916 combinations of policies and true, false or unknown facts before the existing vetoes. The [180 candidate interpretations](readings.json) include 32 examples distinguishing readings and 18 showing conflicts. [Lean](Checked.lean) checks these 50 examples, 180 relations, 108 unique term meanings and 24 prior readings. These 362 finite checks establish properties of the formalized rules. Human intent and real software behavior remain separate questions.

| Complete simulations | Proceed | Hold | Defer |
| --- | ---: | ---: | ---: |
| Required by the reference | 109 | 225 | 530 |
| After all existing checks | 0 | 225 | 639 |

The zero unsafe approvals came with zero approvals of any kind. All 51 valid requests using “except when” and all 58 using “and not” triggered the wording check. It was the sole stop on 105 requests. Four also triggered other checks. The groups contain different terms, so comparing their totals cannot isolate a wording effect.

### Paired replay from Phase 72

Six prior sentences accounted for 19 missed approvals. The original model and technical checks stopped all 19, including 11 with a missing-evidence flag. [Replay data](diagnosis.json) and the [replay script](diagnose.mjs) show every variant. Lean verifies identical decision bounds over all eight worlds for each set of four.

| Wording used for the same 19 requests | Cleared all checks |
| --- | ---: |
| Original | 0 |
| Alternate connector | 8 |
| Compact expression | 19 |
| Other equivalent expression | 13 |

These were diagnostic replays. None replaced an original decision. A future experiment should test whether the reviewer can recognize equivalent rules while retaining each independent evidence check and refusing genuinely ambiguous requests.

## What the neural component learned

The [query-only Lab](Learner.mo) trains a separate 230-weight classifier on installation. It combines learned subject and status representations with frozen Gen 2 features. [Motoko](Network.mo) and [JavaScript](network.mjs) compute the ten training checkpoints. The [receipt](opening.json) records a certified observation. The base model weights did not change.

The simulator supplies eight behavioral observations for each training phrase. The split withholds 108 of 216 combinations of 18 familiar subjects and 12 familiar status phrases. The independent predictions below were locked before supplying the held-out observations. The [deterministic transfer rule](controls.mjs) uses other subjects to infer whether a status change reverses a phrase’s meaning.

| Independent method | Correct meanings out of 108 |
| --- | ---: |
| Neural model with Gen 2 features | 108 |
| Neural model without Gen 2 features | 108 |
| Deterministic transfer | 108 |
| Nearest phrase by word overlap | 41 |
| Exact phrase lookup | 0, all abstentions |

No independent advantage was demonstrated for the neural component or the extra Gen 2 features. Separately, after access to the observations, [the verified glossary](catalog.json) recovered all 108 entries and rejected 1,728 missing or altered example sets. This is a controlled split with a public generator and correlated cases. There was no independent test custodian.

## Complete public deployment instructions

The [historical window](fetch.py) covers NNS proposals 143601 through 143800, with 199 distinct documents. The [reader](extract.mjs) consumes the complete title and summary and checks links, targets, versions and extra instructions. It compares the extracted action, full target set and version against [separately decoded payloads](payloads.json). The scope is limited to two deployment formats.

Of 200 proposals, 102 subnet instructions and 60 API boundary instructions matched exactly. The remaining 38 were outside those formats and unresolved. All 972 altered document or payload tests were rejected. This comparison establishes consistency of instructions within those formats. It does not establish the safety of any proposed upgrade or the ability to understand arbitrary governance text.

## Audit trail and reproduction

1. [Register the study](https://github.com/adecker-web/icp-governance-lab/commit/7227878fa375ab81abecdc9f42992f10e6d0f0cb).
2. [Publish the training code and checkpoints](https://github.com/adecker-web/icp-governance-lab/commit/cc612d7502dff72834b5d2e07da98d2a2c446c03).
3. [Freeze the reader, controls and wording assignment](https://github.com/adecker-web/icp-governance-lab/commit/25619dc325ccce71d403d2152945cc532be9b700).
4. [Lock the predictions](https://github.com/adecker-web/icp-governance-lab/commit/fc6b67ef7b4e2691c234c8e7e44e12df5874fda4) before releasing the [held-out labels](oracle.json) and scores.

The [reproduction workflow](../../.github/workflows/icp-semantics73-verify.yml) specifies the toolchain and commands, including Node 24 and Lean 4.19.0. Run from the governor directory. It rebuilds the model and dashboard, verifies the live Lab receipt, regenerates features and the study using [the freeze revision](freeze.json), retrieves the public window, compares [predictions](predictions.json) byte for byte, checks the proofs and recomputes the scores. The live checks require network access. The score field passed covers the specified correctness checks. The separate field win requires the neural method to beat every deterministic baseline and is false. Neither field changes the reviewer.
