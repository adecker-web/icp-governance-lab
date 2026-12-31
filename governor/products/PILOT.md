# Paid pilot · An independent check on the tools an agent uses

[Research results](README.md) · [Interactive price test](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?products#trial28) · [Data and model](design.json)

## First offer

Sell a $100/month reliability service to operators of autonomous purchasing, routing or order-processing agents. Start with the operators whose own records show recurring losses from failed tools, stale quotes or inconsistent results. Agents should be able to discover a quote, request a check under a capped operator budget, read the receipt and choose whether to pause, retry or use a fallback. The operator approves funding. No custody or transaction authority is needed.

Each check reads an authorized status endpoint, retrieves a synthetic sandbox quote and verifies a corresponding result against a fixed policy. Use read-only endpoints with explicit permission for replication. Avoid repeating any real purchase or triggering side effects. A signed, time-stamped job record should identify the policy version, response digest, result and any disagreement. Keep private payloads out of receipts and out of the public study. A receipt establishes the observed result within the agreed scope. It cannot prove truth at the source or guarantee the next call will work.

Sell the avoided incident and a faster recovery. Let buyers export receipts, receive machine-readable alerts, set retry limits and revoke funding. Charge once for a distinct job. Explain whether each endpoint is checked independently or shared across a fleet. If one check serves 200 agents, measure its resource use once. Cancel silent duplicates. Subsidies, refunds, unused credits, internal transfers and manufactured traffic do not qualify.

## Proposed 90-day test

No customer has been contacted, no product has been provisioned and no pilot spending has been authorized.

| Period | Work | Evidence to retain |
|---|---|---|
| Days 1–14 | Invite 10 independent operators across at least two distribution channels to each nominate up to 10 distinct paid workloads. Ask for a competing quote and a sample of historical incidents. | Number approached, signed pilots, refusals, actual tool contract and buyer budget. Keep all eligible invitations in the denominator. |
| Days 15–30 | Use a permitted test endpoint to measure latency, useful payload sizes, retries, failures, fresh top-ups and upstream bytes. Match a small production group with its existing monitor. | Per-job cost, unique production jobs, missed incidents, false alarms, latency percentiles, bandwidth invoice and status under partial failure. |
| Days 31–60 | Run at the full unsubsidized $100 price, with one group keeping its incumbent alongside this service. Verify incident receipts with an independent reviewer. | Paid starts, first renewals, refunds, emergency stops, time to recovery, verified minutes saved and financial losses avoided without double counting. |
| Days 61–90 | Observe a second renewal for customers whose initial payment was early enough. Offer export and cancellation. Record reasons for churn and compare cohorts. | Month-three revenue, retained buyers and paid workloads, net ICP conversion share, margin, support burden and largest customer share. Mark incomplete cohorts as censored. |

Aim for a first full-price payment at enrollment so that two renewals fit within 90 days. Report operator and workload retention separately. Publish only aggregate, consented results. An early pilot can falsify the proposition. It cannot establish the churn rate or market size needed for 49,000 workloads.

## What must be true before scaling?

1. **Customer economics.** Require measured avoided cost plus incremental time or loss reduction of at least $120 a month per billed workload. Against the $67.20 annual-plan alternative that means an additional $52.80 of economic benefit. At $60/hour that is 52.8 minutes. Use the lowest comparable price actually available, including negotiated fleet discounts. Test whether the evidence changes what agents do.
2. **Supplier viability.** Require $5 or more of monthly contribution after all variable costs, including refunds, support outside the adoption program, bandwidth, retries, storage and compute at the higher tariff. The modeled margin has only $2.38 above that floor. Independently stress the opportunity cost of funding cycle balances. Do not transfer a large bandwidth bill to customers without including it in the buyer test.
3. **Real resource use.** The reference depends on 86,400 checks/month, three steps per check and 256 KiB of useful raw data per step. Confirm useful bytes with small consented samples. Never increase job count, body size, retention time or replica count to create demand. Run the measured profile back through the lab. At 64 KiB per step the economic result fails even though seller margin improves.
4. **Fresh demand.** Reconcile customer payment, actual work, inventory drawdown, refunds and new ICP-to-cycle conversions. Count each conversion once. The 1M XDR plan needs at least 95% of compute bought fresh in the one-point sensitivity test. Demand also available under staking belongs in the control. Without credible evidence of a causal difference, report the 100%-shared comparison prominently.
5. **Reliability.** Establish service objectives with buyers before observation. Measure incident precision, recall against a labeled incident log, tail latency, safe recovery and permission for replicated calls. Test bursts and replica disagreement within buyer-approved traffic limits. Projection to 49,000 needs provider commitments, independent load tests and an allocation plan. A network snapshot alone is insufficient.

If these conditions hold, progress from the first 100 paid jobs to 1,000, then 10,000 independently funded agents. Re-estimate costs and retention at each step. For a second line, test web-change evidence for purchasing agents. The reference pairing tops out at 4,410 web-change workloads with 44,590 monitoring workloads. Recheck the combined load before any expansion.

## Research decision

Keep the full staking exit as the objective. The economic study recommends a pilot and defers transition authority. A 90-day commercial test cannot establish 12 months of retained paid usage, independent AI governance, safe handling of maturity or a working nICP/cICP exit. [The governance requirements](../../MISSION.md) apply independently.
