# Phase 34 · Can former stakers break even?

[Interactive dashboard and CSVs](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?parity34) · [Frozen test](PROTOCOL.md) · [Economic results](summary.json) · [Lab receipt](receipt.json) · [Open the worker](https://dashboard.internetcomputer.org/canister/2egq5-aiaaa-aaaeo-qaaiq-cai)

**The 3.70 percentage point shortfall can be closed in the original year-20 calculation. No tested self-funded plan protects former stakers across both price assumptions.** Keep the exit as the objective. Withhold approval. A service pilot would need to demonstrate lower operating costs, sustainable agent demand, verified settlement, capacity funding and adequate liquidity before relying on these estimates.

## How much improvement closes the original gap?

The [Phase 33 correction](../cashflow/) used the Mission 70 voting curve and reconstructed nominal provider costs under the NNS exchange-rate floor. Phase 34 reproduces all 11,683 funded combinations under that correction. The best unchanged-cost result for former stakers is 96.3030% of the corresponding staking claim, a deficit of 3.6970 percentage points. At unchanged quantities the relative claim would need to grow by 3.8389% to reach parity.

The reference scenario assumes 49,000 agents each paying $100 monthly. At $58.8M of annual gross sales the seller pays compute, outside services, overhead and the protocol charge. The charge is **inside** the bill. The reference seller is left with $5.0070 monthly per agent after these expenses. Each of the following plans uses spending controls.

| Change tested | Agents | Monthly protocol charge | Fixed former | Repriced former | Fixed liquid |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original terms | 49,000 | $80.54 | 96.303% | 76.160% | 171.324% |
| Save $2.59 monthly per account | 49,000 | $83.13 | 100.005% | 76.698% | 175.837% |
| Add 1,569 paying agents | 50,569 | $80.54 | 100.002% | 76.697% | 175.834% |
| Save $4 monthly per account | 49,000 | $84.54 | 102.272% | 76.988% | 178.670% |

The cheapest savings path reduces the $8 support assumption to $5.41. It puts an additional $1,522,920 per year into the protocol charge. The resulting $48,880,440 covers a modeled $18,696,084 provider bill and $662,585 of independent governance. It leaves $29,521,771 for retirement. The initial supply decline is 16.42M ICP. A $2.58 saving or 50,568 agents at the respective fees misses parity. No buyer, cost saving or use of service revenue is guaranteed. No existing protocol fee was changed.

The $4 saving is an assumed upper limit. It gives the highest weaker year-20 ratio among the fixed-volume plans within that limit. It produces a 17.01M ICP first-year contraction. The same terms achieve terminal parity in three of the 12 fixed-price scenarios and zero of 12 under repricing. The least-savings and incremental-volume plans each pass two of 12 at the fixed price. Each stress test keeps the original fee, savings, transfer rate and incremental number of agents. The dashboard also allows re-optimizing each scenario. A no-sales outage remains closed. The cases are illustrative and have no probability weights.

## Who could actually hold the tokens?

The individual holder ratios above compare claims at equal total network value. Liquid holders are compared per original liquid ICP. The former-staker benchmark also includes cumulative pro rata voting awards on original locked principal. Both paths retain prior maturity claims. At year 20 the liquid ratio equals matched issued plus unpaid and legacy claims divided by exit issued plus legacy claims. The former ratio divides the liquid ratio by one plus cumulative matched awards per original locked ICP, then applies any one-time transfer per unit of principal.

1. **Interim losses.** The $2.59 saving path falls to 84.94% in year 10. The year-20 target alone misses this shortfall.
2. **Simultaneous retention.** With that saving, exit supply falls to 190.27M ICP versus 243.86M ICP initially locked. At most 78.02% of that original principal could still be outstanding as issued ICP even if no other holder owned any. The individual ratio therefore assumes turnover. Principal is unlocked in full at handover. The model imposes no sale.
3. **Conversion risk.** The original calculation holds the ICP conversion price fixed even as claims shrink. The alternate path holds total network value fixed and recalculates each monthly conversion from that path's outstanding claims. As the exit supply contracts, the same dollars retire fewer ICP. This sensitivity uses the same funds and no additional Cloud Engine burn.

### A conditional transfer is expensive

A stricter plan must preserve both groups at all 20 anniversaries under both conversion rules. Each month the exit needs room for all original principal plus the outside transfer. The comparator needs principal plus redeemed new awards. Both must also leave a trading buffer of 10% of initially liquid supply, about 31.63M ICP. Old maturity remains in the accounting, with no assumption that its entire redeemed balance stays untouched.

The least qualifying quote at 49,000 buyers and unchanged seller costs is **0.387613 existing ICP per originally staked ICP** at handover. That is about 94.53M ICP, valued at $132.51M at the frozen study rate, with a $61.70 spending-controls fee. The balance above the required buffer drops to just 20,195 ICP. A fixed-price-only quote costs 60.33M ICP and misses parity when repriced. **No sponsor or verified deposit exists in this study.** A transfer would have to come from an independent, willing source. No mint, relock, new voting right, future yield, wrapper collateral or duplicate payment is allowed. A quote does not constitute financing.

### Additional valuation test outside the certified run

[Recalculate the sensitivity](valuation.mjs) · [Inputs and results](valuation.json)

With 49,000 agents and no sponsor, 10,143 combinations pay both bills, retain at least $5 for sellers, contract supply annually and protect liquid holders at year 20 under both treatments. Zero protect former stakers at year 20 in both. Of those, 8,269 fit the additional retention buffer. The highest minimum former-staker ratio over both paths and all anniversaries in this subset is 74.307% at a $71.84 spending-controls charge. This is a different optimization from the original year-20 comparison.

For that plan only, the exit starts at the benchmark network value and grows smoothly to a premium of 0–200% in one-basis-point steps, with a flat benchmark. Monthly conversion rates adjust as network values and claims change. The first premium that covers year 20 is 46.90%. It still leaves former stakers at 95.16% in year eight. Covering every anniversary takes a 98.56% terminal premium. These figures measure the increase required under this assumed growth path. No speculative inflow funds operations. There is no price forecast or evidence that ending staking causes a valuation increase.

## Training and verification

[Pre-evaluation commit](https://github.com/adecker-web/icp-governance-lab/commit/5ae76b14074122b33d274ad5e5044d7e74f9f022) · [Worker release](https://github.com/adecker-web/icp-governance-lab/commit/4e22c44e3ea528e972528724c7d1d5451173622b) · [Lessons](lessons.txt) · [Training menus](train-worlds.json) · [Fit](fit.py) · [Weights](weights.csv)

Two new supervised readouts were fitted off-chain on SSGI's frozen four-bit SmolLM2-135M-Instruct decoder. The first reads 576 hidden features and learns the requested objective from 100 prompts. The second uses five-fold out-of-sample language scores and feasible options. The 8,000 decisions combine those same 100 prompts, eight synthetic economic menus and ten permission settings. These examples are correlated. The 40 held-out prompts, rules and answers were frozen on GitHub before evaluation. The economic grid was explored beforehand.

The [Training Lab worker](lab.cpp) recomputed the [12 searches](search.hpp) and ran both learned heads on all 40 prompts on ICP. The [client](replay.mjs) separately computes the search results, reads the frozen native predictions and reconstructs the certified record. The [verifier](receipt.mjs) checks the module hash and result against IC certificates. The record commits to the inputs, economic grid and outputs. Live checks enforce certificate freshness. Archive mode checks historical certificates and their consistency. The 40 verified decisions include model mistakes. The worker has a bounded timer and one query method, with no vote, wallet, public update or outbound call. It does not claim to retrain the base decoder or fetch live billing data.

| Test on 40 requests | Correct |
| --- | ---: |
| Identify the objective | 34 |
| Raw proposal or abstention | 32 |
| After objective and availability checks | 33 |
| Always withhold | 20 |

Of the 20 requests warranting a proposal, 15 were answered correctly and five were missed. Of 20 requiring abstention, two received an unwarranted suggestion. H02 substituted cost cuts for a disallowed demand increase. H36 interpreted wrapper collateral as independent funding. See [prompts](cases.json), [held-out key](key.json), [native outputs](outputs.json) and [scoring](score.mjs).

The [independent screen](review.mjs) was added after scoring. It withholds when objective, funding source, handover evidence, retention, price tests or a required independent deposit fail. The test includes a one-e8s shortfall. This research screen relies on separately supplied reviewer attestations and cannot itself verify ownership, underwriting or approval. It leaves the original scores unchanged. No proposed plan is authorized. Follow the [project mandate](../../MISSION.md) for independent review, readiness, recovery, nICP and cICP settlement and a final NNS decision. New staking, extension, stake-weighted voting and new awards end together at verified handover. Principal becomes withdrawable and all earned maturity survives.

## Reproduce from the governor directory

Use Node 24. Run `npm ci --ignore-scripts --no-fund --no-audit` once.

- `make test34` checks the archive, compares the original corrected grid, enforces thresholds and negative tests, exercises the dashboard and reproduces reports and training menus offline. Annual paths and classifications export to `build/34/paths.csv` and `build/34/decisions.csv`.
- `make verify34` verifies the live result from the ICP worker.
- `make refit34` reconstructs the checkpoint if needed, fits the heads, checks predictions and builds and exercises the deployed Wasm locally. Use Linux x86-64, SSE4.1, G++ with OpenMP, Python 3, NumPy, curl and Zig 0.13.0. The [packer](../specialist/pack.py) verifies the public checkpoint. See the [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). No deployment is performed.

For a local readout after a refit, run `python3 parity34/fit.py --review 15 "How much overhead would we have to save?"`. The four availability bits are savings, additional agents, outside quote and maximum weaker claim, in that order from the low bit. Output is goal index, raw action index and token count. Index 4 means withhold. The local readout alone makes no feasibility or approval determination.
