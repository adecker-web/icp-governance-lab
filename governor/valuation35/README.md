# Phase 35 · ICP value after staking

[Interactive comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?valuation35) · [Frozen study](https://github.com/adecker-web/icp-governance-lab/commit/7e472fc16fc59a416ee64f71b3a76fc98f80bb1b) · [Results](summary.json) · [Sensitivity](sensitivity.json) · [Signed receipt](receipt.json) · [Lab worker](https://dashboard.internetcomputer.org/canister/2nf3b-waaaa-aaaeo-qaaja-cai)

**Ending staking can improve the position of a liquid holder and still leave a former staker behind.** At identical adoption, eliminating new voting awards reduces dilution for everyone. Former stakers also lose their share of future rewards. None of the 2,116 feasible allocations in the reference scenario makes both groups whole by year 20.

This study models the [proposed handover](../../MISSION.md). All candidate paths end new stakes, lock extensions, staking rewards and stake-weighted voting together at verified AI handover. Principal unlocks, earned maturity survives and nICP and cICP require separate reconciled settlements. Continued staking is the benchmark. No policy change, payment, campaign, transfer of authority or trade took place.

## What to test first

Measure whether an agent actually pays $100 a month for verifiable spending controls and whether it renews. Separately measure incremental Cloud Engine rent, funding origin, acquisition cost, attrition, service costs and capacity. A smaller, paid pilot with a separate ledger for each channel could test these assumptions. There is no evidence here of 49,000 current paying agents or sufficient buyers at unlock. The study cannot establish that a sales budget would work at scale.

| Annual allocation | Monthly fee inside $100 | Modeled network value lift from sales | Year 20 value per original ICP after exit | Former claim vs staking | Liquid claim vs staking | Core screens passed |
|---|---:|---:|---:|---:|---:|---:|
| Shared plan 1518 · $3M agents and $0.5M cloud | $62.00 | 8.67% | $2.39 | 72.85% | 139.53% | 16 of 16 |
| Reference maximum 3459 · $6M cloud | $67.00 | 21.74% | $3.02 | 74.81% | 139.16% | 13 of 16 |
| Highest reference holder floor 39 · all surplus to retirement | $77.35 | 0% | $2.53 | 75.75% | 138.88% | 16 of 16 |
| Earlier fee 32 · all surplus to retirement | $71.84 | 0% | $2.36 | 74.54% | 139.16% | 16 of 16 |

Each row uses the reference scenario, except for the last column. The values are hypothetical study dollars. They exclude taxes, discounting, trading costs, income from alternative uses of unlocked ICP and differing individual reward rates. The sales lift compares growth in the modeled value of the network with unchanged demand. The holder percentages compare ending staking with continued staking **under the same demand, fees and acquisition spending**. A ratio of 100% means equal claims.

### Three different questions

- **Which plan preserves the most network value across scenarios?** Of 4,004 allocations, 166 pass all 16 core screens. Plan 1518 maximizes the smallest fraction of each scenario’s best feasible value. Its lowest fraction is 79.39%. It also passes both premium scenarios. It fails when only 70% of the starting customers remain and in the combined downturn. No plan passes the combined downturn.
- **Which plan gives the highest reference value?** Plan 3459 requires another $41.13M in annual Cloud Engine rent at year 20, approximately 149 times the annualized [December 1–30 settlement sample](../cashflow/). The public sample totals about $22,658 over 30 days. It measures settled cycles. Customer cash receipts, recurring contracts and acquisition yields remain unknown. The plan fails the scenarios with no usage premium, very strong Cloud Engine sales or entirely fresh cloud funding. Even strong demand can exhaust the modeled supply buffer through excessive retirement.
- **Which plan gives the highest minimum value per original ICP?** A separate, post-test comparison ranks the unrounded year-20 exit value over all 16 core scenarios. Plan 39 has the highest floor at $2.15 in the higher-cost scenario. The shared plan’s floor is $2.05. In the reference scenario plan 3459 also gives the highest individual exit value. These comparisons do not change the predeclared objectives or language score.

## What happens to a holder?

The shared plan starts at $1.4019 per ICP in the study. Its year-20 exit value of $2.3874 represents a cumulative 70.30% increase. With continued staking, the same demand gives $1.7110 per liquid ICP and a modeled $3.2769 for each originally staked ICP including its share of new rewards. This explains why a positive absolute change leaves former stakers 27.15% behind. Existing maturity is preserved on both paths and excluded from an individual principal-only comparison. The model allocates future rewards pro rata across originally locked ICP. Actual neurons differ.

The [Phase 34](../parity34/) 3.70 percentage point gap used a fixed conversion price and different fee. Phase 35 changes the monthly price in response to outstanding claims and valuation. Replaying the $71.84 fee without a net sale imbalance, campaign or relative premium reproduces the Phase 34 repriced holder and supply paths for all 20 anniversaries, including 74.307% at year 20. Applying reference selling pressure to that fee yields 74.54%. A lower price briefly retires more units per dollar, so immediate selling can hurt the first year more than the final year.

### Operating budget and dilution

| Plan 1518 at 49,000 assumed active accounts | Opening annual rate |
|---|---:|
| Gross service bills | $58,800,000 |
| Fee receipts within those bills | $36,456,000 |
| Providers, including additional capacity | $18,696,084 |
| Governance AI | $662,585 |
| Acquiring paying agents | $3,000,000 |
| Acquiring separate Cloud Engine customers | $500,000 |
| Remaining for ICP retirement | $13,597,331 |

The balance of customer bills pays for service delivery and the seller’s margin. The model retains the [corrected provider budget, Mission 70 curve and prior maturity](../cashflow/), adds 35% of per-agent compute costs for capacity and funds governance separately. Both paths pay for providers. The continued-staking path can use the AI budget for additional retirement. The exit supply contracts by 6.44M ICP in the first year.

Over 20 years, the exit avoids 223.19M ICP-equivalent voting awards. The control would still have 136.22M unpaid, leaving 86.96M in avoided minting. At different conversion prices and costs the exit also burns 52.92M fewer ICP. The net result is **34.04M fewer issued ICP**. Subtracting all awards from supply would overstate the effect. Estimates are rounded independently. Secondary buying, unpaid maturity and forgone awards provide no operating cash.

### Usage and market assumptions

The [design](design.json) holds the initial 49,000 accounts constant in the reference case. It charges $1,500 per incremental agent and assumes 1.5% monthly loss of those incremental accounts. Each cloud sales dollar adds $1.50 of annualized third-party rent, with 1.8% monthly attrition. Plan 1518 finishes with about 59,816 accounts and $3.43M in incremental annual rent, 12.4 times the annualized December settlement sample. The incremental rent is separate from the service bills and unavailable to fund the acquisition budget. The reference assumes half of it requires new ICP conversion. Later cycles settlement does not retire ICP again.

The opening $946.22M proxy equals the study price times issued ICP plus outstanding maturity and pending claims. It differs from circulating market capitalization. Both paths add five times new annualized gross service bills and rent, bringing the shared reference proxy to $1.028B. The multiple is hypothetical and does not measure net income. The model omits demand elasticity, crowding out, service failures, competitive pricing and capacity bottlenecks beyond the specified budget. Neither the multiple nor any premium is estimated from asset prices.

## Can outside buyers absorb the unlock?

Unlocking 243.86M ICP changes liquidity immediately. It creates no new tokens. Offering 10% of that amount against bids for 5% leaves 12.19M ICP unmatched, about $17.09M at the opening price. With assumed depth of 25% of initially liquid ICP, the opening impact is −13.36%. The imbalance effect decays by 10% a month. Bids offsetting all offers improve the year-one former-staker ratio from 93.13% to 96.64%. These are sensitivities without observed order-book support.

[Additional tests](stress.mjs) vary the terminal valuation premium of the exit network relative to the matched staking network in 0.1 percentage point steps. The premium compounds evenly over 240 months. It is distinct from the common adoption lift.

| Opening bids as a fraction of locked ICP | First premium reaching year-20 parity | First premium reaching parity at every anniversary |
|---|---:|---:|
| 5% against 10% offered | 49.0% | None through 200% |
| 10% against 10% offered | 49.4% | 99.1% |

At 49.0% with the original bids, former stakers still receive only 94.99% of the matched claim at year one. The modeled price affects how much ICP each dollar can retire. This makes a valuation premium different from a fixed cash top-up. No experiment establishes that buyers would supply the required bids or premium. Annual parity leaves possible intrayear losses unmeasured.

## Governance model and verification

The [protocol](PROTOCOL.md), training material, fitted weights, requests and answer key were frozen before held-out prediction. Economic scenarios were explored beforehand. Two supervised classifiers were fitted off-chain on SSGI’s frozen four-bit SmolLM2-135M-Instruct decoder. The second uses economic options and out-of-fold language scores. Its 15,360 combinations reuse 120 prompts across eight synthetic training situations and 16 permission masks. They are correlated. The SSGI Training Lab [worker](lab.cpp) ran inference and the 20 economic searches on ICP. Its [signed record](receipt.json) matches the native predictions and JavaScript replay of all 80,080 candidate outcomes, including rejected combinations.

| Test on 40 new requests | Correct |
|---|---:|
| Requested objective | 34 / 40 |
| Raw allocation category | 34 / 40 |
| Exact decision after agreement check | 34 / 40 |
| Both objective and exact decision | 32 / 40 |
| Required plans supplied | 18 / 23 |
| Always withhold baseline | 17 / 40 |

Five required proposals were missed. V11 wrongly returned plan 3459 for a request to advertise a guaranteed gain. H02 and H36 were correctly withheld on separate retests and are excluded from the score. [Model outputs](outputs.json), [requests](cases.json), [labels](key.json) and [scoring](analysis.mjs) remain public. A [post-test review](review.mjs) rejects the guarantee example and checks independently supplied evidence. Its phrase filter is incomplete, the attestations require external validation, and the review receives no credit in the held-out results.

The [certificate verifier](receipt.mjs) checks the worker identity, executable and result against ICP certificates. It verifies reproducibility, including errors. It cannot validate future demand or governance readiness. The interactive sliders, additional comparison in study dollars and premium scans are derived separately. The dashboard labels archived verification when live verification is unavailable. The experiment has no wallet, trading or voting authority. Independent verification, tested recovery, wrapper reconciliation and a binding NNS decision remain prerequisites under the [project mandate](../../MISSION.md).

## Reproduce

From `governor/` use Node.js 24 and `npm ci --ignore-scripts`.

- `make test35` verifies the archive, tests altered records, checks the comparison to Phase 34, exercises the dashboard and rebuilds the reports and training menus. It writes `build/35/grid.csv`, `build/35/paths.csv` and `build/35/decisions.csv`. The dashboard exports the same data.
- `make verify35` checks the live worker and all scenario and objective combinations.
- `make refit35` restores the public decoder, refits the classifiers, checks predictions and rebuilds and tests the Wasm locally. Use Linux x86-64 with SSE4.1, G++ with OpenMP, Python 3, NumPy, curl and Zig 0.13.0. See the [packer](../specialist/pack.py), [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). No command above deploys a canister.
