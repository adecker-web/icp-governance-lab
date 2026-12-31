# Phase 28 · What would 49,000 AI agents buy for $100 a month?

[Interactive dashboard and CSVs](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?products) · [Pilot](PILOT.md) · [Registered protocol](https://github.com/adecker-web/icp-governance-lab/tree/89aaf35574621a4ef2f87d2ba8beac9d0bc3cada/governor/products) · [Results](summary.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/ym4py-siaaa-aaaeo-qaaeq-cai) · [IC certificate](receipt.json)

**Pilot independent API monitoring for production agents.** Give an agent evidence that a tool returned a valid result before it places an order or releases a workflow. The sellable benefit is faster incident diagnosis and fewer failed jobs. Repeating generic uptime checks would be difficult to sell for $100. The most important open question is whether the receipt saves operators enough money relative to their cheapest working alternative.

The Training Lab tested 252 allocations across six products, three efficiency budgets and eight scenarios. Two of 756 plans qualify under the reference assumptions. Both rely entirely on monitoring. **None qualify in any of the seven stress cases.** We have no observed evidence that 49,000 agents or their operators will pay this price. The scenarios have no assigned probabilities.

## Six competing offers

Each row is one proposed workload for one month. The buyer test requires $120 in displaced spend plus incremental time saved, valued at $1 a minute. The seller test requires at least $5 remaining after compute and other variable expense. Compute here includes a hypothetical 10% tariff increase after handover. The last column tests a whole book of that product.

| Service | Useful monthly work per agent | Alternative | Extra minutes assumed | ICP compute | Other expense | Left of $100 | Main constraint |
|---|---|---:|---:|---:|---:|---:|---|
| API reliability monitoring | 86,400 three-step checks | $103.68 | 30 | $89.62 | $3 | $7.38 | Price, payload size and permission to replicate |
| Verified web changes | 100,000 page observations | $99 | 30 | $88.75 | $3 | $8.25 | 5.21× delivered-data budget |
| Durable workflows | 2.5M durable actions | $125 | 30 | $5.71 | $4 | $90.29 | Too little ICP demand for deflation |
| Invoice reconciliation | 6,000 pages | $60 | 90 | $1.95 | $64 | $34.05 | Most delivery spend goes to external OCR |
| Policy-controlled signing | 2,000 approvals | $1.03 | 45 | $76.39 | $6 | $17.61 | Buyer value below hurdle and 10.8× signing budget |
| Audit archive | 40 GiB retained and 25,000 index writes | $0.64 | 30 | $48.32 | $3 | $48.68 | Buyer value below hurdle and 131× memory budget |

The $100 price, work profile, extra time saved, seller costs and retention assumptions are illustrative. Low compute cost is attractive for customers and sellers. The ranking asks how much fresh demand reaches ICP, so a highly profitable software product can rank poorly. No separate on-chain work is assumed for unused subscription revenue.

## What a $100 payment means

**Bundled offer.** Two checks a minute, each with three permitted, read-only requests, imply 259,200 logical calls per 30 days. At 256 KiB raw per step, 2 KiB of delivered evidence, 500 ms round trip and the [fixed costs](design.json), compute costs $81.48 at the base tariff and $89.62 at the higher one. With $3 of other costs, the vendor retains $7.38 before fixed costs and taxes.

At 49,000 agents this means $4.90M of monthly bills, $58.80M annualized and **$52.70M annualized fresh ICP conversions** if all compute needs new cycles. The first actual simulated year after handover has $57.29M in bills and $51.35M of fresh demand after customer losses. [ICP is burned at conversion](https://docs.internetcomputer.org/concepts/network-economics/). Do not count consumption of old balances, subsidized traffic or outside services as new burn.

**Direct $100 of compute.** A self-hosting operator would need approximately 96,408 useful checks per month per workload at the higher tariff, with proportional storage and about $3.35 extra for other delivery costs. That gives $58.80M annualized for 49,000 workloads. As a resource-only illustration with the same funnel, year-one supply falls 4.82M ICP. This bypasses the vendor and buyer screens. It requires a separate budget for other costs. For the original bundle, 54,674 steady agents would generate equivalent annualized fresh demand at 100% fresh. Do not manufacture work or increase response sizes to meet a target.

## Which plan best serves holders?

The [full exit mandate](../../MISSION.md) applies to every plan. On independent AI handover, end new stakes, rewards and stake-weighted votes together, release all principal, preserve earned maturity, maintain providers and require separate DAO-backed wind-downs for nICP and cICP. The control continues staking for comparison. [SSGI's advisory reviewer](../sgm/agent-products.mjs) preserves technical holds and otherwise defers. No product result grants voting authority.

| Monitoring plan | Efficiency investment | Net supply change in year 1 | 20-year discounted paid compute per claim, XDR | Decision |
|---|---:|---:|---:|---|
| 376 | 0 XDR | −2,866,253 ICP | 0.823015 | Pass, more first-year headroom |
| **377** | **1M XDR** | **−1,920,984 ICP** | **0.825701** | Highest eligible score |
| 378 | 4M XDR | +914,823 ICP | 0.827883 | Fails annual deflation |

Plan 377 assumes a 2.6% efficiency saving on existing provider expense from year two. Its score exceeds 376 by only 0.33%. Verify those savings before committing capital. All plans pay full acquisition, support, incremental provider costs and 500,000 XDR a year for replacement governance. At least 21.53M XDR of annual incremental coverage remains in the leading case. This covers the scale of new awards in the benchmark. **Burn does not compensate any individual holder for lost rewards.**

| Years after handover | End supply | Change that year | Liquid comparison | Former staker comparison |
|---:|---:|---:|---:|---:|
| 1 | 590.11M ICP | −1.92M ICP | +49.10% | +40.46% |
| 5 | 569.10M ICP | −5.83M ICP | +57.33% | +33.44% |
| 10 | 534.65M ICP | −7.58M ICP | +67.61% | +27.52% |
| 20 | 440.02M ICP | −11.10M ICP | +88.98% | +21.53% |

These comparisons measure cumulative discounted paid use per claim. The denominator includes unpaid maturity. The control awards additional claims to stakers. The proxy values use of the network, with no assumption that holders receive these dollars. It cannot estimate equilibrium price, returns, distribution of liquidity, selling pressure or effects on collateral.

## What could reverse the result?

- **Commercial competition.** [AWS](https://aws.amazon.com/cloudwatch/pricing/) illustrates $0.0012 per canary run in US East. Before free allowances and ancillary charges that gives $103.68. At [Checkly Starter annual pricing](https://www.checklyhq.com/pricing/), $24 plus 24 additional 10,000-request packs at $1.80 is $67.20. [Each request in a multi-step check counts](https://www.checklyhq.com/docs/admin/usage/). With a 25,000 allowance this covers 259,200. At 30 minutes saved, modeled value falls to $97.20 and **zero plans pass**. Saving 52.8 minutes over that alternative restores the buyer hurdle. Check contract limits, fleet discounts, data policies and result quality. These are cost anchors, with no proof of equivalent coverage or demand.
- **Traffic economics.** At 49,000 active workloads, serve 4,900 logical HTTPS calls per second, potentially 63,700 upstream requests/s across replicas. Each workload imposes about 823 GiB/month on upstream services. Extra seller expense above $0.00289/GiB breaches the margin hurdle. Even a hypothetical extra $0.01/GiB turns contribution negative. At a smaller 64 KiB response the compute bill falls to $41.34, leaving year-one supply **up 11.58M ICP**. Failed requests, retries, egress fees, reservations, callback and orchestration costs need real measurements.
- **Price feedback.** The inherited fixed 1.0579 XDR per ICP and $1.32517 per XDR imply about $1.40 per ICP. Hold physical use and XDR costs fixed and double the post-handover conversion rate. Year-one supply now grows by **2.72M ICP**. The first year is binding at about 1.261 times the base rate because old maturity still converts in ICP. This one-variable calculation ignores demand feedback and is no price target.
- **Fresh and incremental demand.** In one-percentage-point tests, plan 377 needs at least 95% fresh conversions. With only 75% fresh, year-one supply grows by 7.27M ICP. No more than 89% of sales can also be won under staking. At 100% shared, the former-staker comparison falls to −12.62%. Attribution is unverified. Model 100% shared until matched cohorts justify a lower figure.
- **Service concentration.** No mix capped at 60% per line qualifies. A separate 1,485-plan search pairs monitoring with one secondary service at a time in 1% increments. The largest passing shares are 9% web changes, 12% workflows or 11% reconciliation. These limits cannot be combined. The 44,590 monitoring plus 4,410 web-change mix with 1M XDR investment scores just 0.13% below plan 377. Both depend on HTTPS delivery.
- **Retention.** The [Phase 27 funnel](../growth/) targets 25% developer, 50% platform and 25% enterprise with managed support. It spends $18.07M across 48 months. About 6,329 operator equivalents fund 49,000 agents at handover. A modeled shock takes active agents to **45,137** before recovery in month 55. This clears the inherited 42,605 floor. No registered plan keeps 49,000 continuously. A separate funnel-only test needs **53,194** before the shock to preserve 49,000. This uses expected values and does not guarantee survival of whole accounts.
- **Other stresses.** Without extra time saved, neither monitoring nor web evidence clears the hurdle. At 75% usage the buyer sees too little value. At 125% the vendor loses money on monitoring. Halving planning capacity or cutting close rates to 70% also eliminates every registered option. The reference plan passes at 93–102% utilization on the one-point grid. The estimates are highly sensitive to assumptions.

## Inputs and verification

[Capacity sample](capacity.json) uses 17 of 41 [reported subnets](https://ic-api.internetcomputer.org/api/v3/subnets) on December 30 UTC. [Selection code](capture.py) keeps public, unspecialized 13-node application subnets with all nodes up, excluding SEV. Run `python3 products/capture.py` for a new, unpinned comparison in the build directory. [Resource limits](https://docs.internetcomputer.org/references/resource-limits/), [pricing](https://docs.internetcomputer.org/references/cycle-costs/), [HTTP payload code](https://github.com/dfinity/ic/blob/539df96322afb38c06bcb03f59ebeecb3c682884/rs/types/types/src/batch/canister_http.rs) and [historical signing throughput](https://forum.dfinity.org/t/chain-key-signing-performance-improvements/64672) inform the [planning assumptions](PROTOCOL.md). The raw 100 MiB/s per replica, delivered 1 MiB/s per subnet and available capacity shares are illustrative. Aggregate spare capacity ignores placement, load peaks, future growth and upstream quotas.

Other price anchors as reviewed December 30, 2026 are [Firecrawl Standard](https://www.firecrawl.dev/pricing) at $99 for 100,000 basic pages on monthly billing, [Temporal](https://temporal.io/pricing) at $50 per million actions, [Textract](https://aws.amazon.com/textract/pricing/) at $0.01 an expense page, [KMS](https://aws.amazon.com/kms/pricing/) at $1 per key plus $0.15 per 10,000 ECC requests, and [R2](https://developers.cloudflare.com/r2/pricing/) at $0.015 per decimal GB-month. Exclude free tiers and add-ons for these comparisons. [Historical FX](https://www.imf.org/external/np/fin/data/rms_mth.aspx?reportType=CVSDR) and [ledger calibration](../economics/) follow the existing lab. See the [full input table](design.json).

The [Training Lab C++ code](search.hpp) runs in Wasm at initialization and upgrade. It reconstructs the acquisition path and both ledgers from the pinned inputs. The query-only module certifies 6,048 rows and eight rankings. The [independent browser calculation](replay.mjs) checks every output against the IC certificate and module hash. An archived certificate can establish a past match. The UI identifies this fallback. The certificate authenticates the calculation only. The supplementary searches, price and transfer tests and monthly details are reproducible off-chain diagnostics.

Use Node 24. The full Wasm rebuild requires Zig 0.13.0 and Python 3.12.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
make test28
make replay28
node products/archive.mjs
node tests/products-ui.mjs --live
```

The last two commands require live IC access. The registration is in [PROTOCOL.md](PROTOCOL.md). The [report](report.mjs) writes `build/28/agent-products.csv` and `build/28/months.csv`. A winner of −1 denotes no eligible plan. Mask bits begin with the first row of [design.json](design.json). Unit costs and resource ratios describe all requested slots. Customer counts, annualized last-month bills and recognized fresh conversions include commercially eligible slots only. Resource and holder ratios are in parts per million. The discounted score is in billionths of an XDR per claim. Unqualified paths are retained to show shortfalls.
