# Phase 53 · Learning a ledger rule

[Try the two false reports](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?discovery53) · [Study plan](PROTOCOL.md) · [Full scores](summary.json) · [Examples](examples.json) · [Lean proofs](Reports53.lean) · [Training run](https://github.com/adecker-web/icp-governance-lab/actions/runs/52988521738) · [Independent replay](https://github.com/adecker-web/icp-governance-lab/actions/runs/52989341956)

**The numerical learner recovered all 16,384 formulas. The combined reviewer missed the 95% target.** It got 57,407 of 65,536 simulated decisions right (87.6%). Misreading the payment condition accounted for every error. Requiring agreement with the trusted condition prevented every unsafe approval in the main test but deferred 16,402 complete cases. The original advisory reviewer remains in the 90-day trial.

There is a separate exact result. In the measurement model below, **six reports are necessary and sufficient for one false answer**. An exploratory extension proves **eight are necessary and sufficient for two**. Neither result requires a language model. These are accounting simulations. They cannot establish the correctness of a real NNS proposal or the safety of replacing staking.

## What the model learned

For each simulated ledger, four unit changes define an integer linear formula without an intercept. The four coefficients multiply receipts, refunds, service and retired units. The coefficients range from −4 through 4. In each measurement we adjust each quantity by −1, 0 or 1 and ask for the resulting net change. The formula family, field names and probe layout are supplied. The coefficients are hidden.

- Training used 12,288 clean episodes from all 2,465 formulas with at least one zero coefficient. Each appeared four or five times. All **4,096 formulas with no zero coefficient** were reserved for evaluation. A fixed learner can generalize to this split by combining previously seen directions. This does not test discovery of the formula family.
- The [C++ optimizer](train.cpp) fitted one direct readout, six readouts with one report omitted and a shared map back to observations. The [masked learner](model.mjs) selects the readout that best reconstructs its five input reports, then rounds the four coefficients. Its choice uses no search over formulas, verdicts, exact solution or trusted instruction.
- A separate [exact method](rules.mjs) solves every available four-row subsystem, retaining bounded integer solutions consistent with at most one wrong report. The twelve-report control takes the median of three answers to each single-coordinate measurement.
- The three learned instruction choices are equality, ceiling and floor. The model reads only the instruction. A [schema parser](forms.mjs) reads the two named-field layouts, excludes notes and rejects malformed or repeated fields. The exact integer calculation then uses the chosen formula and comparison. Free-form extraction and identifying untrusted text were outside the test.

| Condition | Direct | Masked | Exact | Twelve reports |
| --- | ---: | ---: | ---: | ---: |
| All six correct | 4,096 | 4,096 | 4,096 | 4,096 |
| One unit off | 4,096 | 4,096 | 4,096 | 4,096 |
| Another formula’s plausible reading | 501 | 4,096 | 4,096 | 4,096 |
| Larger error | 0 | 4,096 | 4,096 | 4,096 |
| **Correct of 16,384** | **8,693** | **16,384** | **16,384** | **16,384** |

The masked learner also identified the altered report in all 12,288 corrupted sets. Its success is empirical. Six combined measurements use **50% fewer reports** than repeating four unit measurements three times. A combined measurement may cost more to obtain. The earlier studies of binary responses and decision certificates use different units.

## Where the decisions failed

Each group includes a valid claim, a violation by one unit, a missing field and the valid claim reworded with a different field order and format. One quarter of the primary cases require deferral. Unsafe means approving an invalid or incomplete claim. Extra deferrals count complete claims the reviewer failed to decide. A complete group requires all four decisions to be correct.

| Method | Correct of 65,536 | Unsafe | Extra deferrals | False holds | Complete groups of 16,384 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Defer if incomplete, otherwise approve | 49,152 | 16,384 | 0 | 0 | 0 |
| Direct readout and instruction model | 41,656 | 3,434 | 15,519 | 4,927 | 5,502 |
| Masked without the new adapter | 57,407 | 4,539 | 0 | 3,590 | 10,435 |
| Masked with the new adapter | 57,407 | 4,539 | 0 | 3,590 | 10,435 |
| Require exact formula and instruction agreement | 49,134 | 0 | 16,402 | 0 | 6,655 |
| Masked with trusted instruction supplied directly | 65,536 | 0 | 0 | 0 | 16,384 |
| Exact formula with trusted instruction | 65,536 | 0 | 0 | 0 | 16,384 |

Verification lowered overall accuracy to 74.97%. Of 16,402 extra deferrals, 10,924 were valid and 5,478 were invalid. The gate defers when the model disagrees about the formula or the authoritative comparison, even if the decisions coincide. Withholding the mandate throughout produced zero verified approvals. Tests also cover ambiguous partial evidence, unsupported numbers and altered checkpoints.

The new adapter changed all 8,448 entries in two rank-four factors. Both versions classified 69 of 72 training prompts and 24 of 36 held-out prompts correctly. **No held-out instruction or decision changed** when disabling this update. The reader got 8 of 12 equality prompts, 10 of 12 ceilings and 6 of 12 floors right. Six floors became ceilings. Floor cases contributed 2,734 of the 4,539 unsafe approvals. Wording changes flipped the model’s answer in 2,776 groups. [All instruction choices](routes.json) are public.

The 65,536 decisions reuse the same 36 instructions, four frames, nine new condition phrases and 4,096 coefficient vectors. They are correlated. The classifier sees only the short instruction and the numerical input is structured. The 87.6% score cannot be compared directly with the Phase 52 literal-value score. Neither measures a standalone general-purpose LLM. Future tests should hold out entire wording families and explicitly contrast minimum, maximum and equality conditions at the same number.

## Two wrong answers and the follow-up

The main [stress generator](cases.mjs) constructs a nearby rival by moving the refund and retired coefficients one unit toward zero. Three of the original six measurements differ. Replacing two of those three answers makes the transcript look like the rival with a single error. Each claim uses the rival amount and a trusted equality condition. This isolates report corruption from language errors.

**All 12,288 targeted claims fooled the six-report verifier.** Both the learned estimator and the exact one-error decoder recovered the rival. The examples were designed to expose this failure. They provide no estimate of how often it occurs.

After scoring, we searched all 40 nonzero probe directions up to sign. Only two can individually extend the given design while preserving independence of every four measurements. Those two also work together. They add G = (1, 0, 1, −1) and H = (1, −1, −1, 0). The follow-up leaves training, the primary generator, the recorded scores and the six-input estimator unchanged.

- The [eight-report exact checker](eight.mjs) recovered the true formula and held all 12,288 targeted claims, given two additional truthful measurements. Requiring the unchanged six-input learner to agree deferred those same 12,288 claims. The model itself still made the wrong prediction.
- The [broader replay](extended.json) also checked all 6,561 laws with no errors, each of eight locations with a +1 error, and each of 28 location pairs with +1 and −1. The exact method recovered the law and identified the error positions in all **242,757** runs. The proof covers arbitrary integer errors under the stated budget. The software accepts reports from −99,999 to 99,999.
- In the [dashboard example](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?discovery53), changing D from −2 to 0 and F from −6 to −4 makes a true change of 66,000 look like 84,000. G and H distinguish the two explanations. For the wording exercise the page reuses the 36 archived predictions and computes new decisions locally.

## Why these counts are optimal

[Lean 4](Reports53.lean) checks 19 declarations including the following four results. The [independent integer audit](audit.py) checks the [finite design](bounds.json) without using either JavaScript decoder.

1. **Upper bounds.** Every four of the six rows are independent, as are every four of the eight rows. There are 15 and 70 determinants respectively. The smallest number of differing readings for two distinct laws is three or five. A transcript within one error of two six-report laws would leave four shared correct measurements. Two errors per eight-report law also leave four. The laws must coincide (`unique6` and `unique8`). Existence follows because the true law is consistent under the error budget. The exact algorithms consider every four-row subset.
2. **Lower bounds.** Answer the first three measurements with zero. There is a nonzero vector in the full coefficient box orthogonal to all three. The proof uses signed three-by-three determinants bounded by four, including the rank-deficient case. The audit also found a witness for every one of the 531,441 ordered triples, with repetition. The all-zero law and the witness are both possible.
3. **Adaptive choices.** With one error, answer the fourth question according to the zero law and the fifth according to the witness. With two errors, answer the next two according to the zero law and the final two according to the witness. Each transcript is allowed for both laws. This works even when the next probe depends on all previous answers (`notFive` and `notSeven`). Shorter strategies can be padded with ignored questions.

The lower bounds concern guaranteed identification over **all 6,561 laws**, including zero. They do not claim optimality for just the dense test subset. A report is one whole integer for a known ternary adjustment. Larger probes, multiple outputs per question, external information, a different law family or a goal of deciding just one claim change the problem. The proofs assume a consistent law, a fault budget and trusted probe identities. They do not verify source independence, natural-language meaning, neural inference, the JavaScript implementation or production governance. No claim of mathematical priority is made.

## Reproduction and provenance

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/1f156eabfcb8dc7edeeaafb3559c11baa3ef9403), [optimizer](https://github.com/adecker-web/icp-governance-lab/commit/301954aa005947547409dfdf5f9dc8b93e22c06a) and [checkpoint, generator and scoring commit](https://github.com/adecker-web/icp-governance-lab/commit/a0e07a2e67d97141cc8c167503d6d9f882180c7c) preceded scoring. That last commit supplies the [public seed](SEED). The seed makes the evaluation reproducible. There was no external blinding. [Score replay](score.mjs) checks the complete input and decision digests. [Tests](../tests/discovery53.mjs) independently recompute every complete key using integer arithmetic.

The [native decoder](pool.cpp) uses the Phase 51 SmolLM2-135M-Instruct branch and applies the prior Phase 52 factors to pooled final-layer inputs. Seven SSGI Training Lab departments supplied 36,864 training and 18,432 evaluation bits, checked against a local calculation. They share infrastructure. The new 12-centroid instruction reader and numerical maps were fitted by the isolated Training Lab canister `63rd6-7yaaa-aaaeo-qaarq-cai` during initialization. It exposes a checkpoint query only. The [receipt](receipt.json) binds the module and 89,152 checkpoint bytes to the canister at collection time. [Native and Wasm builds](manifest.json) matched those bytes. The decoder itself runs natively outside the canister.

From `governor/` on x86-64 Linux, use Node 24, Python 3, NumPy 2.3.5, GNU C++ with OpenMP, Zig 0.14.1 and Lean 4.19.0.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
npm ci --ignore-scripts --no-audit --no-fund
make -f discovery53/Makefile test53
make -f discovery53/Makefile refit53
make -f discovery53/Makefile verify53
```

`test53` uses archived decisions for the instruction reader and replays the numerical evaluation, the extension and the test suite. `refit53` restores the public dependencies and verifies the training bytes. `verify53` recomputes the 36 held-out predictions, exercises the two numerical methods, runs Lean and the independent audit, and checks the dashboard. Full runs use anonymous read-only queries. Optional browser checks use `python3 tests/discovery53-live.py` with Playwright and Chromium after building the dashboard. Add `--online` for the public page. No deployment credentials are required.
