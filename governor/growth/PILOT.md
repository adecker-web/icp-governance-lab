# A paid ICP workload pilot

[Phase 27 calculator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?growth) · [Operating model](README.md) · [Channel parameters](design.json)

## Offer a recurring job customers can verify

Test an agent service that monitors an external business feed, checks changes against customer rules, executes approved steps and produces a verifiable result for each job. Charge for metered production work with a customer-set cap. Start with read-only monitoring, replay and receipts. Give each buyer a usage quote, an observable completion criterion and a monthly export of successful work, failures and spend. External model and service charges stay outside the ICP consumption figure.

The acquisition unit is a distinct production workload under one payer. A worker process, retry, copy, test account, capped budget or unspent top-up cannot substitute for a paid workload. A buyer can fund multiple workloads. Require evidence of separate usage and a non-overlapping allocation of net external payments.

| Buyer route | First paid activation | What should earn a renewal |
|---|---|---|
| Developer teams | Publish a discoverable canister interface, a sample input with a known result and a cost estimate. Measure the first repeated production job after the trial. | Budget alerts, reliable scheduled execution, replayable receipts and retries without duplicate billing. |
| Agent platforms | Offer a connector to one runtime. Map its workspace budgets to individual workloads, then reconcile a month of paid usage. | Per-agent reporting, opt-in top-ups and exportable history. Add unrelated distributors before relying on any one platform. |
| Enterprise fleet operators | Move one recurring workflow under capped spend, test recovery, then expand only for verified production tasks. | Service reviews, policy enforcement, reconciled usage and restoration after failure. Track the parent operator across all accounts. |

Use [ICP service discoverability](https://docs.internetcomputer.org/guides/frontends/service-discoverability/), [canister funding](https://docs.internetcomputer.org/guides/canister-management/cycles-management/) and [cycle cost accounting](https://docs.internetcomputer.org/references/cycle-costs/) as implementation references. This study does not launch or charge for a service.

## First six months of the reference path

Treat these as falsifiable assumptions. They are neither orders nor measured conversions. The managed program charges $3 per active agent monthly for support in addition to sales costs.

| Channel | Cumulative qualified evaluations | Pilot rate | Close rate among pilots | Paid start lag | Agents per buyer | Paid agents in month 6 |
|---|---:|---:|---:|---:|---:|---:|
| Developer tools | 21,000 | 25% | 10% | 1 month | 2 | 726 |
| Agent platforms | 210 | 25% | 20% | 3 months | 160 | 476 |
| Enterprise fleets | 175 | 20% | 20% | 5 months | 240 | 80 |

Through month six the model incurs $1,152,250 in acquisition, overhead and support for $258,341 in gross customer purchases. This is an expensive ramp. Purchases of cycles provide burn, so the program cannot also treat those dollars as a discretionary marketing budget. The model funds program costs through separate issuance. No allocation has been approved.

- **Months 1–3.** Confirm usage is incremental, buyers pay from outside the program and the metered cost fits their budget. The model reaches about 149 paid developer workloads by month three. It expects no fleet closes yet.
- **Months 4–6.** Reconcile platform and fleet arrivals against the pipeline. By month six the reference path has about 1,282 active workloads from 367 buyer equivalents. Compare repeat payments across cohorts of equal age. A five-month sales lag leaves too little history to infer durable fleet retention here.
- **Months 7–12.** Compare paid renewal, net receipts and costs with the 8,732-workload month-12 path. Use observed replacement demand and independent operator concentration to rerun the calculator. Track buyer counts separately from seat expansion. Distinguish an additional subscription at an existing customer from the first invoice at a new one.
- **Months 13–48.** Compare channel capacity and actual churn against the monthly CSV. Model the loss of each large partner individually. Test recovery from outages and cap the share of demand dependent on any one operator according to the available buffer. Verify at least 42,605 paid workloads at month 36 and each following month. Governance readiness remains a separate decision.

## Check that a $100 bill is plausible

At the [December 30 conversion](https://www.imf.org/external/np/fin/data/rms_mth.aspx?reportType=CVSDR), $100 translates to roughly 75.46 trillion cycles at one trillion cycles per XDR. This is a substantial recurring workload. A subscription price alone tells us little about burn. Measure actual work and fresh conversion receipts independently.

For scale, an illustrative version 2 fully replicated HTTPS outcall with 13 nodes, 2,000 request bytes, 8,000 raw response bytes, 4,000 transformed bytes, 500 ms round trip and one million transform instructions costs about 85.83 million cycles using the [published formula](https://docs.internetcomputer.org/references/cycle-costs/). A $100 bill entirely used for these calls would imply about 879,000 calls per agent per month at the initial tariff. Across 46,866 agents that would average about 15,900 calls per second over 30 days. This example excludes other work and does not demonstrate throughput or recommend unnecessary requests. Benchmark the actual mix, prices, latency and available capacity. If customers only need a handful of calls, that use case cannot justify this budget.

## Keep a monthly evidence ledger

Use local, pseudonymous buyer and workload identifiers with a private mapping to the payer. Keep individual customer records out of GitHub. Publish only aggregated, permissioned evidence. Record channel, acquisition period, first production job, settled external payment, refunds, credits, completed work, unique cycle conversion allocation, costs and renewal status. Reconcile a pooled top-up once across the workloads it actually serves. Keep any previously funded or third-party portion separate. Track accounts diversifying across multiple platforms without duplicating the same work.

1. Report paid starts, surviving accounts, cancellations, seat contractions, expansions and reactivations separately. Reconcile opening plus net changes to closing balances. Track both buyer retention and workload retention, along with 30-, 90- and 365-day cohorts.
2. Divide eligible customer-funded fresh conversions by net external billings. Compare the fraction with the 83%, 86% and 97% thresholds for the three efficiency alternatives. Test actual bill-size dispersion and available capacity before extrapolating to 20 years.
3. Randomize rollout or use matched operators where feasible to measure which product capabilities change paid demand. A commercial experiment cannot directly identify the causal effect of a future governance transfer. Keep the 100% shared-demand stress visible and treat claimed exit-specific demand as unproven.
4. Re-estimate conversion, retention, lead ceilings and spend from audited observations. Model correlated outages and cancellations. Reassess the public forecasts whenever the observed ranges invalidate the acquisition or supply assumptions.

A successful pilot cannot authorize spending, change a neuron's status or replace the [governance safeguards](../../MISSION.md).
