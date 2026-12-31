# Phase 29 · Which verifiable services can justify $100 a month?

[Live dashboard and CSVs](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?verification) · [Registered protocol](https://github.com/adecker-web/icp-governance-lab/tree/058f0e92f9c4abada5728ba6c3da313308e9e148/governor/verification) · [Pilot](PILOT.md) · [Full results](summary.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/yf7ee-eaaaa-aaaeo-qaafa-cai) · [IC proof](receipt.json)

**Pilot spending controls first. Test independent quote checks alongside them.** The first has the most margin for error in buyer value. The second buys the most ICP compute among qualifying offers. Neither has demonstrated paying demand. No registered plan met the requirements for a full staking exit.

The SSGI Training Lab evaluated 51 single and two-service portfolios, five settlement terms and three efficiency investments under eight scenarios. Of the 765 plans per case, 153 use ordinary metered compute and 612 use an unimplemented charge. All 6,120 rows end governance staking at AI handover. Continued staking serves only as a control. No real proposal, payment, customer enrollment or change to ICP occurred.

## What could operators buy?

Each row represents one independent $100 workload. The price ceiling is estimated value divided by 1.20, retaining a 20% buyer hurdle. It is a testable threshold, with no observed willingness-to-pay data. The $5 seller hurdle is separate.

| Service | Work per month | Value to operator | Price ceiling | ICP compute | Seller contribution at $100¹ | Buyer and seller pass |
|---|---:|---:|---:|---:|---:|---|
| Spending policy enforcement | 20,000 decisions | $166.10 | $138.42 | $0.45 | $93.55 | Yes |
| Verified job delivery | 4,000 replays | $151.00 | $125.83 | $2.34 | $85.66 | Yes |
| Duplicate payment prevention | 5,000 purchase intents | $148.13 | $123.44 | $1.03 | $90.97 | Yes |
| Invoice reconciliation | 3,000 three-way matches | $124.80 | $104.00 | $0.95 | $65.05 | Yes |
| Independent quote checks | 12,000 three-source checks | $124.25 | $103.54 | $4.52 | $77.48 | Yes |
| Service level evidence | 86,400 three-step probes | $110.38 | $91.98 | $37.58 | $59.42 | No |

¹ After compute and assumed outside variable costs, before fixed costs, taxation and any hypothetical fee. Annualized gross billings are $58.8M only when all 49,000 qualify and pay. Exclude internal traffic, free or duplicated workloads and reused checks across a fleet.

**Example.** The spending-control service costs $100. Assume the incumbent misses 0.30 unrecovered incidents per month at $650 each and independent enforcement prevents 80% of that residual loss. That is $156 in expected benefit. Add 20 incremental minutes saved at $60/hour and $0.10 in avoided authorization requests. Subtract $10 for unnecessary reviews. The estimated total is $166.10. To clear $120, verify at least $109.90 in additional monthly loss reduction, equivalent to preventing 56.4% of the assumed residual exposure. Halving the expected protection benefit takes all six offers below $120.

## What ICP can verify

[Certified data](https://docs.internetcomputer.org/concepts/certified-data/) allows clients to check a canister's recorded state. Pin the [module, controllers and upgrade arrangements](https://docs.internetcomputer.org/guides/canister-management/trust-in-canisters/). [Replicated HTTPS calls](https://docs.internetcomputer.org/concepts/https-outcalls/) can agree on authorized, normalized results. Replicas contacting one provider still depend on that one provider. Validate independent origins, time alignment, source permissions and the meaning of the data separately.

The [Lab code](search.hpp) runs 48 **synthetic** decisions, including boundary times, policy version changes, authorization, invalid fields and a failing rule for each product. It binds all outcomes and the fixture digest to the certified record. The [browser](replay.mjs) independently checks the decisions. A passing example shows agreement on a narrow rule. No live evidence was adjudicated. See [the pilot plan](PILOT.md) for what remains to be built and measured.

## What reaches holders?

The primary case allows the same service demand under continued staking. The high-level findings are unchanged even with 25% of jobs attributable to the transition. **No ordinary metered plan achieves annual deflation throughout the 20-year horizon.** In the primary case 157 of 765 rows achieve that supply test with a hypothetical fee. Zero maintain both holder groups' cumulative paid-use parity every year.

The qualification test keeps at least 42,605 paying agents in months 36–47 and 49,000 every month from 48 through 288. The [Phase 27 funnel](../growth/) seeks 52,000 ready workloads including up to 3,000 standby customers. It charges full commercial and support costs and caps paying usage at 49,000. The $18.75M modeled program through handover reaches 48,012 payers by month 36. The available pool falls to about 49,438 after a 5% handover loss, keeping the full paid book if standby converts immediately. Without a reserve, paid usage falls to 46,586. With 70% of the expected wins, it falls to 43,265. These are expected values and omit correlated whole-account losses.

### Metered quote checks · plan 31

At unchanged rates and no upfront efficiency investment, 49,000 qualifying agents spend $4.90M per month, of which **$2.66M per year** converts to fresh cycles. Monthly volume is 588M comparisons and 1.764B logical source requests. The seller spends an assumed $18 per agent outside ICP. Validate these licensing and traffic terms. [Only fresh conversions and actual burned charges](https://docs.internetcomputer.org/concepts/network-economics/) reduce supply. The model attributes no burn to seller receipts or existing prepaid cycles.

Year-one supply grows by **20.85M ICP**. The worst annual shortfall against deflation is $29.23M in net burn. At 35% additional provider cost, holding acquisition, other issuance and prices fixed, the equivalent gap is $44.98M of extra annual fresh use, about 829,414 additional workloads at this profile. This is a static funding comparison. It ignores extra sales and support costs and would exceed the sampled capacity. It is not a feasible adoption forecast.

### Hypothetical service charge · plan 45

Model a **$70 charge within the same $100 payment** and 4M XDR in one-time efficiency spending. Each qualifying quote-checking seller would retain just $7.48. The $41.16M annual fee would be permanently burned in ICP, separately from $2.66M of fresh compute. This mechanism requires new approval, settlement and independent audit. It is not enabled. Apply the same terms to shared customers on both paths. Do not count the fee as additional paid compute.

| Quote checks, same customers on both paths | Net ICP in year 1 | Year 20 supply | Year 20 liquid comparison | Year 20 former staker comparison |
|---|---:|---:|---:|---:|
| Metered, no investment | +20.85M | 985.26M | +13.09% | −35.30% |
| Hypothetical $70 fee, 4M XDR investment | −4.83M | 315.52M | +19.07% | −23.49% |

These are separate scenarios with different burn paths before handover. Each control shares its own starting ledger. The second path covers the scale of forgone rewards but pays no replacement income. Among primary-case plans passing every condition except parity, it comes closest on the weakest holder comparison. **There is no qualifying winner.**

The comparison is discounted cumulative paid compute per diluted claim, against a control that continues paying rewards. The discount is 5%. Both sides include unpaid maturity. The former staker benchmark credits additional rewards. These percentages cannot predict token returns. The model omits market liquidity, selling behavior, price formation and heterogeneous reward histories.

## Exploratory thresholds after registration

These are follow-up diagnostics. They do not replace the original result.

- With 25% incremental demand, plan 45 misses parity by 1.13% at its weakest anniversary. Varying the shared share in percentage-point steps produces no passing plans at 74% shared and two conditional passes at 73% shared. The higher score at 73% shared is plan 45. Its weakest comparison is +0.87%. That requires **at least 27% of the jobs to depend on the transition** in this test. There is no evidence yet that this attribution is justified. A hypothetical charge alone cannot establish it.
- With identical sales, varying the fee in whole dollars from $0 to $100 on plan 31 gives $50–$72 for supplier feasibility, annual coverage and deflation. With 4M XDR investment that interval narrows to $59–$72. Neither interval establishes holder parity. Above $72 the quote-checking seller fails the $5 contribution test.
- The base conversion is 1.0579 XDR/ICP and $1.32517/XDR. Doubling XDR per ICP after handover with unchanged consumption turns plan 45's first year into **1.25M ICP of inflation**. The same external bill burns fewer tokens. The eligibility result also depends on genuine fresh purchases, program execution, adoption and replacement costs.

## Reproduction and evidence

[Buyer and resource assumptions](design.json) · [Capacity and cycle prices](../products/PROTOCOL.md) · [ICP cost schedule](https://docs.internetcomputer.org/references/cycle-costs/) · [Public ledger inputs](../economics/) · [Governance conditions](../../MISSION.md)

The economic ledger uses steady adoption, the existing 17-subnet snapshot and base rates throughout. Unlike the Phase 28 illustration, there is no 10% price increase. The service-probe case uses 64 KiB raw per step and a cheaper comparator. Other operating costs, instruction counts, external traffic, loss experience and effectiveness are hypotheses. The model does not reserve capacity. Eligibility for production requires independent load and recovery tests.

Use Node 24. To rebuild the Wasm use Zig 0.13.0 and Python 3.12. The final two commands read live IC certificates.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
make test29
make replay29
node verification/archive.mjs
node tests/verification-ui.mjs --live
```

The [C++ canister](lab.cpp) exposes only proof and results queries. It computes the grid and examples at installation. [Verification](receipt.mjs) checks the module hash, IC certificate, timestamp and digest of the independent full replay. The certificate covers eight input digests, 48 decision bytes, all plan fields and eight selection vectors. It proves that this calculation ran, with no endorsement of its economic assumptions. The dashboard explicitly identifies an archived proof if a live read fails.

The [report](report.mjs) generates `build/29/agent-verification.csv` and `build/29/months.csv`. Fields and scenario order follow [design.json](design.json). A −1 winner means none. Masks use one bit per service in input order. The unit economics and resource ratios represent the requested mix even if a line fails. Sales and actual conversions include qualifying lines only. Annualized dollar amounts use month 288. The supply gap holds the rest of that year's ledger fixed. Ratios in parts per million use 1,000,000 for equality. The value score uses billionths of XDR per diluted claim.

[The research reviewer](../sgm/agent-verification.mjs) preserves any technical hold and otherwise defers. At independently verified handover, end all new staking, extensions, stake-based voting and new rewards together. Allow withdrawal of all neuron principal, preserve maturity, keep paying providers and require separate nICP and cICP settlements. NNS authorization, tested recovery and independent governance remain mandatory.
