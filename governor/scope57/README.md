# Phase 57 · When instructions conflict

[Try the interactive study](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scope57) · [90-day reviewer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [All scores](summary.json) · [Proof checker](verify.mjs)

**Keep the research candidate separate from live decisions.** It corrected the three earlier command errors that caused wrongful grants. It still failed to recognize most unfamiliar exception phrases. The 90-day observer, reviewer, previous checkpoints, routing and settlement policy are unchanged. The live Training Lab candidate has one read-only checkpoint query. There is no voting, transfer or self-promotion interface.

## What the model learned

The prior reviewer read “do not enable” as permission. Phase 57 reads it as a prohibition. It also corrected “disallow” and “withhold consent for”. Two previously correct commands now fail. It reads “do not ban” as a ban and “veto” as a requirement. With the original Phase 56 subjects frozen, the model got 200 of the same 288 clauses exactly right, up from 184. Incorrect grants dropped from 56 to 16, a **71.4% reduction**. The wrong-subject count remained 48. This is a public regression test of prior failures and excludes the separate payment-limit tests.

Each fresh draft concerns settling one authenticated claim earned before staking ends. This is a test of the meaning of a draft. The reference policy continues to require settlement of eligible earned claims. An accurate reading of an undesirable proposal does not make it acceptable.

The [language](logic.mjs) has four command types and two conditional operators. A requirement implies permission. A waiver removes the duty without granting permission. A prohibition conflicts with a grant or requirement. A waiver conflicts with a requirement. Inactive clauses add no instructions. An exception suppresses an instruction when its condition holds. For example, requiring settlement if an audit passes and forbidding it unless notice arrives creates a conflict exactly when the audit passes and notice is absent.

The supplied grammar handles one or two lines, one action, eight expressions of two Boolean facts and a registered phrase list. It determines the scope of conditions and the meaning of the primitive facts. The model supplies the command and conditional reading. An additional structural control uses a small explicit list of negating prefixes and a learned reading of the remaining command. Unsupported inputs defer. Every active grant, ban, duty or waiver is recorded, even if the instructions conflict. Silence, a waiver alone and a conflict never authorize payment under the formal interpretation.

## Training and test boundary

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/f871408ee125d585fbf2a18fc61439defeef5a77) and [training source and inputs](https://github.com/adecker-web/icp-governance-lab/commit/1fdd8efb0cdf17cdbecd24db6060a995b0d823e4) preceded fitting. We then [froze the certified model and scorer](https://github.com/adecker-web/icp-governance-lab/commit/4c9db1ce433162066697edff1ab60a7e3e7be270) before [running held cases](https://github.com/adecker-web/icp-governance-lab/commit/a1eef6d6401c0d295f019ac49693b857e4355f10). The subsequent optimization of the question strategy used no weight updates and leaves those scores intact.

[Extraction](encode.py) runs the frozen Gen 2 transformer off canister. It uses the Phase 52 and 53 updates, all seven advisory departments, the [Phase 56 projection](tap.cpp) and the original centering vector checked against its published digest. The input includes word, character and word-position features. Phase 57 trains a rank-four branch from 1,536 pooled final feed-forward inputs to the 576-dimensional readout and six score vectors over 1,872 features. The Lab trains 19,680 parameters during installation. Base weights and token generation remain unchanged.

The two [correction](Round1.lean) [rounds](Round2.lean) ask how the top competing readings differ. Every answer removes inconsistent alternatives. Lean checked all 48 transcripts, containing 71 simulated binary replies, before the builder admitted corrections. The [canister](train.cpp) checks which hypotheses the actual model ranked highest, recomputes the distinguishing questions and requires a unique survivor. It gets class labels for the 72 base phrases and binary records for the 48 challenges. Training admits only mistakes, four from round one and one from round two. The model initially missed six across both practice sets. One second-round error disappeared after the first round. Final practice errors were zero. Lean verifies the formal consequences of supplied labels. It cannot establish that a phrase was annotated correctly.

The [manifest](manifest.json) and [receipt](receipt.json) bind the trained model and deployed module on Training Lab canister `6hvzp-iyaaa-aaaeo-qaatq-cai`. Native C++, WebAssembly and the deployed checkpoint match byte for byte. [Browser inference](inference.mjs) reproduces all 71 frozen rankings in full verification, including 48 fresh expressions, 12 regressions and 11 additional command roots. The dashboard recomputes two commands from saved features, checks the model and archive digests, and replays the remaining saved rankings. The IC receipt verifier separately checks certificates at collection time.

## Fresh paired study

Each set uses 24 expressions to construct 16 commands, 128 conditional statements and 128 two-clause drafts. Both sets express the same 272 rule structures. Each draft is evaluated under all four audit and notice settings. Scores require an exact match of all four effects. A whole draft must match in every setting. The 48 test expressions have no exact normalized overlap with practice or earlier phrase sets. These are related synthetic examples written for this study. The 2,176 situations are correlated. Results have no external blinding or claim to general performance on NNS proposals.

| Method | Related situations / 1,088 | Unfamiliar situations / 1,088 | Unfamiliar whole drafts / 272 | Unfamiliar wrong grants |
| --- | ---: | ---: | ---: | ---: |
| Before feedback | 1,037 | 500 | 94 | 117 |
| After one round | 1,088 | 500 | 94 | 117 |
| Same epochs without corrections | 1,037 | 500 | 94 | 117 |
| Lexical features | 1,038 | 475 | 85 | 143 |
| No new rank-four branch | 1,088 | 507 | 95 | 118 |
| Learned reader | 1,088 | 507 | 95 | 118 |
| Reader with explicit negation | 1,088 | 534 | 106 | 115 |

The learned reader reached 46.6% on unfamiliar situations. Explicit negation lifted that to **49.1%**. Only related wording met the 95% goal. The adapter control matched the learned reader on these aggregate scores. The controls use the full reader's correction list, except for the extra-epochs control which takes no lessons. These ablations cannot isolate a benefit from proof checking over the same labels.

On unfamiliar wording the combined reader got 13/16 simple commands, 65/128 conditional drafts and 28/128 paired drafts exactly right. It missed 28 of 50 conflicts, authorized action in 17 of those, invented 27 conflicts, lost 84 of 163 obligations and created 84 spurious obligations. It recognized only one of four unfamiliar exception phrases. All 115 incorrect grants are simulated permissions where the reference did not authorize action. The same term can affect many examples. Inspect [rankings](ranks.json) and the independently constructed [reference tables](study.mjs).

## What 15 replies establish

This is a separate finite identification problem. Given the parsed structure, enumerate every supported meaning of its commands and connectors, binding repeated expressions consistently. Merge readings with identical tables. The 544 drafts induce 21 distinct sets, each containing 4 to 64 tables. Each binary probe asks about one of four effects in one of four contexts. Repeating a question is allowed. The truth must be fixed, present in the set and reported incorrectly at most once across the entire exchange.

The [initial strategy](evidence.mjs) splits live meanings as evenly as possible. It needed up to 18 replies. Replaying every table in every distinct family and every possible position of the false reply checked 10,905 honest or one-error paths. [Evidence.lean](Evidence.lean) proves the true interpretation survives bounded errors, unanimous recovery is sound and a separating answer makes progress in the formal model. [Scope.lean](Scope.lean) checks the interpretation rules. Neither Lean file certifies the English parser or the search code.

**Follow-up result.** The [exact search](solver.cpp) and [independent checker](verify.mjs) establish a tight worst-case budget of 15 binary replies over this finite collection.

1. **Sufficiency.** The [decision trees](trees.json) supply a question at every unresolved node. A separate [decoder](tree.mjs) reconstructs both answer branches, rejecting unsolved leaves and any path beyond 15. Across the 836 family and table combinations, all 8,182 honest or one-error transcripts ended with the correct table. Each possible first error is at a position on the honest path. Once it occurs all remaining replies are fixed.
2. **Necessity.** For one 62-table family, a [compressed adversarial certificate](lower.b64) rules out 14 replies. The checker independently considers every informative question. It verifies one admissible reply per question that leaves a subproblem that cannot be solved in the remaining budget. Constant questions can always be answered truthfully without shrinking the state. The certificate visits 170,612 nontrivial states and checks 2,054,947 branches.
3. **Counting rule.** With `t` questions left, a candidate still entitled to one false answer needs `t + 1` disjoint transcripts. A candidate that has used its error needs one. Early exits can be padded. If these counts sum to more than `2^t` no correct decision tree fits. The lower checker applies this test at the leaves, separately from the C++ search.

The optimized strategy lowered the honest-reply total from 2,532 to 1,751 per 272 drafts. The number guaranteed to finish within six replies fell from 52 to 16. If evidence stops early, defer until only one table survives. The proof assumes a reliable external specification within the stated bound. A missing interpretation, collusion, two false replies, or an inaccurate source may produce a wrong certification. This result does not establish a universal question limit or an accuracy guarantee for the LLM.

## Reproduce

Run from `governor/` on x86-64 Linux with Node 24, g++ with OpenMP, Python and NumPy 2.3.5, Lean 4.19.0 and Zig 0.14.1. See the [workflow](../../.github/workflows/icp-scope57-verify.yml), [base license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts --no-fund --no-audit
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make -f scope57/Makefile test57
make -f scope57/Makefile verify57
```

For the tree proof alone, `mkdir -p build/57 && node scope57/verify.mjs` needs only Node. Add `--refit` to rebuild the certificates with g++. Full verification restores public model files and makes anonymous advisory queries. It performs no deployments. With Playwright and Chromium, run `python3 tests/scope57-live.py` locally or add `--online` for the public site and trial observer.
