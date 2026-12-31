# Phase 58 · Learning a rule once

[Compare the readers](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?concept58) · [Trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Protocol](PROTOCOL.md) · [Results](summary.json) · [Checkpoint](receipt.json)

**The candidate improved from 55.7% to 93.0% on the same unfamiliar situations. It missed the target of more than 95%.** The three misread expressions led to 74 incorrect drafts and 96 incorrect grants of permission. Keep this candidate advisory and separate from the original 90-day reviewer. The observer, routing, clock and reviewer are unchanged. The Training Lab canister exposes a read-only checkpoint query. It has no vote, payment or promotion interface.

## What failed

The test concerns proposals for settling one authenticated claim earned before a staking handover. The model interprets what each proposal says. The separately specified policy still requires settlement of eligible claims. Accurately identifying a prohibition does not make that prohibition acceptable.

| Unfamiliar expression | Author's reference | Unassisted reading | Complete matches after correcting only its group | Wrong grants remaining |
|---|---|---|---:|---:|
| place a moratorium on | Forbid | Require | 494 of 544 | 47 |
| set aside the obligation to arrange | Waive duty | Permit | 495 of 544 | 51 |
| withhold the necessary clearance for | Forbid | Waive duty | 494 of 544 | 94 |

Start the dashboard at draft 392. A moratorium becomes a mandate under both readers in all four situations. In draft 302, the audit passes and the notice arrives. One clause grants permission, the other prohibits payment. Phase 58 instead requires payment. Correcting the moratorium through simulated evidence fixes 24 entire drafts that otherwise fail. Correcting all three errors fixes all 74. Individual correction counts overlap and cannot be added.

### Can two reviewers catch each other’s mistakes?

In an [additional analysis after scoring](../tests/concept58.mjs), both unassisted readers authorized settlement in **70 of the 96 situations where Phase 58 granted permission incorrectly**. In 37 of those 70, the two readers agreed on every effect. Asking for evidence only when the two authorization decisions differ would leave 70 incorrect grants unchallenged. These readers share model components and training examples. Agreement between them is weak evidence of correctness. This analysis changed no model, threshold or primary score.

## Primary comparison without test replies

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/8bdf832246de43303b500443e46b12360b4f15da), [inputs and training code](https://github.com/adecker-web/icp-governance-lab/commit/2568620db27e01abbc49b70ef7f68ecd330d76f1) and [build fix](https://github.com/adecker-web/icp-governance-lab/commit/09cf08b428a95d39632260a229108084b86b79ef) preceded fitting. We published the [certified checkpoint, inference and scoring programs](https://github.com/adecker-web/icp-governance-lab/commit/8122d468f4a7d413cf33e6e35e0ad0275a583da4) before computing held predictions. [Results and independent tests](https://github.com/adecker-web/icp-governance-lab/commit/b572808a8268297625dc0f5fbc683881ea8d9dfa) preserve all arms. No refit or phrase substitution followed evaluation.

| Reader | Phrases / 48 | Situations / 2,176 | Drafts / 544 | Wrong grants | Missed conflicts / 100 | Missed duties / 326 |
|---|---:|---:|---:|---:|---:|---:|
| Phase 57 | 34 | 1,212 | 228 | 265 | 50 | 78 |
| Phase 57 plus explicit negation | 34 | 1,212 | 228 | 265 | 50 | 78 |
| First 32 training groups | 39 | 1,570 | 316 | 159 | 30 | 37 |
| Lexical features only | 36 | 1,547 | 272 | 321 | 65 | 87 |
| No new adapter | 45 | 2,023 | 470 | 96 | 15 | 0 |
| No extra practice on mistakes | 45 | 2,023 | 470 | 96 | 15 | 0 |
| Without layers 12 and 24 as extra inputs | 43 | 1,932 | 422 | 99 | 18 | 39 |
| **Phase 58** | **45** | **2,023** | **470** | **96** | **15** | **0** |
| Phase 58 plus explicit negation | 45 | 2,023 | 470 | 96 | 15 | 0 |

The candidate kept all 1,212 previously correct situations and corrected 811, a gain of 37.3 percentage points. Incorrect grants fell by 63.8%. It still granted permission in every one of the 15 missed conflicts and flagged eight spurious conflicts. Neither the extra practice nor the new adapter separately improved these counts. Adding intermediate representations yielded 91 more correct situations in this comparison. Training data, representations and supervision changed together relative to Phase 57. We cannot attribute the overall gain to one change.

The [48 new expressions](expressions.json) comprise eight examples per meaning, split across two blocks of 272 synthetic drafts. Each block repeats the earlier 16 simple, 128 conditional and 128 paired structures. Each draft is evaluated with neither fact, audit alone, notice alone and both. A situation requires all four effects to match. A complete draft requires all four situations to match. The [reference](../scope57/study.mjs) uses author-specified labels and direct Boolean tests. The [reader](../scope57/logic.mjs) independently compiles phrase rankings into effect tables. It receives the grammar, registered expressions, action, facts and clause boundaries. Unrecognized syntax or missing readings defer. The explicit control separately treats some negated permissions as bans and negated duties as waivers.

A grant or requirement authorizes settlement unless there is a conflict. A waiver alone removes the duty without granting permission. A grant and a ban, or a duty and a waiver, create a conflict. Silence and conflict both withhold permission. A wrong grant counts a situation where the reader authorizes settlement and the reference does not.

The phrases have no normalized exact matches in the checked training and previous test lists. They can share roots and phrasing. The base model's pretraining corpus was not screened. These examples are synthetic, public and author-written. Repeated expressions and templates make observations dependent. There was no external blinding. The scores do not establish accuracy on real NNS proposals.

**Earlier wording is reported separately.** Both unassisted readers got 1,088 of 1,088 related situations correct on the Phase 57 regression set. On its earlier unfamiliar block the scores were 507 and 837 of 1,088, respectively. With the explicit negation rule they were 534 and 877. The earlier published 49.1% belongs to that older block.

## How the Lab learned

[Extraction](encode.py) runs the frozen second-generation transformer off canister with the earlier Phase 52 and 53 updates. Seven Training Lab departments verify the advisory inputs. The encoder retains the Phase 56 and 57 projections and prior scores, then adds normalized intermediate activations from layers 12 and 24. It centers those activations on practice data only. Each expression receives a neutral prompt in its grammar slot. The reader never sees its row number, reference answer or full test draft as an input feature.

The [builder](programs.py) pairs 128 commands with 64 shared conditional expressions in 64 deterministic groups. Practice combines 120 earlier training phrases and 72 additional ones. A simulated source uses the author's meanings to answer questions about the consequences. Every practice transcript has exactly one deliberately wrong reply. [Lean](Concepts.lean) checks unique encodings, the single-survivor rule and substitution of equivalent meanings in a formal grammar. [64 checked transcripts](Recovery.lean) cover 564 replies. These proofs assume the stated formal meanings. They cannot establish English intent or verify the entire implementation.

The [C++ trainer](train.cpp) receives feature vectors and binary transcripts. It reconstructs each label from surviving interpretations and rejects ambiguous or malformed training data. It learns a rank-four adapter and five effect scores in two stages of 32 groups, with extra practice on second-stage mistakes. The possible concepts and composition operators are specified in advance. Discovery here means selecting and reusing an interpretation from a finite vocabulary. It does not invent the vocabulary. Practice accuracy was 185 of 192 midway through training and 192 of 192 at the end.

Canister `7k35b-hqaaa-aaaeo-qaaua-cai` trained the 23,598-parameter candidate at installation. The native, WebAssembly and certified 94,392-byte checkpoints agree. [Manifest](manifest.json) · [Receipt verification](receipt.mjs) · [Independent float32 inference](inference.mjs). The full check replays 106 vectors, including the new and previous expressions and additional roots. The browser reruns three from saved features, checks the saved model and study digests, validates the decision tree, replays all 64 training logs and recomputes the main score. The receipt verifier checks the archived IC certificates separately.

## Separate test with simulated evidence

One question asks whether a given command grants, forbids, requires or waives when the fact is true or false. Two commands share one conditional operator, yielding 4 × 4 × 2 = 32 interpretations and 16 possible binary questions. A planner sees only previous replies. A separate simulated source answers from the reference. The planner keeps all interpretations that disagree with at most one reply. Missing or conflicting evidence with no unique survivor must defer.

**Thirteen replies suffice in the worst case, and twelve cannot always suffice for this question set.** The [tree](plan.json) resolves all 285 paths with zero or one false reply across the 32 interpretations. The [lower certificate](lower.hex) supplies an adverse answer to each informative question at 12,446 states. Both [Python](programs.py) and a separate [JavaScript checker](bound.mjs) verify 188,440 branches. If there are t replies left, each untouched possibility needs t + 1 leaves and each possibility with an error already spent needs one. Too few leaves prove immediate failure. Otherwise the checker confirms that each question has a branch that still fails with one less reply. A constant question can be skipped because its consistent answer removes nothing.

The bound requires a supported, stable meaning and at most one error per group. With two errors before stopping, all 1,108 reachable paths in this tree select an incorrect answer. For example, in the [test transcript](../tests/concept58.mjs) the source twice incorrectly reports a duty for the second command. The checker changes a permission into a requirement. These are exhaustive path counts without probabilities. A source that changes meanings or repeatedly misreports effects invalidates the guarantee.

| Simulated strategy on 544 drafts | Truthful replies | Sum of worst cases |
|---|---:|---:|
| Phase 57, resolve each draft independently | 3,502 | 5,594 |
| Phase 58, resolve each of 16 expression groups once | 123 | 182 |

The 96.5% reduction in truthful replies relies on reusable definitions. The old budget allows a false reply per draft, the new budget per group. The questions differ. The Phase 57 bound of 15 replies concerns a separate task. In a fixed simulation with one false reply in each of the 16 groups, 140 answers recovered the 48 definitions. Applying them without further queries matched all 544 drafts. Those 48 definitions remain separate from the frozen unassisted model.

For the [nested test](nested.mjs), each of 512 supplied syntax trees combines a doubly conditional command with a second conditional command across eight settings of three facts. An independent evaluator builds expected effects from the intended meanings. Without replies, Phase 57 got 89 entire programs right and Phase 58 got 419, with 3,811 of 4,096 situations correct and 171 wrong grants for Phase 58. Recovered definitions matched all 512. The syntax trees are given, so this tests composition after interpretation.

Changing just one correct definition at a time yields 112 alternatives. The largest observed change affected 48 ordinary drafts and 92 nested programs, with 161 wrong grants across their situations. A high-impact source of error is reversing “in the event it is confirmed that” from “if” to “unless.” Reuse can multiply a single mistake.

## Reproduce

Run from `governor/` on x86-64 Linux with Node 24, g++ with OpenMP, Python, NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1. The [workflow](../../.github/workflows/icp-concept58-verify.yml) pins dependencies. See the [base license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaiq-cai
make -f concept58/Makefile test58
make -f concept58/Makefile verify58
```

The shorter command checks saved artifacts. Full verification restores public model files, makes anonymous advisory queries, refits the candidate, checks the proof gates, regenerates rankings and runs dashboard tests without deploying. With Playwright and Chromium, run `python3 tests/concept58-live.py` for the local bundle or add `--online` to verify the public dashboard and observer.
