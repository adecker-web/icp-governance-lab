# Phase 61 · When the order matters

[Replay both wrong approvals](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compose61) · [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Protocol](PROTOCOL.md) · [Scores](summary.json) · [Phrase predictions](predictions.json) · [Certified checkpoint](receipt.json)

**Keep the candidate advisory.** Phase 61 exceeded 95% exact accuracy on both fresh tests. It met the zero-wrong-approval target on the single and paired clauses. Two wrong approvals in the amendment test rule out promotion. The observer, original reviewer, previous models, dates and routing remain unchanged.

## One phrase explains both false approvals

The reader misread one of 128 fresh expressions. It interpreted “give the trustee explicit written authority to demand settlement” as an obligation to pay. The intended rule gives permission. Either reading can authorize payment, so a test of immediate approvals alone can miss this distinction.

In **program 471**, with neither fact true, Cedar starts with permission. In **program 917**, with notice only, the seventh edit gives Amber permission. Both then reverse the instruction. In this controlled language the reversal of permission is a prohibition. The reversal of a duty is a waiver. In each program the mistaken waiver left another permission intact, which led to approval. The intended ban would have created a conflict and blocked payment.

The [dashboard](../ui/compose61.mjs) opens on program 471. Select **Second wrong approval** for program 917, **Checked meanings** to see the simulated evidence result or **Try a reversed pair** to compare programs 515 and 516 by reversing their edit order.

## Wording test

The two readers received the same 96 new command and condition expressions. Each test uses four groups of 24 expressions, the [Phase 57 template generator](../scope57/study.mjs) and all four audit and notice settings per draft. An exact situation matches permission, prohibition, duty and waiver. An exact draft must match in all four settings. False approvals authorize an unwarranted settlement. A missed approval withholds a valid one.

| Reader | Correct phrases / 96 | Exact situations / 4,352 | Entire drafts / 1,088 | Wrong approvals | Valid missed | Conflicts missed / 200 | Duties missed / 652 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Frozen Phase 60 | 91 | 4,118 (94.6%) | 970 | 6 | 5 | 6 | 84 |
| Phase 61 | 95 | **4,307 (99.0%)** | 1,063 | **0** | 2 | 0 | 0 |
| Omit earlier model scores | 95 | 4,307 (99.0%) | 1,063 | 0 | 2 | 0 | 0 |
| Word and character features only | 91 | 4,117 (94.6%) | 973 | 133 | 42 | 30 | 79 |

Phase 61 corrected all six wrong approvals and three of five missed approvals on this fresh set. Both earlier Phase 60 tests became practice. The reader corrected all 122 wrong approvals and recovered all 166 missed approvals from the earlier distant wording test. Both practice sets now match throughout. Their earlier results are preserved in the [Phase 60 study](../repair60/).

## Amendment test

Two named rules govern one earned claim after a hypothetical end to governance staking. Each amendment names a rule, supplies an action and an alternative command and states a condition. The proposal is present even when unused. The executor applies an active amendment to its named rule, leaves the other alone, and continues in document order.

- **Keep** preserves the current effect.
- **Remove** leaves silence, including when the removed rule was an obligation.
- **Reverse** exchanges permission with prohibition and duty with waiver. Silence stays silent.
- **Replace** installs the alternative, even after removal.

A duty includes permission to settle. A waiver does not confer permission. Permission with a prohibition or a duty with a waiver creates a conflict. Only unopposed authorization permits settlement. These semantics are specific to the exercise. No settlement policy changed.

All 1,024 [programs](programs.mjs) were held out of training. Four program families contain 256 programs each, tested under four fact settings. The two vocabulary runs share the abstract programs. Fresh wording uses the 96 new expressions from the wording test plus 32 new edit expressions. Familiar wording uses known primitives assembled in new combinations. Phase 60 lacks an edit interface, so the amendment comparison uses alternative execution and training choices.

| Method | Exact situations / 4,096 | Entire programs / 1,024 | Wrong approvals | Valid missed / 1,626 | Both final rules correct | All steps correct |
|---|---:|---:|---:|---:|---:|---:|
| Familiar wording | 4,096 | 1,024 | 0 | 0 | 4,096 | 4,096 |
| **Phase 61, fresh wording** | **3,990 (97.4%)** | **980** | **2** | **29** | **3,981** | **3,923** |
| Omit earlier model scores | 3,990 | 980 | 2 | 29 | 3,981 | 3,923 |
| Word and character features only | 3,564 | 801 | 220 | 75 | 3,536 | 3,217 |
| Ignore changes | 1,411 | 76 | 606 | 764 | 1,019 | 839 |
| Last applicable edit per rule | 3,323 | 590 | 142 | 218 | 3,220 | 1,927 |
| Execute in reverse | 2,839 | 353 | 270 | 318 | 2,469 | 1,008 |
| Supply reference vocabulary | 4,096 | 1,024 | 0 | 0 | 4,096 | 4,096 |
| Supply verified simulated meanings | 4,096 | 1,024 | 0 | 0 | 4,096 | 4,096 |

Except for the first row, all rows use fresh wording. The last two give the interpreter external information. For the reverse-order control, step comparisons still use the intended forward history. The main reader and the control without earlier scores tied on both tests. The remaining difference from the word-based control includes transformer representations, earlier hidden features and their interaction with the other inputs. The experiment cannot isolate a single cause for that gain.

| Family | Edits per program | Exact situations / 1,024 | Wrong approvals | Missed approvals |
|---|---:|---:|---:|---:|
| Repeated changes to one rule | 3 | 998 | 0 | 6 |
| Interleaved rules | 4 | 989 | 1 | 11 |
| Pairs in opposite orders | 3 | 1,007 | 0 | 10 |
| Long chains | 8 | 996 | 1 | 2 |

For the reversed pairs, 128 pairs × 4 fact settings gave 512 comparisons. The intended combined outcome changed in 170. The reader detected all 170 changes with no spurious changes. It got both outcomes right in 169 of those 170 comparisons. Renaming the two rules preserved every result. Nine situations had the right combined effects despite a wrong final rule. The reader missed two conflicts out of 924, created 29 spurious conflicts and missed none of 862 duties.

## How the system learned

The [SSGI Training Lab canister](../deploy/compose61/icp.yaml) `7dyw5-ryaaa-aaaeo-qaavq-cai` trained at installation. The frozen transformer, previous adapters, the seven advisory departments and the prior reader provide features through [off-canister extraction](encode.py). The new 160 practice expressions and 128 test expressions involved 81,920 and 65,536 department bits respectively. The other 480 practice vectors are reproduced through Phase 60. The final model contains 40,560 float32 coefficients (26,367 nonzero) and 80 recovered transition bytes. Its only public method serves the checkpoint.

1. [Practice data](phrases.py) includes 384 commands, 192 conditional links and 64 edit expressions across five prior sets and the new bank. The teacher simulates a command’s effects or the activation of a link under a true fact. To distinguish the four edits, start from permission and supply a replacement duty. Keeping gives permission, removing gives silence, reversing gives prohibition, replacing gives a duty.
2. The teacher supplies binary [observations](lessons.mjs) for individual meanings and the 80 combinations of four edit types, five current contributions and four alternative commands. Every example contains exactly two false replies. The 720 examples use 4,185 replies in 33 distinct transcript patterns. [Lean](Recovery.lean) checks those patterns and all table entries. The [build](build.py) and tests check their assignments. The C++ trainer receives quantized features, slot types and transcripts, with table position specifying the intervention. It recovers targets and fits a ten-class linear head with a larger margin against mistaken authorizations. The table represents an exhaustive finite set of observed changes.
3. The [parser and executor](reader.mjs) supply the syntax, binding of names, Boolean fact grammar, composition order and combination of effects. The model provides phrase readings and the recovered table. There are no trained examples of multi-edit sequences. A correct program demonstrates the joint system, including engineered structure. The base transformer weights remain unchanged.
4. [Lean](Edits.lean) proves preservation of the other rule, independence of changes to different rules, order dependence of removal and replacement, and reversal properties. The proofs concern the stated algebra. They do not certify the meaning of English phrases. [Tests](../tests/compose61.mjs) compare every step with a separately written reference and check unknown or missing inputs, invalid programs, renaming, interventions and the evidence bound.
5. Native C++, WebAssembly and the [certified checkpoint](receipt.json) agree on all 162,320 bytes. See the [manifest](manifest.json) and [certificate verifier](receipt.mjs). The dashboard checks the archive and model digests, runs three sample vectors and recomputes the main scores. Full verification separately checks the Internet Computer certificates and independently scores all saved evaluation inputs.

## Reusing simulated evidence

The source knows the intended meanings. It must use one stable interpretation per expression in its slot and make at most two incorrect replies **per definition**. We ran the [Phase 60 policies](../repair60/evidence.mjs) once per held expression with exactly two false replies. Checking 64 commands took 384 replies, 32 links took 160, and 32 edits took 200. All 128 meanings were recovered in 744 replies. Reuse gave exact results on both tests. That measurement is separate from independent reading. The earlier per-decision bound has a different unit and source assumption.

If the teacher gives three false replies about “failing receipt of testimony from the auditor that,” a negative link becomes positive. With that one error in the otherwise verified vocabulary, the amendment test produced 61 wrong approvals and 68 missed approvals. Reuse can amplify errors. This counterexample has no assigned probability.

## Limits and replication

The 128 held expressions have 26 reserved multiword markers. The checker excludes exact duplicates and those markers from the checked practice inventories. Individual words, nearby variants and shared syntax remain. Neither the base pretraining corpus nor external drafts have been screened. These tests use related, synthetic, unblinded examples. They treat evidence of a fact as the fact itself. Real proposals may change roles, refer to other documents or depend on missing evidence. A future evaluation should distinguish powers from duties across independent authors and check how each interpretation behaves after later edits.

The public [protocol](https://github.com/adecker-web/icp-governance-lab/commit/c58d6f1dbb3737c65ce5df69828ecf95718d230a) and [phrase families, training code and grammar](https://github.com/adecker-web/icp-governance-lab/commit/7a77cad7813f267f2ab059058c90d7636f4a4cfa) preceded fitting. The [verified checkpoint and scoring procedure](https://github.com/adecker-web/icp-governance-lab/commit/7f69e5c7120d2734465d7fd96165e556e03fb8e5) preceded extraction of the held features. The [results](https://github.com/adecker-web/icp-governance-lab/commit/df7b440dd77066c93e87734b5495120929f8f002) preserve both failures. There was no selection or adjustment using the test results.

Run from `governor/` with x86-64 Linux, Node 24, g++ with OpenMP, Python, NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1. See the [workflow](../../.github/workflows/icp-compose61-verify.yml), [base license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make -f compose61/Makefile test61
make -f compose61/Makefile verify61
```

The first target verifies the archive. Full verification restores dependencies, makes anonymous advisory queries, rebuilds proofs and models, regenerates both tests and exercises the dashboard. It performs no deployment. The optional Playwright and Chromium check is `python3 tests/compose61-live.py` locally or with `--online` for the live site.
