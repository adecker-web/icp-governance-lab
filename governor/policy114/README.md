# Phase 114 · When does the economic case hold?

[Interactive review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy114) · [Isolated SSGI Training Lab](https://dashboard.internetcomputer.org/canister/qq7az-zqaaa-aaaeo-qabqa-cai) · [Phase 113](../policy113/) · [Phase 24 assumptions](../economics/)

**Advisory research.** A language reader locates economic claims. A separate calculator compares alternatives under the same conditions. The challenger searches for a competing choice that beats or ties the initial leader. Neither the language classification nor an illustrative calculation grants permission to act.

## What changes the answer on staking?

We replayed the [certified Phase 24 simulation](../economics/receipt.json) under its original assumptions. This is a secondary analysis of that simulation. It does not update the economic inputs or the public forecast ledger. The objective here is lowest total supply at a chosen year. Governance quality, participant rights, transition readiness, price, demand responses outside the eight modeled cases and holder wealth require additional evidence.

The table compares ending new staking rewards immediately while preserving accrued maturity with continued staking. A positive difference means fewer ICP outstanding after ending rewards. A win requires strictly lower supply than all three other policies, including the two-year phaseout and an immediate maturity payout.

| Model year | Flat-demand difference in ICP | Smallest difference | Largest difference | Scenarios won |
|---|---:|---:|---:|---:|
| 1 | −142,003 | −1,559,906 | 330,632 | 2/8 |
| 5 | 6,285,972 | −803,545 | 8,649,144 | 7/8 |
| 6 | 9,584,287 | 1,076,867 | 12,420,094 | 8/8 |
| 10 | 29,277,238 | 13,602,887 | 34,003,583 | 8/8 |
| 20 | 122,396,282 | 66,021,147 | 131,848,971 | 8/8 |

The most consequential challenge at year five is the case with an assumed annual cost of 2 million XDR for replacement governance. It reverses the flat-demand supply ranking. **Year six is the first year when stopping new rewards immediately has the lowest modeled supply in all eight scenarios for the rest of the twenty-year horizon.** In year twenty, the tightest lead over any of the three competitors is 4,943,644 ICP against a two-year phaseout under the partial attribution assumption. The range is a scenario range without probability weights. Lower supply relative to continued staking can coexist with growing absolute supply.

## Three proposals with missing economic evidence

| NNS motion | Terms and missing evidence | What the reader identified |
|---|---|---|
| [#141307 · SNS separation and fees](https://dashboard.internetcomputer.org/proposal/141307) | A design process with later governance review. Pricing the study needs engineering estimates, project retention effects and a baseline. A transfer of fees between holders creates no new aggregate surplus by itself. | 1 of 10 passages, the request for public cost models. The fee question was labeled an alternative. |
| [#143662 · DOXA safeguards](https://dashboard.internetcomputer.org/proposal/143662) | A non-binding request. A temporary intervention would need independent confirmation of authority and feasibility. No verified loss probability, expected harm avoided or cost of delay is supplied. | 0 of 10 passages. The absence of flags cannot establish that impacts are zero. |
| [#144944 · Gen1 renewals](https://dashboard.internetcomputer.org/proposal/144944) | Nine providers, 288 rewarded mainnet nodes, 24 months and 6,912 rewarded node-months. Rates and realistic replacement costs are needed before making an economic choice. | 3 of 9 passages, including the existing reward rate reference. |

The figures above describe masked, sometimes divided clauses from Phase 113. These are references for review. [The live source check](check-source.py) verifies the counts from the complete motion after checking the filing digest. The [examples](cases.json) use invented whole-ICP-equivalent inputs to demonstrate sensitivity. The competing options and numbers are not amounts supplied by the proposers. All three filings remain unpriced. Phase 113’s procedural recommendations are unchanged.

## How a first choice can fail

The [comparison](stress.mjs) scores no extra action and two named alternatives using incremental present value in ICP-equivalent units. Initial costs are paid now. Gross benefits, operating costs and the value of other work forgone are counted at year-end. The shorter of the horizon and the useful life limits the flows. A delay removes the first year of benefits. Matched outgoing and incoming transfers cancel. Each option is scored in hundredths of an ICP equivalent, truncated toward zero after exact integer discounting.

The initial choice uses the stated amounts at 5% with no delay. Both alternatives face 50%, 100% or 125% of stated benefits, original or 50% higher upfront and operating costs, and zero or one year of delay. Both share the same discount rate of 0%, 5% or 10%. This yields 12 × 12 × 3 = 432 paired scenarios. The challenger has no preferred option and receives the whole payoff matrix. For each choice it finds the smallest lead over its strongest rival and records a scenario witnessing that lead.

Only a unique winner in every row survives. Any tie or loss forces deferral. We also record the choice with the smallest maximum shortfall for diagnostics. That diagnostic cannot override deferral. The grid allows asymmetric shocks and may be conservative. It is neither exhaustive over real outcomes nor a probability model. The challenger is a separate arithmetic check of the initial ranking.

With the example numbers, the initial broader SNS study leads in 194 of 432 comparisons and seeking advice plus a warning leads in 124 of 432 for the swap. For the provider example, no extra project leads in 363 of 432. None survives every comparison. The dashboard displays the strongest counterexample and recalculates on edits.

## Language model evaluation

| Set | Phase 113 | Glossary candidate | Whole-sentence reader | Economic claims found by final reader | Other claims flagged as economic |
|---|---:|---:|---:|---:|---:|
| Prior replay | 13/24 | 24/24 | 23/24 | 4/4 | 0/20 |
| First new set | 48/72 | 48/72 | 53/72 | 12/12 | 7/60 |
| Final check | 32/60 | 40/60 | 46/60 | 9/10 | 4/50 |

The first new test informed the decision to try a second approach. The final 60 sentences were authored after both fits were frozen. All sets are balanced across six policy topics. Labels and examples are authored in this project and have no independent adjudication. These are sentence classification results. They do not measure governance correctness, financial returns or forecasting accuracy. The final reader still missed 14 of 60 and made more false economic flags than Phase 113 on the first new set.

* The same frozen Gen 2 checkpoint encoded the original 60 lessons and [60 additional examples](extra.txt). No voter, tally or proposal outcome enters training.
* The [first candidate](reader.mjs) adds six vocabulary features to Phase 113’s 144 retained coordinates. The scale was selected using leave-one-out training folds. The canister recomputes those centroids at installation.
* The [second encoder](pool.cpp) uses all 576 final coordinates and the mean of the 576-dimensional states of the clause tokens. A [six-output ridge classifier](ridge.py) was fitted off-chain on the 120 examples. Five stratified folds select the ratio of the two representations and regularization, charging one extra error for a missed or spurious economic tag. The deployed Lab runs the quantized readout. It does not fine-tune or run the entire decoder on-chain.
* [Comparison and per-example outputs](comparison.json) include the earlier 24 examples, both new sets, errors by topic and predicted labels for eight historical motions. The glossary baseline and its ablations are [reported separately](evaluation.json). Vocabulary and the old evaluation examples were known during development. The final split is a small internal check.

## Verification and reproduction

The [read-only Lab](policy114.did) certifies the analysis digest, installed centroids and outputs for all twenty years and all three default examples. The browser checks the IC certificate, exact Wasm hash, expected subnet and stored results. Custom scenario checks compare the signed query response with the local calculation. A certificate validates the recorded computation. It cannot establish the truth of assumptions or completeness of the historical scenarios.

[Independent arithmetic](audit.py) reconstructs 640 archived annual supply cells and 28,080 pairs of discounted alternatives using rational cash flows. It checks matching transfer neutrality and the counterexample chosen for every comparison. [Lean](Rules.lean) verifies abstract properties of the selection rule, supply ordering, transfers, and the effect of adding a counterexample. It does not prove the whole implementation, the language interpretation or a real-world outcome.

Use the [toolchain setup](../bounded100/README.md#reproduction) with Node 24, Python 3.11+, NumPy 2.3.5, Motoko and Lean 4.19. From the governor directory run

```sh
npm ci --ignore-scripts
bash policy114/verify.sh
```

Add `--native` to regenerate the sentence representations. Follow the [original weight instructions](../specialist/README.md#public-deployments-and-reproducibility) and run `python3 specialist/pack.py` first with GCC, SSE4.1 and OpenMP available. Compressed vectors are compared by decoded value. Add `--live` to query NNS governance, compare masked input hashes and verify the deployed Lab. Old filings may eventually become unavailable through that endpoint. The options can be combined. No verification script publishes a release, alters the observer or votes.
