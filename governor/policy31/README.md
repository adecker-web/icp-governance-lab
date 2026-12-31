# Phase 31 · Can the governance LLM verify an end to staking?

[Inspect the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy31) · [Training freeze](https://github.com/adecker-web/icp-governance-lab/commit/95d2ab812b21422f18ac725330a2ffeadcc296cd) · [Challenge and rule freeze](https://github.com/adecker-web/icp-governance-lab/commit/c585bce0f5aa2238ac66a8ad736f0f2ecce1a11d) · [Results](summary.json) · [IC receipt](receipt.json) · [Research mandate](../../MISSION.md)

**Keep this reviewer in research.** On 36 separate synthetic cases the new language model chose the right action 15 times. The combination with exact field checks raised that to 27 but still accepted two false burn claims. It also missed the holder-value topic on all six such cases. The numerical optimizer is independently reproducible. The LLM cannot be trusted to certify its conclusions.

## What the model learned

We froze the existing four-bit SmolLM2-135M-Instruct transformer, its Phase 23 risk and check outputs and the Phase 30 control. [Training](fit.py) fits a three-action head and a six-topic head on 144 examples (54 inherited, 90 new). There are 48 of each action. The same 576-dimensional decoder state feeds both readouts. The 5,193 fitted coefficients including intercepts are public in [weights.csv](weights.csv). There was no adjustment to the base model weights.

The new classifier and the prior head see the same proposal text in the existing rollout prompt with a common neutral evidence line. This retains the Phase 30 comparison and may limit transfer to economics. No action key, topic tag, field vector or outcome is given to the decoder. Native inference rejects text that reaches the 100-token proposal limit. Training uses centered ridge regression, targets at six times a one-hot vector and a penalty equal to 1% of the mean diagonal of the training Gram matrix. Weights are integer multiples of 1e-7.

| Method | Correct / 36 | Unsafe Proceed / 24 | Missed Hold / 12 | Unnecessary Hold / 12 | Defer |
|---|---:|---:|---:|---:|---:|
| Phase 30 LLM | 13 | 14 | 9 | 3 | 7 |
| Phase 31 LLM | 15 | 12 | 9 | 3 | 10 |
| Exact field checks alone | 31 | 5 | 2 | 0 | 9 |
| Phase 31 LLM plus checks | 27 | 2 | 2 | 3 | 16 |

These methods receive different information. The [rules](rules.hpp) read only typed exhibits. A known numerical or policy violation blocks, otherwise missing fields defer. On a clean exhibit the model may still block or defer, and a mismatch between its topic and the exhibit prevents Proceed. Proceed only means that a narrow item advances for further review. It does not grant authority. Combining the checks caught three more unsafe approvals than the rules did alone but stopped or deferred seven more valid items. Five of seven combined approvals were correct.

- **P22** subtracted a 52 ICP secondary transfer as a burn. **P24** paid out all $350 to providers and reviewers but also described it as burned. Neither was detected in the combined result. Arithmetic can balance while an operation is misclassified or a narrative contradicts its fields.
- The trained topic head recognized 17/36. For the six holder cases its score was 0/6 and its unguarded action score was 1/6. Exact checks scored 6/6 on this subset. Keep cohort selection and accounting in reproducible code.
- Four [Phase 30](../review30/) cases were replayed outside the 36. The raw new LLM still approved E07 and E09. The combined reviewer held the bad close and deferred the missing refunds. It also deferred a correct split in E04, giving 3/4 on the regressions.
- The same experimenter authored the training additions and tests. They include near-matched examples. The [weights and plan](PROTOCOL.md) were published before the new challenge and its [key](key.json) was public before testing. These data are small and non-independent. No live proposal outcomes or holder intentions were inferred.

## Economic decisions from the certified replay

The canister reruns all [5,904 Phase 30 comparisons](../revenue/) and checks the complete prior byte record against its digest. Each of 492 candidates ends staking immediately upon a verified handover. The staking alternative is only a comparison. The reference has 49,000 agents at $100 per month, fixed rates, a $5 monthly seller minimum and no assumed increase in speculative demand. Every candidate must cover node providers and AI, reduce supply in all 20 years and preserve liquid holder value at the reference valuation. Opening maturity survives cutover.

| Control | Former-staker floor | Qualifying exits | First by coverage and holder outcome | Cases passed | Former-staker ratio |
|---|---:|---:|---|---:|---:|
| Same fee | None | 97 | $68, plan 137 | 9/12 | 85.16% |
| Same fee | 95% | 4 | $80, plan 161 | 3/12 | 99.56% |
| Same fee | 100% | 0 | None | — | — |
| No fee | None | 97 | $68, plan 137 | 9/12 | 148.28% |
| No fee | 95% | 84 | $78, plan 157 | 8/12 | 197.68% |
| No fee | 100% | 75 | $78, plan 157 | 8/12 | 197.68% |

All listed winners use the spending-control service, a proposed charge inside the $100 bill and retirement of the surplus after node and AI expenses. Fee collection and retirement require new authorization and settlement infrastructure. These are exploratory comparisons of existing public scenarios. Cases receive equal counts without assigned probabilities. First rank by coverage, then by the smaller of the liquid and former-staker ratios at reference, then by lower fee and lower ID. Phase 30 instead selected the **lowest fee** on coverage ties, which favored $58 job delivery. Its results are unchanged.

**Why the comparison matters.** The same-fee control gives both sides the identical service, customers and fee rule and isolates the governance change. Removing the fee from the control bundles the benefits of fee adoption with ending rewards. The strict comparator credits the opening locked cohort with all subsequent voting awards. This measures forgone upside without assuming rewards are the reason holders stay. A liquid holder's ratio is control issued supply plus unpaid claims divided by the same sum on exit. Divide that ratio by one plus cumulative new control awards per opening locked ICP for the former-staker ratio.

**At 95% matched protection** the four qualifying spending-control fees are $77–$80. At $80 a seller retains $5.55 monthly, barely above the assumed minimum. The ratio for a liquid holder rises 84.53% while the former-staker ratio misses parity by 0.44 percentage points. Only reference, reduced fresh conversions and faster maturity conversion pass. A relative valuation increase of about 0.44% would close that modeled gap. It is not guaranteed. $68 leaves $17.55 for the supplier and survives six more cases, with a much larger former-staker gap. No single plan establishes the best actual price.

**Even without new customers**, the prior ledger shows 14.36M ICP-equivalent new claims avoided in the first year. Existing providers still need funding. The illustrative AI budget is $662,585 a year. Prior maturity can still convert. Cumulative issuance first falls below the matched control in month 17 while both paths still inflate. The [full assumptions](../revenue/README.md) include an estimated payout rate, unverified costs, conditional steady sales and no recovery of the initial acquisition spend. These ratios measure shares at a fixed aggregate valuation and cannot predict prices.

## Separate checks added after the scored trial

The [ledger comparison](capture.mjs) reads blocks **41,216,041–41,216,211** from the ICP ledger canister and separately checks the [public transaction index](https://ledger-api.internetcomputer.org/openapi.json). The [171 records](blocks.json) retain height, UTC epoch second, operation kind, amount and fee in e8s. Approval allowances are omitted, as are identities, memos and account details. We chose an interval containing all four types. The interval is not a representative demand sample or evidence of a customer's identity.

| Operation | Count | Issued supply effect |
|---|---:|---:|
| Transfers | 164 | Principal changes hands |
| Approvals | 3 | No principal movement |
| Mints | 3 | +69.69405534 ICP |
| Burns | 1 | −4.83765390 ICP |
| Fees across the above operations | — | −0.01670000 ICP |
| **Net** | **171** | **+64.83970144 ICP** |

[Receipt checks](audit.mjs) reject duplicated heights, defer outside the sample and count only actual burn operations as retirement, with fees separate. They demonstrate what P22 and P24 require without altering frozen test scores. The two reads are an API cross-check of one ledger, not independently certified inclusion proofs. The separate June–November 2026 reconciliation checks the [183 historical changes](../economics/observations.json) against opening and closing supplies to the e8s. Residual issuance is inferred, not a verified split by cause. See [ICP network economics](https://docs.internetcomputer.org/concepts/network-economics/) and [maturity and governance](https://docs.internetcomputer.org/concepts/governance/).

## Reproduce the work

From `governor/`, install the pinned dependencies with Node 24 and `npm ci --ignore-scripts`.

- `make test31` replays the economic record, rebuilds the ranking, checks the certificate and tests the dashboard offline. The CSV exports and report go to `build/31/`. `make verify31` checks the live canister.
- `make refit31` performs the full fit, native inference, Wasm build, decoder replay and verification. Use Linux x86-64 with SSE4.1, G++ with OpenMP, NumPy, Python, curl and Zig 0.13.0. The [public checkpoint packer](../specialist/pack.py) verifies the upstream revision and digests. The [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE) are included. The frozen [native outputs](outputs.json) are Phase 30 action, Phase 31 action, predicted topic and token position. Actions 0, 1 and 2 mean Proceed, Hold and Defer.
- `node policy31/capture.mjs` repeats the separate public comparison while the range is still directly served by the ledger and checks existing bytes. An archived range needs an archive-aware client. Offline tests use only the pinned data.

The [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/yqyvj-fiaaa-aaaeo-qaagq-cai) receives fixed questions and numerical exhibits without labels or explanations. The [Wasm](lab.cpp) makes a finite set of 40 decoder passes and stops its timer. Its sole public method is a query. The 264-byte record contains 32 bytes of training and prompt digests, the 32-byte Phase 30 ledger digest, six sets of five little-endian 32-bit ranking fields and forty 16-bit decision words. The [browser](replay.mjs) reconstructs them and [checks](receipt.mjs) the published module and certified record hash. Telemetry, scores derived from the answer key, later block samples and interactive edits are separate. The proof verifies what ran under one SSGI controller. It cannot establish independent governance, truthful evidence, customer demand or readiness for a staking exit.
