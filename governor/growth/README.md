# Phase 27 · Acquiring and retaining 42,605 paying AI agents

[Live calculator and CSVs](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?growth) · [Pilot and measurement plan](PILOT.md) · [Registered study](https://github.com/adecker-web/icp-governance-lab/tree/d1dc91efb059094544302cafea50f8a5a5e35457/governor/growth) · [Results](summary.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/yl5jm-7qaaa-aaaeo-qaaea-cai) · [IC proof](receipt.json)

**Use 42,605 paying agents as a monthly floor.** At $100 each that represents $51.126M in annualized purchases. In the reference simulation, plan 288 reaches this floor in month 32 and targets 46,866 at handover. An additional whole-buyer test suggests piloting capacity for about 49,000. These are simulated requirements. We have no measured evidence of that customer base, conversion rate or renewal behavior.

All candidates end governance staking and new rewards, release principal and retire stake-weighted voting together when independent, verifiable AI takes over. Preserve earned maturity, pay providers and require separate nICP and cICP redemption plans. The [governance safeguards](../../MISSION.md) remain binding. The [research reviewer](../sgm/agent-growth.mjs) preserves technical holds and otherwise defers. No NNS action, commercial purchase or marketing expenditure occurs.

## How ICP could win these customers

Offer a metered service for recurring agent jobs with transparent costs, verifiable completion, safe retries and opt-in funding. Sell to the organizations that operate the agents. Count independently funded production workloads with real external payments. The [pilot](PILOT.md) specifies the offer, customer qualification, required workload, costs and evidence for scaling.

| Channel | Target share | Active buyer equivalents at handover | Monthly churn assumed with managed support | Acquisition cost per paid start | Monthly replacements at scale |
|---|---:|---:|---:|---:|---:|
| Developer tools | 25% | 5,858 | 2.4% | $137 | 281 |
| Agent platform integrations | 50% | 146 | 1.3% | $193 | 305 |
| Enterprise fleets | 25% | 49 | 0.8% | $324 | 94 |

The model scales qualified evaluations over 12 months and applies pilot conversion, paid close, one to five months of sales delay, buyer size and churn by channel. Sales teams replenish expected vacancies without advance knowledge of handover losses. The [inputs](design.json) encode capacity limits and costs. Fractional customers are expected values. Totals may differ by one after rounding.

| Month | Paying agents | Cumulative sales and support expense |
|---|---:|---:|
| 6 | 1,282 | $1.15M |
| 12 | 8,732 | $3.63M |
| 24 | 33,812 | $9.18M |
| 36 | 45,698 | $13.92M |
| 48 · handover | 46,866 | $17.58M |
| 49 · first month without staking | 43,171 | $18.20M |
| 60 | 46,866 | $21.91M |

Through month 48, 65,852 gross paid starts offset 18,986 losses. Of the handover cohort, 77.4% remains a year later. New starts total 11,669 over that first year, then stabilize at about 680 monthly. Annualized purchases at handover reach $56.24M. At steady state the program costs about $3.77M per year. Acquisition and support are funded by modeled issuance. Fresh cycle purchases cannot also finance the marketing budget.

## End staking and protect both groups

From the [Phase 24 balances and six-month fit](../economics/), advance both branches through a common 48-month acquisition period with staking in effect. Apply the [steady-adoption background](../optimizer/design.json) and inherited USD/XDR rate. At the simulated transfer to AI, end new awards immediately, settle earned maturity over time and keep provider and governance payments. This timeline is a modeling choice. It does not postpone an authorized handover or establish that AI can govern.

Each of 540 plans combines a channel mix, customer target, support tier, tariff and efficiency investment. Require the monthly customer floor from month 36 through 48 and again every month for 20 years after handover. Also require annual coverage of acquisition, support, governance and investment after marginal capacity costs, a decline of at least 1 ICP per year and cumulative holder parity for both groups each year. A failed plan is retained for analysis. Continued staking is a benchmark only.

**32 plans qualify** in the reference case. Plan 288 maximizes 20-year discounted paid compute per claim among them. It uses managed support, a 10% compute tariff increase and 4M XDR upfront for efficiency. It also matches the scale of forgone rewards in annual incremental burn after costs, which does not pay former stakers. The lowest-cost qualifying plan, 238, allocates half to fleets and a quarter each to developers and platforms. It uses basic support, cuts rates 10% and has no upfront efficiency spend. Plan 288 improves the index by 5.47% over 238, with discounted commercial and investment costs of $58.86M versus $48.02M over 24 years.

Opening supply rises from 560.13M ICP to 581.23M by handover, with 146.73M units of unpaid maturity. Unlocking principal changes transferability without minting ICP. In the reference plan supply then falls in every year.

| Years after handover | Exit supply | Annual net change | Liquid holder index vs. staking | Former staker index vs. staking |
|---|---:|---:|---:|---:|
| 1 | 580.32M | −911,765 | +35.22% | +27.53% |
| 5 | 550.08M | −8.13M | +42.61% | +21.41% |
| 10 | 504.12M | −9.88M | +52.11% | +16.51% |
| 20 | 386.49M | −13.39M | +73.04% | +12.72% |

Each annual index contribution equals paid compute divided by issued ICP plus unpaid maturity, discounted at 5%. The benchmark credits the original staker cohort with proportional cumulative awards without reinvestment. It receives 75% of the exit's post-handover agent purchases and pays for capacity without further acquisition costs. The sales advantage is assumed. **If all the same customers remain under staking, the former staker index falls 20.65% behind and no exit qualifies.** The index cannot predict price appreciation, trading losses, dividends or realized wealth.

## Where the result breaks

Only the higher-churn stress retains any qualifying plans, with 14 of 540 passing. Each of the other six stresses eliminates every plan. The customer floor fails when pilot wins drop 30% or a single shock removes half the platform book. Supply fails to shrink every year with costly capacity or only 75% or 25% of gross spend going to fresh purchases. In the all-shared case former stakers fall short. The stresses are selected checks with no probabilities attached.

The [browser sensitivities](../sgm/agent-growth.mjs) vary one assumption at a time in percentage-point increments. Plan 288 needs at least 89% of its assumed pilot win rate, 97% of billings spent on fresh ICP conversions and 17% of demand unique to the exit. A further 3% platform loss at handover breaches the monthly floor. This makes independent platform distribution and verified compute use critical.

| Same channel mix, customer target, support and rates | Efficiency investment | Minimum fresh conversion share | Index vs. 288 at full conversion |
|---|---:|---:|---:|
| 286 | 0 | 83% | −0.66% |
| 287 | 1M XDR | 86% | −0.30% |
| 288 | 4M XDR | 97% | 0% |

At $90 of fresh compute per $100 bill, plan 287 leads. At $83 plan 286 leads. At $80 none passes. The extra investment raises first-year issuance, so the value leader depends on customers' actual usage. The dashboard can rerank the full grid for other combinations. No generic Phase 26 acquisition budget or customers are added again.

## Additional whole-organization stress

A fleet customer can leave with hundreds of agents. The [exploratory simulation](cohorts.mjs) uses plan 288's mix and costs, whole paying organizations, independent binomial wins and cancellations, and a fixed random seed. It runs 1,000 launches per target through the same 288-month network ledger. Monthly evaluations round stochastically. A winning organization starts after the channel delay with all its workloads. Operators face the same handover loss assumptions as the deterministic case. See the [complete distributions summary](cohorts.json).

| Active target | Kept monthly floor through year 20 | Passed every test | Median program cost through handover |
|---|---:|---:|---:|
| 42,605 | 0 / 1,000 | 0 / 1,000 | $16.56M |
| 46,866 | 688 / 1,000 | 684 / 1,000 | $17.59M |
| 48,996 | 990 / 1,000 | 989 / 1,000 | $18.08M |

The 15% cushion adds about $494,000 to the median four-year cost compared with 10%. Treat 48,996 as an operating target to test. This variant lies outside the original two-target ranking. The counts are conditional on assumed independent buyer outcomes, constant rates and adequate capacity. Correlated cancellations, demand substitution, weaker billing or correlated provider costs can produce much worse results. The exploratory results were added after the registered run and have no independent IC certificate.

## Verification and reproduction

The [SSGI Training Lab canister](lab.cpp) calculates 4,320 rows on installation or upgrade and exposes only [proof and results queries](growth.did). Its [search](search.hpp) records 52 integer fields per row with eight scenario selections. The 1,797,792-byte output starts with the five input digests. The [independent replay](replay.mjs) rebuilds customer calendars, awards and monthly flows. The [IC certificate](receipt.json) binds the canister and result to the [expected hashes](manifest.json). It validates the computation's identity, without establishing that the assumed inputs are true.

From the repository root, use Node 24 for the replay and verification.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
make test27
```

With Python 3.12 and Zig 0.13.0, rebuild the Wasm and check its exact output. The two subsequent commands require live access to ICP.

```sh
make replay27
node growth/archive.mjs
node tests/growth-ui.mjs --live
```

The report generates `build/27/agent-growth.csv` with all plans and `build/27/months.csv` with the leading reference path. The dashboard also exports custom monthly trajectories. A hit or winning ID of −1 means none. Ratios in parts per million use 1,000,000 for parity. The value score uses billionths. Unit and cash displays round after calculation. Monthly tests tolerate 0.000001 of numerical noise. The [public checks](../../.github/workflows/icp-growth-verify.yml) compare outputs, replay 3,000 simulations and validate UI behavior, selection, cost and inventory conservation.

[Original design](PROTOCOL.md) · [Phase 26 demand study](../demand/) · [ICP cycles](https://docs.internetcomputer.org/concepts/cycles/) · [Network economics](https://docs.internetcomputer.org/concepts/network-economics/) · [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial)
