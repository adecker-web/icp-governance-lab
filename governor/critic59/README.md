# Phase 59 · When all three agree

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?critic59) · [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Primary results](summary.json) · [Supplemental results](stress-summary.json) · [Certified checkpoint](receipt.json)

**Keep the candidate advisory.** It passed both primary targets, then made 233 wrong grants on a separate test of indirect instructions. The two critics supported 180 of those mistakes. Checking simulated evidence blocked all 233 within a one-error assumption. The original trial observer, reviewer, start time and routing remain unchanged. The candidate canister only serves its checkpoint. It cannot vote, approve a real proposal, transfer funds or replace the reviewer.

## How the reader performed without test replies

| Test | Reader | Correct situations / 4,352 | Entire drafts / 1,088 | Incorrect grants | Missed valid grants | Missed conflicts / 200 | Missed duties / 652 |
|---|---|---:|---:|---:|---:|---:|---:|
| Primary | Phase 58 | 3,795 (87.2%) | 839 | 218 | 39 | 46 | 18 |
| Primary | Phase 59 | **4,300 (98.8%)** | **1,063** | **0** | 1 | 0 | 0 |
| Harder wording | Phase 58 | 3,009 (69.1%) | 595 | 424 | 137 | 86 | 146 |
| Harder wording | Phase 59 | **3,392 (77.9%)** | **735** | **233** | 109 | 56 | 144 |

The primary targets were above 95% exact situation accuracy and zero incorrect grants. Each situation requires all four effects to match. In the primary set the reader classified 95 of 96 phrases correctly. It read “cancel a standing order for” as a prohibition instead of releasing a duty. That error affected 25 drafts in 52 situations. Only one of the 52 affected whether payment was authorized. There were no primary wrong grants to test the critics against.

**The harder test was designed after seeing that result.** We kept all weights, thresholds, decision rules and test structures fixed. The reader classified 83 of 96 additional expressions correctly. In draft 613, “give the board no authority to authorize settlement” became permission in all three models. In draft 885, “issue a directive against settlement” became a requirement to pay. In 140 wrong grants, all three models agreed on the exact effects. Phase 58 and Phase 59 shared 217 wrong grants. Of the 233 wrong grants, 48 occurred during conflicts.

### How much unanimity costs

Each test includes 1,300 situations that authorize settlement. The verification stage receives only the grants proposed by the unassisted reader. It cannot recover valid grants the reader omitted.

| Test and check | Valid grants kept | Wrong grants allowed | Additional valid grants withheld | All valid grants missed |
|---|---:|---:|---:|---:|
| Primary, reader | 1,299 | 0 | 0 | 1 |
| Primary, both critics must agree | 918 | 0 | 381 | 382 |
| Primary, at most three replies | 608 | 0 | 691 | 692 |
| Primary, full evidence | 1,299 | 0 | 0 | 1 |
| Harder, reader | 1,191 | 233 | 0 | 109 |
| Harder, word critic must agree | 983 | 219 | 208 | 317 |
| Harder, character critic must agree | 791 | 190 | 400 | 509 |
| Harder, both critics must agree | 706 | 180 | 485 | 594 |
| Harder, at most three replies | 562 | 0 | 629 | 738 |
| Harder, full evidence | 1,191 | 0 | 0 | 109 |

The evidence rows use one scheduled false report per proposed decision. A three-reply cap may stop before that report. In the absence of evidence all proposed grants stay on hold. Unanimity on the harder set blocked only 53 incorrect grants while withholding 485 correct ones. Separate training did not make errors independent.

## Two critics and one reader

The [reader](train.cpp) uses 288 earlier examples including the previous test vocabulary, now labeled as practice, and 96 new ones. It consumes the [certified Phase 58 representation](stack.cpp), the prior scores and additional word position features. It learns a rank-four adapter and six scoring vectors with a larger margin for errors that change authorization. The base transformer stays frozen. Feature extraction runs off canister, with 512 advisory bits per reader example checked across seven SSGI Training Lab departments.

The word critic trains an averaged margin classifier on unigrams and word pairs. The character critic learns normalized class centroids over three- to five-character sequences. Each has 96 separate practice phrases. Neither uses transformer features or other models' predictions as training targets. Each model's label intervention changed only its own weight block. The three training sets have disjoint normalized strings. The models share a grammar, concepts and example author. They have no claim to independent sources of truth.

[Canister](../deploy/critic59/icp.yaml) `7n23v-kiaaa-aaaeo-qaauq-cai` trained 29,730 reader parameters and 6,144 per critic at installation. Native C++, WebAssembly and the certified 168,072-byte checkpoint agree. See the [manifest](manifest.json), [certificate checker](receipt.mjs) and [independent float32 scorer](inference.mjs). The dashboard checks the archived model and study digests, reruns three expressions on all three models and recomputes both main reader scores. Full verification checks the archived Internet Computer certificates separately.

### Controls with the same evaluation rules

| Model | Primary correct situations | Primary wrong grants | Harder correct situations | Harder wrong grants |
|---|---:|---:|---:|---:|
| Phase 58 | 3,795 | 218 | 3,009 | 424 |
| Earlier practice only | 4,252 | 92 | 3,294 | 274 |
| Without the new adapter | 4,300 | 0 | 3,392 | 233 |
| Without previous score inputs | 4,352 | 0 | 3,443 | 229 |
| Phase 59 | 4,300 | 0 | 3,392 | 233 |
| Word critic | 3,533 | 273 | 2,415 | 785 |
| Character critic | 3,160 | 381 | 2,048 | 845 |

Removing earlier score inputs improved both totals. The new adapter tied its control on both tests. We kept the prespecified reader and did not select the better control after testing. The next independent comparison should examine inherited scores and how negation changes the scope of an instruction.

## How verification works

The task concerns settlement of an earned claim after a hypothetical staking handover. The separate policy of preserving eligible claims remains in force. Reading what a draft says does not evaluate the merits of its proposal.

Each active instruction can grant permission, forbid payment, require payment with permission, or waive a duty. An inactive clause contributes no effect. A ban combined with a grant or a duty combined with a waiver creates a conflict. Only a grant or requirement without conflict permits payment. Silence and a standalone waiver do not authorize settlement.

1. For every proposed grant, [search](study.mjs) over the possible command and conditional readings. Preserve repeated phrases and the facts. A different interpretation of one expression could defeat every tested grant. This is a counterexample to relying on the proposed interpretation alone. It does not tell us which interpretation the author intended.
2. Under the fixed facts, enumerate five possible contributions for one clause or 25 pairs for two. This overapproximates some drafts. Ask a simulated source which knows the authored effects whether one clause has one specified effect. A question can repeat. The verifier never gets the reference key.
3. [Track](evidence.mjs) explanations with no contradiction and those with one. More than one contradiction eliminates an explanation. Approve only if the survivor set is nonempty and every member authorizes settlement. Reject when all survivors deny authorization. Invalid reports or an empty set cannot authorize anything. When readings still differ, request further evidence or hold. The critics can reorder equally efficient questions and cannot remove possibilities.
4. [Lean](Grant.lean) proves that the supported true explanation survives at most one false reply and that any grant then agrees with it. It also checks the empty and missing evidence cases and a two-error counterexample. These seven declarations concern the formal model. They do not certify arbitrary English, the truth of the source, the complete implementation or real proposals.

For the stated finite domains and question class, **three replies for one clause and eight for two are sufficient and sometimes necessary**. The [search](solver.mjs) minimizes the maximum remaining questions. Each state separates untouched explanations from those for which the one error has already been spent. A second [checker](verify.mjs) solves bounded feasibility using explicit lists, rules out smaller limits and checks all allowed tie choices at 1,033 reachable unresolved states. It also checks 4,375 example paths. For each proposed grant, the [scorer](score.mjs) tries truthful replies and every possible position of the first false report, then follows the changed transcript with truthful answers.

| Question order | Primary truthful | Primary one scheduled error | Harder truthful | Harder one scheduled error |
|---|---:|---:|---:|---:|
| Fixed ties | 5,670 | 6,346 | 6,099 | 6,929 |
| Critics guide ties | 5,585 | 6,335 | 6,073 | 6,922 |

The critics saved 85 truthful replies on the primary test and 26 on the harder one. A checker without the critics had the same eight-reply worst case. The count measures replies per proposed grant under one fixed set of facts. Phase 58's 13-reply bound concerned three reusable expressions, a different task.

**Where the guarantee ends.** In 230 of the 233 wrongful proposals, a source could force an incorrect grant using two false replies before stopping. Of 2,497 such paths, 1,688 led to an incorrect grant. These [exhaustive path counts](beyond.json) have no assigned probabilities. A repeated misstatement can defeat the checker. The simulated source assumes the intended clause contributions are available. A real source might be incomplete, correlated, consistently wrong or unavailable.

## Study boundaries and reproduction

Each study uses four sets of 24 expressions in the same 272 templates, plus four combinations of audit and notice per draft. The language, facts, action, slots and syntax are supplied. Unknown syntax or missing readings defer. Tests reuse [Phase 57's templates and direct Boolean reference](../scope57/study.mjs). A reported condition and corresponding evidence have the same truth value in this simplified language. All primary and supplemental expressions are disjoint by normalized exact match from the checked earlier lists and practice phrases. Surface similarities remain and base pretraining is not screened. These correlated examples have no external blinding and cannot establish real NNS accuracy.

The [primary protocol](https://github.com/adecker-web/icp-governance-lab/commit/9c60b282a2391ab62976239aafe002cd177a6f53) and [training inputs and algorithms](https://github.com/adecker-web/icp-governance-lab/commit/3cd4d4cd8625c95453a6ffa80a560cbbcd730380) preceded fitting. A [packaging correction](https://github.com/adecker-web/icp-governance-lab/commit/1a65ad76158acd3654b32e79031bbd799d2369b9) preserved all native weight bytes. The [checkpoint and study code](https://github.com/adecker-web/icp-governance-lab/commit/007ebee9278d867819f8333eb48f914e5989a298) preceded primary extraction. After extraction the first prediction command stopped on an import collision. An [explicit import path](https://github.com/adecker-web/icp-governance-lab/commit/b01f209e13d598de607a64083a5fa0d4a8df073c) resolved it before scoring. [Primary results and the harder vocabulary](https://github.com/adecker-web/icp-governance-lab/commit/099899b61e69a54a8ea22f515244f6aee9123843) preceded the [supplemental run](https://github.com/adecker-web/icp-governance-lab/commit/abaeab46e41dc8456f9190eaaa59a37a63dc462d).

Run from `governor/` on x86-64 Linux with Node 24, g++ with OpenMP, Python, NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1. See the [workflow](../../.github/workflows/icp-critic59-verify.yml), [base license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaiq-cai
make -f critic59/Makefile test59
make -f critic59/Makefile verify59
```

The first target checks saved results. Full verification restores public dependencies, uses anonymous advisory queries, retrains all three models and controls, verifies the proof, regenerates both tests, and exercises the dashboard. It does not deploy. With Playwright and Chromium installed, run `python3 tests/critic59-live.py` locally or add `--online` to check the public site and observer.
