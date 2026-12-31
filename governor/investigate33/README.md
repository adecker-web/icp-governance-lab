# Phase 33 · Investigating claims and proposing a staking exit

**Correction for provider costs and Mission 70**

[Review the correction](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?cashflow) · [Data, source and replay](../cashflow/)

The earlier provider estimate missed the NNS exchange-rate floor. With the full provider budget restored and the Mission 70 reward curve, the best tested former-staker outcome is 96.30% of the staking benchmark at year 20. The original signed study remains available for comparison. The audit also checks 817 Cloud Engine settlement entries against the cycles ledger.

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?investigate33) · [Frozen protocol](PROTOCOL.md) · [Scores and scenarios](summary.json) · [Certified result](receipt.json) · [Stopped attempt](first-receipt.json)

The SSGI Training Lab tested a narrow assignment for the governance LLM. Identify the quantity in a claim, check it against a specified ledger interval and choose a policy objective only after the premise is confirmed. The trained reviewer has no ballot, wallet, authority over rewards or power to submit an NNS proposal. Its recommendations require independent review.

## Findings

| Out of 36 new cases | Result |
| --- | ---: |
| Correct quantity, Phase 32 → Phase 33 | 29 → 31 |
| Correct finding, Phase 32 → Phase 33 on the same cases | 30 → 32 |
| Correct response, raw and guarded | 28 each |
| Correct quantity, finding and response together | 27 |
| False confirmations or false rejections | 0 |
| Inconclusive, including four avoidable deferrals | 10 |
| Pricing proposals issued on a false or unsupported premise | 0 of 21 |
| Requested objective chosen on a valid premise | 9 of 15 |

Of 15 correct amounts the reviewer confirmed 13. Of 15 wrong amounts it contradicted 13. It deferred all five unsupported interpretations and one incomplete interval. Four of the valid claims produced a recommendation for the wrong goal, and two were deferred. For example, I01 and I02 both ask about burn principal. The reviewer abstained on both, despite the evidence being sufficient. See [questions](cases.json), [key](key.json), [predictions](outputs.json) and [scorer](score.mjs). The four known Phase 32 mistakes passed all three steps on retest and are excluded from the 36. These paired claims and overlapping windows are a small challenge set. They cannot establish a real-world error rate or autonomous readiness.

## What was trained

The [pre-evaluation commit](https://github.com/adecker-web/icp-governance-lab/commit/c659ccde3d2cd41a3a04c1195bce352ce7a337ae) published the training procedure, [weights](weights.csv), test prompts, answer key, decision rules and historical ledger anchor. The base four-bit SmolLM2-135M-Instruct decoder stayed frozen. [Training](fit.py) fitted two linear classifiers on 576-dimensional states from [254 labeled examples](train.json) based on the first 480 ledger entries reused from Phase 32. Features were centered, with ridge penalty 1% of the mean Gram diagonal. Each coefficient including intercept is stored at a scale of ten million.

1. The first classifier reads only the claim wording. It selects explicit burn principal, gross mints, transferred principal, fees, signed net issuance or insufficient scope. A field mismatch or incomplete range defers the claim.
2. Exact integer arithmetic checks the declared amount across every cited block. Net issuance equals mints less explicit burn principal and fees. A payment does not reveal the buyer's motives. The test includes no positive explicit burn in the new interval.
3. The second classifier sees the policy request and computed finding. It selects correction, more evidence, minimum fee for annual deflation, minimum for both groups to reach parity or maximum benefit for the weaker group. A guard blocks pricing on unconfirmed premises. The search computes specific terms. A valid premise does not validate the economic assumptions or guarantee the right objective.

## On-chain evidence and limitation

The direct retrieval step in the preregistered protocol remains unresolved. The [first worker](https://dashboard.internetcomputer.org/canister/y62yb-6yaaa-aaaeo-qaahq-cai) stopped after three rejected requests to the ICP ledger. Its [signed result](first-receipt.json) contains zero decisions. The record does not identify the cause. This failure is preserved separately.

The [second worker](https://dashboard.internetcomputer.org/canister/2dhwj-nqaaa-aaaeo-qaaia-cai) used a staged snapshot. The [SDK verifier](ledger.mjs) checks the historical IC certificate and downloads the encoded ledger records. [Packaging](wire.mjs) supplies those bytes to a separate read-only deployment. On ICP the [decoder](chain.hpp) rechecks the 897 blocks from 41,215,735 to 41,216,631, the 896 internal links, terminal hash and normalized records against pinned inputs. The worker performs inference, arithmetic and the policy search on-chain. The external SDK handles certificate verification. No ongoing direct ledger feed is claimed.

The new test uses 266 heights from 41,216,366 through 41,216,631. They contain 60.62187310 ICP minted, zero explicit burn principal and 0.02640000 ICP in fees, giving **+60.59547310 ICP** of net issuance. No inference about an annual trend or mint recipient follows from that window. The four retests use just their original two citations each. The [second API check](capture.mjs) compares each timestamp, operation, principal and fee. The [receipt verifier](receipt.mjs) checks the release hash and certified decision bytes against a separately reconstructed record. Matching all 40 decisions proves reproducibility, including errors.

## Proposed exit and economic limits

Apply the [handover conditions](../../MISSION.md). End new stakes, lock extensions, stake-weighted votes and new rewards together at verified handover. Release principal without minting it again. Preserve earned maturity and reconcile nICP and cICP separately before authorizing withdrawals. Keep node capacity and independently budgeted governance funded. Reducing future issuance removes the corresponding future claim. No replacement customer revenue is attributed to that saving.

The [C++ search](plans.hpp) and [JavaScript calculation](economy.mjs) use the [Phase 30 assumptions](../revenue/design.json) with cent pricing. Compare the same customer count, fees and settlement under continued staking. Preserve old maturity and model remaining unpaid claims. At equal total network value, the liquid holder ratio is the benchmark's issued and outstanding claims divided by the exit's claims. Divide that ratio by one plus cumulative benchmark voting awards per original staked ICP to get the former staker ratio. The model assumes full pro rata participation. Ratios measure relative claims, with no forecast of token price, speculative demand or realized sales.

The reference case assumes 49,000 paying agents spending $100 each per month. The protocol charge is inside that bill. Test three services and every cent from $0 through $100, discarding infeasible fees. Require a $5 seller margin per agent, paid providers and AI, declining issued supply in every year for 20 years, and year-20 liquid parity. Among 12,491 funded combinations, 9,767 clear these screens, 364 retain at least 95% for both groups and 27 preserve both benchmarks. Only spending controls at **$80.28 through $80.54** meet full parity. A whole-dollar search skipped this entire interval.

| Goal | Service | Monthly fee | Seller left | Liquid at year 20 | Former staker at year 20 |
| --- | --- | ---: | ---: | ---: | ---: |
| Cheapest annual contraction | Quote checks | $38.66 | $30.8212 | 150.6183% | 68.4501% |
| At least 95% for both | Spending controls | $76.91 | $8.6370 | 178.7221% | 95.0068% |
| Cheapest full parity | Spending controls | $80.28 | $5.2670 | 185.1196% | 100.0141% |
| Highest weaker ratio | Spending controls | $80.54 | $5.0070 | 185.6784% | 100.4425% |

At $80.28 the annual protocol take is $47,204,640. Pay $17,112,274 for nodes and $662,585 for AI, leaving $29,429,781 to retire under the modeled settlement. Provider and governance payments are expenses. At $80.27 the former staker falls just short. At $80.55 the seller fails the minimum. The $80.54 choice meets both benchmarks in only 3 of 12 scenarios. Allowing a new service and fee in each scenario raises that to 4 of 12. These scenarios carry no probabilities. The model holds participation fixed as fees change.

**Research recommendation.** Pilot spending controls with voluntary customers. Verify retention, provider costs, AI costs and actual settlement before using any proposed rate. Require a separate check of the requested objective and a minimum for both holder groups. A result that achieves deflation alone can leave former stakers materially worse off. No part of this study authorizes a cutover.

## Reproduce from the governor directory

Use Node 24 and run `npm ci --ignore-scripts` first.

- `make test33` checks both archived results, negative cases, browser controls, earlier whole-dollar comparisons and the independent policy grid. It generates CSV exports and verifies the summary. This offline check uses published inference outputs.
- `make verify33` additionally checks both live ledger APIs, the signed replay deployment and the dashboard's live data path.
- `make refit33` rebuilds the base model and both classifiers, checks predictions, retrieves the historical bytes, compiles both workers and exercises release Wasm with simulated timers, rejected calls, corrupted bytes and a truncated response. Use Linux x86-64, SSE4.1, G++ with OpenMP, Python, NumPy, curl and Zig 0.13.0. See the [checkpoint packer](../specialist/pack.py), [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). The [worker interface](investigate33.did) exposes only a query. Rebuilding does not deploy anything.

After a refit, check a claim locally. The amount is in e8s and both block endpoints are inclusive.

```sh
node investigate33/review.mjs burn 0 41216436 41216441 \
  "The explicit burn total apart from charges was" \
  "Preserve full parity for both groups at the lowest fee."
```

Use `burn`, `mint`, `send`, `fee` or `net`. Add `--recent` before the metric for a fresh verified window. The local command retrieves public blocks and keeps the claim and goal on the local machine. An out-of-range request returns an inconclusive result.
