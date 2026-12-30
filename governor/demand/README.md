# Phase 26 · How much paid AI demand would an ICP staking exit need?

[Interactive calculator and CSV](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?demand) · [Study plan recorded before the run](https://github.com/adecker-web/icp-governance-lab/tree/9cfdf7e4af9cf05cb4a88a6bfebeb8cd1b7f09da/governor/demand) · [All scenario selections](summary.json) · [Training Lab canister](https://dashboard.internetcomputer.org/canister/zgtnc-qyaaa-aaaeo-qaadq-cai) · [IC certificate](receipt.json) · [Project mandate](../../MISSION.md)

**In the steady-adoption illustration, plan 99 needs 26.881 million XDR ($35.62 million) in extra customer purchases every year from handover.** That works out to 29,685 continuously active agents spending $100 per month exclusively on fresh cycle purchases. If only a quarter of each $100 converts ICP to cycles, the count rises to 118,740. A smaller customer base could reach the same spend with larger purchases.

Every policy under consideration ends NNS governance staking, new voting rewards and stake-weighted authority together when independent, verifiable AI takes responsibility. The model releases all locked principal, honors existing maturity, continues to pay providers and assumes separate nICP and cICP redemption arrangements. Demand cannot establish governance readiness, pay out earned claims by itself or authorize a handover. The research reviewer retains any technical hold and otherwise defers. It cannot vote, spend or change network policy.

## What drives the number?

We use the [December 30 balances and six-month calibration](../economics/) and the [Phase 25 scenarios](../optimizer/design.json). Steady adoption is an illustration, with 10% annual underlying growth in the responsive half of base usage, unit price elasticity, a 5% handover loss, 500,000 XDR in annual governance costs and a constant 1.0579 XDR per ICP. Plan 99 increases the compute tariff 10% and adds no adoption or efficiency budget. It absorbs about 31.8% of marginal sales in capacity costs before accounting for the first provider payment's rate lag.

| Requirement for plan 99 over 20 years | Additional XDR per year | USD per year | Agents at $100 per month |
|---|---:|---:|---:|
| Cover replacement governance after capacity costs | 734,000 | $972,675 | 811 |
| Keep both groups at benchmark on the paid-use index each year | 586,000 | $776,550 | 648 |
| Shrink issued supply in year 20 alone | 19,098,000 | $25.31M | 21,091 |
| Shrink supply every year and meet both other requirements | 26,881,000 | $35.62M | 29,685 |

The same purchases contribute to all three conditions. Take the largest requirement. The final row is also the joint minimum in this scenario at years 1, 5 and 10. The year-one decline at the exact grid point is only **12 ICP**. That leaves very little room for error. By year 20, the path issues 23.56M ICP and burns 28.58M in that year, ending at 509.68M ICP versus 856.23M for the same exit without extra sales. Unlocking principal changes transferability. It does not mint ICP.

The 16 design scenarios each have their own 20-year minimum, from 20,280 to 94,968 agents at full conversion. Seven of the eight additional stress scenarios have solutions, reaching 128,101 agents in the most demanding solvable case. In the capacity squeeze, extra provider issuance at the steady conversion rate absorbs at least all new burn, even at the highest tariff. No exit passes there. These counts have no probability interpretation.

## How we account for lost rewards

For each initial ICP, sum annual paid compute purchases divided by issued supply plus unpaid maturity, discounted at 5% per year. Under continued staking the original staker also receives the proportional share of accumulated new awards without reinvestment. Both groups must reach their respective benchmark at every year-end. This index measures use per economic claim. It cannot establish purchasing power, returns or cash compensation.

The primary test first credits the new paying customers to the exit while keeping underlying growth in both paths. **If the same customers appear under continued staking**, at plan 99's joint minimum liquid holders are 21.14% ahead on this index but former stakers are 20.01% behind after 20 years. An exploratory check in one-percentage-point steps finds that at least **19%** of those sales must be unique to the exit for both groups to keep pace at every checkpoint. A genuine incremental demand estimate needs evidence about who would have bought anyway.

A separate sensitivity test compares incremental burn after capacity and replacement governance against each year's new maturity under the original benchmark. That benchmark accrues 382.09M new units over 20 years. Counting one ICP per unit for scale and keeping all core requirements, the same exit needs **38.580M XDR ($51.13M) per year**, or **42,605 agents**, to match the flow in each year. Year 20 sets this higher threshold. Burn does not transfer income to former stakers. This test is separate from index parity and the two dollar amounts should never be added.

## Which plan maximizes holder value?

We compare exits at equal annual sales. Across the 16 design cases, each plan gets its lowest percentage of the best available full exit for either group in any case. The highest such score wins. It is a relative measure among exits. A high score can still accompany a shortfall versus staking or inflation. The eight stress cases enter the report only after ranking. They were previously seen in Phase 25.

| Annual extra sales | 20-year leader | Lowest share of the best exit | All goals in design cases | All goals in stress cases |
|---|---:|---:|---:|---:|
| 0 XDR | 88 | 89.44% | 0/16 | 0/8 |
| 10M XDR | 88 | 96.77% | 0/16 | 0/8 |
| 20M XDR | 107 | 98.92% | 0/16 | 0/8 |
| 25M XDR | 107 | 99.09% | 1/16 | 0/8 |

Plan 88 keeps rates unchanged and spends 1M XDR annually for three years on adoption plus 1M upfront on efficiency. Plan 107 uses the same adoption budget with a 10% tariff increase and 4M upfront. These are simulated costs. Across the full grid there is no one combination of plan and constant purchases that succeeds in all 16 design cases for 10 or 20 years. The sales needed in high-cost cases would exhaust modeled supply in some others at fixed exchange rates. In practice conversion rates, costs and usage would change.

The dashboard also compares all qualifying plans within one scenario using a chosen agent count. It rounds funded annual sales down to the next 1,000 XDR grid point and maximizes discounted use per claim. With 29,685 agents in steady adoption, only plan 99 clears the three requirements. At 42,605 agents all 27 do under the initial sales assumption. Plan 107 leads, improving the index 1.41% over plan 99 at equal purchases. If all those sales are shared, zero exits keep up on every test and plan 107's former staker index trails by 14.91%.

## Computation and limitations

- [Design](design.json) and [protocol](PROTOCOL.md) define 27 exits, 24 scenarios, four horizons and four equal-spending levels. Policy 0 is the continued-staking benchmark. The [handover conditions](../optimizer/handover.json) exclude every policy that retains stake-based authority or future staking rewards.
- The additional amount is constant real customer spending in XDR from month one, spread evenly across the year. It is additional to the modeled workload and paid sales from any adoption program. Replace departures to maintain active users. Exclude grants, transfers, previously purchased cycles, platform revenue spent elsewhere and duplicate conversions. The scenario named “No new agent demand” sets program yield to zero while still allowing these independent sales.
- The observed non-fee burn proxy includes other activity. The ledger cannot identify actual paying AI customers. No paid-agent census, demand forecast, market price response, liquidity model or readiness finding is inferred. The model needs customer receipts, net purchases after subsidies, renewal data and measured marginal capacity costs for calibration.
- [ICP economics](https://docs.internetcomputer.org/concepts/network-economics/) and [cycles](https://docs.internetcomputer.org/concepts/cycles/) describe the underlying mechanisms. Dollar equivalents use the [IMF's December 30, 2026 rate](https://www.imf.org/external/np/fin/data/rms_mth.aspx?reportType=CVSDR) of $1.32517 per XDR. Divide annual dollars by 12 times monthly agent spend times the fraction converted and round agents up. The grid extends through 500M XDR per year.
- The [C++ study](search.hpp) calculates monthly positive-supply bounds and annual marginal net burn, solves linear requirements and searches for index parity. The [independent replay](replay.mjs) starts from daily observations and uses binary search on the grid. Both use one micro-ICP of numerical tolerance on exact issuance boundaries. A [direct monthly check](../tests/demand.mjs) tests each threshold and the preceding step, or the last valid step if infeasible.
- The [Training Lab module](lab.cpp) builds the 810,496-byte result on installation or upgrade. It exposes only two [queries](demand.did). The IC certificate binds the module and output hashes to the canister. It establishes reproducibility of the recorded computation, without validating the economic assumptions. The [dashboard](../ui/demand.mjs) checks both live and can fall back to the dated archive. An explicit warning distinguishes local calculations without a valid certificate.
- The certified record covers the six thresholds, full shared-demand comparison, balances, selection and fixed-spending rankings. The [reviewer](../sgm/agent-demand.mjs) computes agent equivalents, intermediate sales overlap, award scale, common ranges and custom scenario rankings as additional analyses. Those do not change the registered decisions.

## Reproduce the study

From the repository root with Node 24, run the following commands.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
make test26
```

The test writes `build/26/summary.json` and `build/26/agent-demand.csv`. The dashboard's CSV contains all 2,592 plan, scenario and horizon combinations and their 10,368 equal-spending evaluations. Column names and record order follow [design.json](design.json). A threshold of −1 means no solution, zero means no additional demand needed and unavailable derived amounts are blank. A net issuance value can be negative. Ratios are in parts per million with 1,000,000 equal to parity.

To rebuild the Wasm, use Python 3.12 and Zig 0.13.0. The last two commands require public IC connectivity.

```sh
make replay26
node demand/archive.mjs
node tests/demand-ui.mjs --live
```

[Build and result hashes](manifest.json) · [Public verification workflow](../../.github/workflows/icp-demand-verify.yml) · [Earlier full-exit optimizer](../optimizer/) · [90-day experiment](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial)
