# Phase 25 · Long-term economic value for ICP holders

[Explore the optimizer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?optimizer) · [Registered study plan](https://github.com/adecker-web/icp-governance-lab/commit/3121be08e083e1a3d21b7344e9b9fc60982268eb) · [Parameters](design.json) · [All 24 selections](summary.json) · [Training Lab proof](receipt.json)

**The 20-year search favors keeping staking and current compute charges while testing paid AI agent adoption.** In the default comparison the top policy funds up to 1M XDR annually for three years and adds no upfront infrastructure investment. It outperforms the unchanged policy for both groups in six of eight reserved scenarios. The same policy ranks first when the minimum index requirement is removed.

The model values persistent external spending on useful compute per ICP-equivalent claim. It cannot price ICP, predict market returns or establish the optimal size of a real program. One million XDR is the largest annual budget tested. A smaller experiment should measure incremental paying usage, cost per retained customer, provider costs and renewal rates before any spending decision. These are research scenarios. No funds were committed.

## What changed from Phase 24

[Phase 24](../economics/) showed lower long-term issuance under some exits. A staker can lose future rewards even when supply falls. This search credits those rewards, counts unpaid maturity as a claim, prices additional capacity, and allows a loss of paying customers after governance changes. It values demand separately from token dilution. The [SSGI reviewer](../sgm/holder-value.mjs) preserves technical holds and defers all economic action pending evidence. The active language model, earlier journals and the 90-day experiment remain separate.

### Best policies when both groups count

| Horizon | Rewards and tariffs | Annual adoption for years 1–3 | Upfront efficiency investment | Score | Reserved wins | Worst reserved index change |
|---|---|---:|---:|---:|---:|---:|
| 1 year | Unchanged | 0 | 0 | 88.22% | 0 of 8, all tied | 0.00% |
| 5 years | Unchanged | 1M XDR | 0 | 84.52% | 6 of 8 | −0.70% |
| 10 years | Unchanged | 1M XDR | 0 | 80.60% | 6 of 8 | −0.73% |
| 20 years | Unchanged | 1M XDR | 0 | 72.13% | 6 of 8 | −0.72% |

The 20-year score means the candidate retained at least 72.13% of the best available index for each group in each design scenario. The tightest comparison was the liquid holder under rapid expansion with costly capacity. The runner-up added 1M XDR in upfront efficiency spending and scored 72.05%. A gap of 0.086 percentage points is small compared with uncertainty about real operating costs. The result supports investigating adoption, with weak evidence for choosing between those two efficiency budgets.

Of 108 policies, nine meet the default floor in all design scenarios at all four checkpoints. The floor rules out alternative tariffs and reward changes under the chosen assumptions. We repeated the search without this screen. The result for both groups stayed the same. Looking only at liquid holders and removing the floor favors halving rewards, keeping the tariff and including the 1M XDR upfront investment. The best policy for reward earners alone preserves staking and includes the same investment. Every 20-year selection favors the largest tested adoption budget. The grid does not extrapolate beyond it.

### Eight reserved scenarios, default decision at year 20

| Scenario | Liquid index vs. reference | Reward earner index vs. reference |
|---|---:|---:|
| Demand contraction | +11.06% | +9.40% |
| Capacity squeeze | +4.52% | +3.47% |
| Demand insensitive to price | −0.27% | −0.16% |
| Very elastic demand | +4.42% | +3.37% |
| Agent adoption boom | +73.34% | +62.69% |
| Benefits never arrive | −0.72% | −0.41% |
| Inexpensive exit | +10.14% | +8.22% |
| Thin demand, fast redemptions | +62.25% | +49.64% |

Both losing cases assume zero new demand from the adoption budget. Issuing ICP to pay for an ineffective program dilutes holders. The other six cases assume paying customers arrive and some renew. The count reflects how the eight tests were designed. It has no interpretation as a probability or an estimate of real-world efficacy. Even large positive index changes do not imply an equivalent price gain.

## Search and accounting

The [public grid](design.json) and objective were committed before computing the results. Four staking options, three prices, three adoption programs and three efficiency programs give 108 policies. Each runs through 240 monthly periods in each of 24 worlds. The optimizer records years 1, 5, 10 and 20. It selects against 16 design worlds and evaluates the chosen policy separately against eight additional hypothetical stresses. These are neither market observations nor an independent validation set.

| Lever | Choices | Assumption |
|---|---|---|
| Staking | Continue, halve new awards, exit over 24 months, exit immediately | Every policy honors existing maturity. Halving leaves staking in place. Only exits incur a replacement governance budget. |
| Resource charge | Current, 10% lower, 10% higher | Changes the tariff on equivalent work. The XDR peg stays fixed. |
| Agent adoption | 0, 250k or 1M XDR per year | New issuance funds years 1–3. Paid use begins the following year. The large program gets 60% of the per-XDR yield of the smaller one. |
| Infrastructure efficiency | 0, 1M or 4M XDR once | Model year two onward applies 0%, 4% or 10% potential savings times the scenario’s realization factor. Actual capacity and service quality would require validation. |

1. Use the [same six monthly observations and opening balances](../economics/observations.json) as Phase 24. The [lab](search.hpp) fits provider spend, non-fee burn, fee burn, award and redemption rates from June through November 2026. The stock snapshot is December 30, 2026. The historical data do not identify agents, causal tariff elasticity, incremental usage or the effect of governance reform.
2. Use the scenario's responsive share of non-fee burn as an opening paid workload proxy at the current tariff. Grow that quantity annually. The remaining burns stay flat in XDR and do not enter the value index. Add surviving acquired cohorts from earlier budgets. Each budget adds annual workload at the reference tariff equal to spend times the assumed new demand per XDR times the yield scale. Each successive year retains the listed fraction. No subsidy payment counts as customer demand.
3. Multiply workload by the tariff to the negative elasticity power and by one minus the demand loss fraction times the fraction of new rewards removed. This last assumption can penalize exits or reward cuts. Multiply resulting volume by the tariff to get annual XDR spending. The cost for extra capacity applies only above opening volume, in XDR per unit of work valued at the reference price. Base provider compensation remains funded, adjusted only for realized savings. Prices and growth are hypothetical.
4. Carry forward the [Phase 24 ledger](../economics/model.hpp). Pay for provider services, acquisition, investment and replacement governance through new ICP. Provider issuance uses the opening trailing conversion rate in month one. All other conversions use the snapshot rate times the scenario multiplier. Convert the opening and new maturity pools at the fitted rate times the payout multiplier. Include pending disbursements once. Release of principal adds no supply. In the taper both replacement costs and lost awards scale with the fraction exited.
5. Each year divide external paid workload spending by total issued ICP plus outstanding maturity at par. For reward earners multiply by one plus cumulative newly earned maturity divided by the 243.86M initially locked ICP. This illustrative cohort earns pro rata, holds payouts and does not reinvest. Liquid holders get no awards. Discount each year-end value at 5% per year and sum through the selected horizon. Divide each result by that cohort's reference value for the same world. Policy zero maintains the opening reward and tariff rules and adds no programs.
6. The default floor requires at least 95% of the matched reference for both groups at every checkpoint through the chosen horizon in all 16 design worlds. For each world and group, find the best index across the full grid. Divide each eligible index by that best index. Maximize the smallest such ratio. This is minimax proportional regret. The earliest grid position breaks any ties. No first-place ties occurred. Each horizon, beneficiary selection and screen setting is optimized separately. Counts of wins require strict improvement over the matched reference for every selected group.
7. The [agent and price assumptions](design.json) are illustrative. The index omits opportunity costs of lockup, investor expectations, market liquidity, liquid staking derivatives, tax, independently validated governance security, provider service degradation and feedback between ICP price and issuance. Governance replacement budgets and size of customer response are especially uncertain. External spending is a use measure and creates no entitlement to cash flow.

[Network economics](https://docs.internetcomputer.org/concepts/network-economics/) · [Resource charges](https://docs.internetcomputer.org/references/cycle-costs/) · [Input preparation and limits](../economics/README.md)

## Reproduce the result

The [dedicated canister](https://dashboard.internetcomputer.org/canister/zbslw-5aaaa-aaaeo-qaada-cai) runs the search on installation. It has no timer, update method, external call, wallet or vote. Its proof query returns a digest and certificate. The results query returns the complete record followed by the certificate. The [verifier](receipt.mjs) checks the signed module hash and certified result on the expected canister with certificate timestamps within three minutes of each other. An archived proof authenticates the recorded run. It does not authenticate the upstream APIs or validate assumptions.

The first 64 bytes are the SHA-256 digests of the observations and design. Next come 24 worlds × 108 policies × 4 horizons × 12 fields, then 2 screens × 3 holder selections × 4 horizons × 6 selection fields. All values after the digests are signed little-endian 64-bit integers. The [manifest](manifest.json) pins the complete 996,544-byte record and the compiled Wasm. The [browser implementation](replay.mjs) independently reconstructs these bytes and checks their digest. Annual agent XDR is rounded first to micro-XDR to resolve half-unit reporting ties. This precision adjustment had no effect on any score or selection.

The CSV follows the field order in the design. Supply and unpaid maturity are year-end balances. Awards are cumulative new grants. The XDR fields are annual customer spending, the portion from additional agents, provider costs and program costs. The ICP fields for burn and net issuance are annual flows. Workload, liquid and staker indices are parts per million of the reference. The summary includes the objective, worst screened checkpoint, qualifying count and reserved outcomes for every selection.

From the governor directory, run the offline checks using Node 24, npm and Make.

```sh
npm ci --ignore-scripts --no-audit --no-fund
make test25
```

This regenerates build/25/holder-scenarios.csv and build/25/summary.json, checks the published summary, validates every selection and checks that altered reserved cases cannot change any winner. For a fresh Wasm build also install Python 3.12 and Zig 0.13.0. The live checks use public read-only queries.

```sh
make replay25
node optimizer/archive.mjs
node tests/optimizer-ui.mjs --live
```

[Dashboard](../ui/optimizer.mjs) · [Verification tests](../tests/optimizer.mjs) · [Deployment manifest](../deploy/optimizer/icp.yaml) · [Original study plan](PROTOCOL.md)
