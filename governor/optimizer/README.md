# Phase 25 · Ending ICP staking at the AI handover

[Compare exits on the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?optimizer) · [Project mandate](../../MISSION.md) · [Selection rules](PROTOCOL.md) · [12 decisions](summary.json) · [Signed record](receipt.json) · [Original study](history/)

**All 27 eligible plans end NNS staking when verifiable AI takes responsibility.** The question is which combination of compute prices, agent adoption and infrastructure investment best supports holders after that point. SSGI Training Lab ranks the plans for both holder groups together and for each group separately.

The leading 20-year plan keeps compute rates unchanged. It models 1M XDR annually for three years to acquire paying agent customers and 1M XDR up front to improve efficiency. The total is 4M XDR plus ongoing independent governance costs. XDR is a currency basket. No money was committed. The 1M annual budget is the largest tested, so the study cannot identify an optimal real budget.

## Results for both holder groups

A win requires strict improvement in the discounted paid-use index for both liquid holders and former stakers. The basic exit ends staking, keeps rates unchanged and pays for replacement governance without adding adoption or efficiency programs. Continued staking serves only as an external benchmark.

| Years after handover | Plan ID | Annual adoption, first 3 years | Upfront investment | Score vs. best exits | Wins vs. basic exit | Wins vs. staking |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 81 | 0 | 0 | 89.99% | 0 of 8, all ties | 0 of 8 |
| 5 | 87 | 1M XDR | 0 | 89.72% | 6 of 8 | 3 of 8 |
| 10 | 87 | 1M XDR | 0 | 89.69% | 6 of 8 | 2 of 8 |
| 20 | 88 | 1M XDR | 1M XDR | 89.44% | 6 of 8 | 1 of 8 |

All four winners keep the current compute tariff. Each horizon is a separate optimization. The 20-year winner kept at least 89.44% of the best full exit's index for each selected group in each design scenario. Plan 89 scored 89.25% with 4M XDR upfront. The 0.194 percentage point lead is small relative to uncertainty in the assumed costs and demand.

**Zero of 27 full exits met the original 95% target for both groups at all design checkpoints.** For plan 88 the lowest reading was 56.31% of the staking benchmark for former stakers in the expensive transition case at year 20. This is a constraint to investigate. The optimizer has no fallback to staking. The advisory reviewer preserves a technical hold and otherwise defers action.

## Where the 20-year plan helps or hurts

These are hypothetical stress cases kept out of the ranking. The same cases were available in the original study. Counts do not estimate real-world probabilities. Each entry is a change in modeled paid use per claim. It is not a price or return forecast.

| Stress case | Liquid vs. staking | Former staker vs. staking | Both vs. basic exit¹ |
|---|---:|---:|---:|
| Demand contraction | −8.87% | −38.94% | +10.45% |
| Capacity squeeze | +13.35% | −44.25% | +4.13% |
| Demand insensitive to price | +20.87% | −29.17% | −0.09% |
| Very elastic demand | +23.26% | −32.54% | +4.07% |
| Agent adoption boom | +114.00% | +15.08% | +69.74% |
| Benefits never arrive | −25.20% | −55.52% | −0.90% |
| Inexpensive exit | +32.86% | −22.37% | +9.77% |
| Thin demand, fast redemptions | +44.40% | −11.35% | +58.48% |

¹ Lower of the two changes versus plan 81. Neither full exit grants new rewards. The changes match across groups to the displayed precision.

The staking benchmark credits stakers with future rewards. Ending those rewards lowers dilution but removes that income. The leading exit improves the index against staking in six cases for liquid holders and one for former stakers. In the worst case, customers leave, adoption spending brings no new work and replacement governance is expensive. The next economic question is how much incremental paying demand would close the gap for former stakers at a fixed issuance limit.

## What is fixed at handover

- The [forum proposal](https://forum.dfinity.org/t/end-nns-staking-and-wind-down-nicp-and-cicp-here-s-what-icp/1076829) links the last transfer of governing authority, the end of new rewards and the universal unlock. The [handover definition](handover.json) encodes those conditions. The date is conditional on demonstrated governance and recovery capabilities.
- The model opens with 243.86M locked ICP, 114.81M earned maturity units and 14,514 ICP in pending disbursements. Unlocking principal adds no supply. Existing maturity converts over time. The model funds node providers and independent governance from the first month. Subnet consensus continues.
- WaterNeuron and Neutrinite would publish separate DAO terms before the vote, close staking deposits at handover and enable direct claims on backing. The WTN treasury is separate from nICP backing. The simulation does not estimate wrapper reserves, redemption rates, payout queues or market sales.
- An executable NNS decision, tested recovery, independent model verification, enforceable issuance limits and validated DAO redemptions remain outstanding. The lab models costs but imposes no invented issuance cap. The [reviewer](../sgm/holder-value.mjs) cannot authorize any action.

## How the search works

1. Use the [Phase 24 snapshot and 183 daily records](../economics/observations.json) to estimate provider spending, non-fee burn, fees, maturity accrual and conversion. Preserve all [108 original policies and 24 scenarios](design.json). Only the 27 same-day exits, IDs 81 through 107, may enter the ranking. The benchmark, permanent cuts and reward tapers are included for audit only.
2. Run 240 monthly periods per policy and scenario. Vary compute tariffs by −10%, 0% or +10%. Model 0, 250k or 1M XDR annually on agent adoption for the first three years. Model 0, 1M or 4M XDR once for possible operating savings starting in year two. Additional governance costs range from 100k to 4M XDR annually across the scenarios.
3. Estimate paid workload from the responsive share of non-fee burn. Apply organic growth, customer retention, price elasticity and any loss of demand at the handover. Acquired customers begin spending one year after the budget. Subsidy payments never count as customer demand. Model capacity costs, provider payments, program issuance, burn and maturity settlement with the [same accounting](../economics/model.hpp) as before.
4. Sum annual external compute spending divided by issued ICP plus unpaid maturity at par, discounted at 5% a year. In the staking reference, credit a representative staker with a proportional share of new awards without reinvestment. Normalize to that group's staking reference in each scenario. This proxy omits the value of liquidity, taxes, price feedback, execution risks and market expectations. The observations cannot identify real spending by agents.
5. For each group and each of 16 design cases, find the best full exit. Rank by the smallest fraction of those best results retained. Report the 95% benchmark test separately at all checkpoints through the selected year. Use the eight remaining scenarios only to measure outcomes after selection. See the [full methodology](PROTOCOL.md).

For illustration, under flat demand plan 88 produces 2.03M more ICP than continued staking at year one and 128.59M fewer at year 20. Its year-20 supply still grows by 13.55M ICP that year. Less issuance alone cannot establish a higher market price.

## Verification and reproduction

The [Training Lab canister](https://dashboard.internetcomputer.org/canister/zbslw-5aaaa-aaaeo-qaada-cai) runs [the search](search.hpp) at installation or upgrade and exposes only two queries. The [verifier](receipt.mjs) checks the signed module hash and certified output. The two certificate times must agree within three minutes. A certificate authenticates the recorded run. It does not verify real demand, correct assumptions, independent governance or readiness for handover.

The [manifest](manifest.json) pins a 996,192-byte record. The first 96 bytes are the SHA-256 digests of the observations, original design and handover definition. These precede 24 × 108 × 4 rows with 12 fields each and 3 × 4 decisions with eight fields each. All fields use signed little-endian 64-bit integers. The [JavaScript replay](replay.mjs) rebuilds the exact bytes independently.

With Node 24, npm and Make, run from the governor directory.

```sh
npm ci --ignore-scripts --no-audit --no-fund
make test25
```

This regenerates `build/25/holder-scenarios.csv` and `build/25/summary.json`, verifies both signed records, confirms all original economic rows are unchanged, and tests every selection against altered controls and reserved outcomes. The CSV labels each policy's role. The first nine numerical fields contain year-end balances, cumulative awards and annual flows. The last three contain workload and the two holder indices in parts per million of the staking reference.

With Python 3.12 and Zig 0.13.0, rebuild the Wasm. The last two commands also check the live service.

```sh
make replay25
node optimizer/archive.mjs
node tests/optimizer-ui.mjs --live
```

[Original plan](ORIGINAL-PROTOCOL.md) · [Historical evidence](history/) · [Dashboard source](../ui/optimizer.mjs) · [Deployment manifest](../deploy/optimizer/icp.yaml)
