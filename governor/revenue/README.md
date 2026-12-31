# Phase 30 · Funding ICP after staking ends

[Live dashboard and CSVs](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?revenue) · [Registered design](https://github.com/adecker-web/icp-governance-lab/commit/6745876886f25dbdb05f0440280b819ce6cad01c) · [Results](summary.json) · [LLM trial](../review30/) · [Mandate](../../MISSION.md)

**The network can stop accruing voting rewards without replacing that income dollar for dollar.** Node costs exist under both systems. The incremental cost in this experiment is independent AI governance and recovery. Keep the cost to rewarding stakers visible as a separate distributional comparison.

49,000 external agents at $100 a month is a conditional $4.90M monthly, $58.80M annual book. No buyers were acquired or charged. Neither the fee nor the handover exists on ICP. Every candidate ends staking on the verified handover day. These are research results, with no voting authority.

## What would change even without a single new customer?

For zero new agents the estimated yearly node bill is **$17.02M** under either system. An assumed **$662,585** AI budget brings annual operating costs to **$17.68M**. Ending staking avoids 14.36M ICP-equivalent new awards in year one, worth $20.13M at the reference rate. The node bill also exists under staking. The difference in new obligations is therefore about **$19.46M**, before any transition expense. It is a reduction in future claims, never a cash inflow.

Only 330,632 of those new awards would have converted to ICP in year one under the historical payout proxy. AI adds about 472,634 ICP of immediate issuance in this unfunded case. The exit adds 17.36M ICP versus 17.22M under staking in year one. Cumulative issued supply first falls below the staking path in month 17. After 20 years the exit has 122.40M fewer issued ICP. **Both paths still inflate** without more demand or cost savings. This also reproduces the [Phase 24 flat case](../economics/).

## Test the charge inside the bill

| Single service at full utilization | Minimum monthly fee for operations | Minimum fee for 20 annual supply declines | Seller remainder at that second fee |
|---|---:|---:|---:|
| Spending policy enforcement | $31 | $42 | $43.55 |
| Verified job delivery | $31 | $41 | $36.66 |
| Independent quote checks | $32 | $39 | $30.48 |

Use the same independently verified job, agent and settlement ID for one bill. Deduct refunds. The proposed fee would be settled in existing ICP at a documented rate. First pay verified provider invoices. Then pay independent reviewers, monitoring and recovery under a separate budget ceiling. Mint only an uncovered amount. Hold any balance in a transparent reserve or permanently retire it, with linked ledger receipts. No reserve spending, yield or interest is credited here. Governance would have to authorize this contract and modify the reward plumbing. Do not count the same ICP as a provider payment, avoided issuance and a burn.

**Quote checks at $39** would leave $4.52 for ICP compute, $18 for outside services, $8 for assumed seller overhead and $30.48 for the supplier. Of $22.932M in annual fees:

| Destination | Annual amount | Supply treatment |
|---|---:|---|
| Node providers | $17.949M | Existing ICP paid instead of minting |
| AI governance | $0.663M | Existing ICP pays the assumed new bill |
| Surplus | $4.320M | Retire once or retain as issued ICP |

Separately, the workload requires $2.657M of fresh cycle conversions if all cycles are newly purchased. No fee leaves roughly **16.12M ICP** of first-year inflation under the same quote workload. At $39, holding the fee surplus adds **2.94M ICP**. Retiring it yields **145,975 fewer ICP** in year one. That margin is only about **$205,000**, or 35 cents a month per agent. A $38 fee still adds 273,456 ICP. For orientation, the modeled $18.61M of operating costs is only 6.2% below the $19.84M marked value of new voting awards. **The AI budget alone is 3.3% of those awards.** This distinction is why counting node costs twice distorts the comparison.

The first year pays 5.762M of old maturity and burns about 0.931M ICP through background demand and fees. After the separate cycle burn the remaining retirement requirement is $4.116M. Dividing that amount plus annual operating bills by 588,000 agent-months gives a break-even charge of $38.652. Later legacy payouts decline at the fixed rate. No retirement occurs twice. With identical fee collection *and* surplus retirement, staking would initially retire the money the exit allocates to AI. Its first year falls by 290,809 ICP, then its accumulating awards reverse the comparison.

## What counts as maximizing holder value?

The optimizer minimizes issued supply plus outstanding claims at year 20 for funded exits. Identical remaining old maturity makes this equivalent to minimizing closing supply. This measures a token’s share of a fixed aggregate valuation. It cannot price ICP, identify the best actual fee or guarantee returns. It assumes full utilization despite higher fees. Demand elasticity, independent operators bypassing the fee, liquidity premia, outages, price feedback and losses during a handover can change the result.

| Plan, with surplus retirement | Fee per month | Annual fee | Year 1 net ICP | Liquid holder vs matched staking, year 20 | Former staker vs matched staking | Versus no-fee staking, former staker |
|---|---:|---:|---:|---:|---:|---:|
| Lowest annual deflation fee, quote checks | $39 | $22.93M | −145,975 | +50.74% | −31.40% | −11.74% |
| Widest scenario coverage, job delivery | $58 | $34.10M | −7.52M | +59.64% | −21.73% | +20.91% |
| Largest modeled share, spend controls | $80 | $47.04M | −16.23M | +84.53% | −0.44% | +111.79% |

The matched control gets the same customers, product, collection terms, operations and fee rule. It has zero AI expense. The no-fee control keeps demand and removes the proposed fee. The strict comparator credits the opening locked cohort with **all** subsequent voting awards, even the unredeemed part. It is an upper-bound opportunity cost for a heavily rewarded cohort, without any assumption about why someone holds. The $80 extreme passes 95% but misses full matched parity. The seller keeps just $5.55 before launch recovery, taxes and unmodeled costs. At $39, a 45.8% relative valuation uplift would be required for strict parity. Counting an imagined price increase as fee income would be an error.

For a liquid holder the relative factor is (control supply + control unpaid claims) / (exit supply + exit unpaid claims). Divide by (1 + cumulative new awards / opening locked ICP) for the strict former-staker factor. Multiply the result by the selected relative valuation factor only in the sensitivity panel. Fixed XDR conversion scenarios are independent of this terminal valuation exercise.

**Test verified job delivery at $58 as a pilot hypothesis.** A secondary scan of the frozen rows finds 9 of 12 scenarios satisfy seller viability, full funding and annual deflation, versus 3 at $39 for quotes and 7 at $80 for controls. The $58 plan fails with no customers, a fixed half-rate that eventually exhausts transferable tokens and combined stress. It leaves $19.66 per seller account per month. These counts are coverage of specified cases, without probabilities. Pilot a competing lower fee with identical buyer pricing and compare signed partner acceptance, recurring receipts, renewal and bypass before choosing terms. [Phase 29 pilot controls](../verification/PILOT.md) still apply.

## Why speculation is separate

The [dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?revenue#buyers30) lets the reader vary the percentage of 243.865M locked ICP kept for exposure to the technology, how much of the remainder is offered, and incremental buyer interest. With 90% retained and half the rest offered, 12.19M ICP of demand would clear the assumed sales, roughly $17.09M at the reference conversion. With 75% retained this rises to 30.48M ICP. These are share-of-ICP assumptions, with no evidence that a given percentage of people will behave this way. A sale can change ownership and market price without providing operating funds, canceling maturity or reducing token supply. We give no extra burn credit for secondary trading fees.

## Inputs, limits and reproduction

- [Historical observations](../economics/observations.json) and the [Phase 24 methodology](../economics/) supply six months of flows and the December 30, 2026 opening balances. [ICP economics](https://docs.internetcomputer.org/concepts/network-economics/), [maturity](https://docs.internetcomputer.org/concepts/governance/) and [cycle prices](https://docs.internetcomputer.org/references/cycle-costs/) describe current mechanics. Neither the fee nor the AI mandate is current policy.
- Opening supply 560.133M ICP, old maturity 114.807M equivalents plus 14,514 pending paid once. New awards at 0.2106% of monthly opening supply in controls only. Monthly conversions use a 0.4271% historical residual-to-stock proxy on the prior old and new pools. This is a modeled attribution. Unrelated minting and maturity modulation can change it. No payout at unlock is assumed. Each month credits new awards only after calculating that month's conversions.
- XDR means IMF Special Drawing Rights. Reference 1.0579 XDR/ICP, first provider payment 1.1554, $1.32517/XDR. Provider cost adds 35% of workload compute value before stress. The Phase 24 annual 500,000 XDR AI provision is illustrative. For procurement, test a 350,000 XDR pool for seven independently owned reviewers and 150,000 for monitoring, dispute handling and recovery. The model spends the aggregate only. This is no vendor quote. A 2M XDR case raises the lowest deflation fee to $43.
- Each offer imports the [Phase 29](../verification/) monthly workload and cost. The $8 seller allowance for support, retention and replacement is assumed and stressed at $20. This is a steady operating budget after handover. The earlier $18.75M modeled launch, the sales ramp, efficiency capital, customer acquisition failure and transition losses are outside this run. No allowance recovers those costs. Coverage here cannot substitute for a funded launch plan. The prior experiment’s stricter conditions and results remain public.
- The [registered grid](design.json) spans 3 services × 82 fees × 2 routes × 12 cases × 240 months. Every path has a full exit and two staking controls. Zero customers uses only row 0 as the unique diagnostic. A runtime check added after a fixed half-rate produced an impossible balance marks a path outside the domain if issued supply falls to zero, or if a control runs out of transferable ICP while keeping principal locked. The ledger returns status −1 with zero placeholders. There are 84 such rows in the half-rate case and three in other cases. They receive no rank. Even a positive mathematical balance may be illiquid.
- Bill fields in [design.json](design.json) from gross through fresh are annual USD. Year-one flows and year-20 stocks are ICP or claim equivalents. Crossover is a month index, zero if absent. Worst year is the largest annual net issuance. Liquid, staker and issued ratios are millionths of a factor. Selection IDs are zero-based. A −1 pick denotes no qualifying result. An ordinary zero status fails the seller floor or represents a redundant zero-demand plan. Quantities round to whole units after five decimal places. The secondary coverage count and interactive valuation and trading exercises use the certified rows or pinned inputs outside the canister.
- [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/yxzt5-iqaaa-aaaeo-qaaga-cai) runs [C++](search.hpp) once at install. [Independent JS replay](replay.mjs) recomputes all 1,843,008 bytes including nine input digests. The [module and state certificates](receipt.json) authenticate the executable and record, with [hashes](manifest.json). They do not prove the commercial assumptions. The dashboard uses live verification with labeled historical fallback. No public updates, spending, voting or wallet methods.
- From `governor/` with Node 24 and dependencies installed via `npm ci --ignore-scripts`, run `make test30` offline. With Zig 0.13 and Python 3 use `make replay30` for both economic implementations. [LLM rebuild](../review30/) uses `make refit30`. To check both live canisters use `make verify30`. The dashboard exports the registered grid and the selected annual series. Inspect [summary.json](summary.json) for unrounded assumptions and comparisons.

The [mandate](../../MISSION.md) requires an independent verification and recovery panel, an annual issuance ceiling, audited wrapper redemptions and NNS authorization. A favorable economic result cannot stand in for those decisions.
