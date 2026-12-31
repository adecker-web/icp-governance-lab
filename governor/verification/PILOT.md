# Paid proof pilot for agent operators

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?verification) · [Assumptions](design.json) · [Analysis](README.md)

**First question.** Can an operator document at least $109.90 per month in additional prevented losses for one independently funded agent using spending controls? At the assumed time savings and review cost, this clears the $120 value threshold for a $100 bill. Test quote checking separately. Its buyer value has only $4.25 of headroom.

## Six offers at $100

The required loss reduction below is incremental to current safeguards and reflects the assumed displaced expense, saved minutes and false interventions. Confirm each component independently. Do not multiply an operator-wide benefit by fleet size.

| Offer | Operator and purchase reason | Minimum incremental loss avoided per agent-month | Evidence and disqualifier |
|---|---|---:|---|
| Spending policy enforcement | A procurement agent needs a demonstrable limit on payees and amount | $109.90 | Replay policy version, allowance, recipient, prior state and decision. Reject enforcement claims when a payment route bypasses the gate. |
| Duplicate payment prevention | A marketplace agent retries failed orders or times out during settlement | $106.88 | Reconcile a unique authorized intent against prior reservations and a trusted settlement record. Test concurrent retries and interrupted responses. Exclude ordinary retries already made safe by existing tooling. |
| Independent quote checks | A purchasing or routing agent risks paying an off-market quote | $106.00 | Verify units, timestamp, source identity and a 1% agreement band before use. Require distinct licensed sources. Multiple resellers of one upstream price do not establish independence. |
| Verified job delivery | A buyer needs reproducible completion evidence before accepting a contractor's automated work | $99.00 | Bind the specification, input, code version and expected output. Replay agreed deterministic steps. Exclude subjective quality and unverifiable external effects. |
| Invoice reconciliation | An accounts-payable agent needs proof an invoice matches an authorized purchase and receipt | $96.00 | Match independently authenticated records, line items, tax, currency and quantity. Detect reuse. Reject missing, forged or disputed records. A matching sum alone is inadequate. |
| Service level evidence | An agent operator needs independent evidence when a paid API violates service terms | $27.12 | Compare replicated service records with the contract, alert history and actual credits recovered. A probe cannot certify continuous uptime. The base case misses the buyer threshold. |

### Cost comparisons

- [AWS Verified Permissions](https://aws.amazon.com/verified-permissions/pricing/) lists $0.000005 per single request. At 20,000 requests the comparison is $0.10. This prices a permission check only. Any enforceable control premium requires separate evidence.
- [AWS Step Functions](https://aws.amazon.com/step-functions/pricing/) lists $0.000025 per Standard state transition in US East. Five transitions for each of 5,000 intents give $0.625 before free allowances. That estimates coordination cost only. No settlement savings are presumed.
- [Checkly pricing](https://www.checklyhq.com/pricing/) and [usage rules](https://www.checklyhq.com/docs/admin/usage/) give a monthly equivalent of $67.20 for a 25,000-request annual plan at $24 plus 24 additional 10,000-request packs at $1.80. This covers 259,200 requests. Confirm availability, contract terms, origin coverage and enterprise discounts before use.
- Displaced expense for the remaining three services is zero in this study. For invoices the $34 outside-cost assumption includes $30 for 3,000 pages at [Textract's illustrative $0.01 per expense page](https://aws.amazon.com/textract/pricing/). All other costs, prevention probabilities and time savings require invoices and observations.

## A 90-day experiment before expansion

1. **Days 1–14.** Recruit independent operators already incurring unrecovered losses. Record all invitations, refusals and the best incumbent quote. Seek a first cohort of 10 operators and up to 100 separate paying workloads. Verify the right to use any records. Keep private payloads outside the public research repository. Agree on a full-price payment and two renewal opportunities. No recruitment or billing has occurred.
2. **Days 15–30.** Start with authorized replay and synthetic sandbox requests. Run the incumbent and the proposed check on the same decisions. Keep payments under existing controls. Compare rejects against subsequent independent adjudication. Credit no benefit for a decision the incumbent already stopped.
3. **Days 31–60.** Measure time saved, false holds, recoverable amounts, true residual loss and delayed orders. Count a prevented loss only with documented counterfactual evidence. Do not infer prevented dollars from gross transaction value. Require independent review of disputed cases. A historical replay alone cannot establish causal savings.
4. **Days 61–90.** Observe full-price renewals, churn, refunds and support costs. Keep incomplete cohorts censored. Reconcile paid usage to fresh conversions and any inventory drawdown. Measure actual request costs, capacity, upstream permissions, data freshness and downtime. Include all outside charges. No hypothetical fee can be counted as revenue or burn.

For each operator and workload month retain a pseudonymous job identifier, product, rule version, prior control outcome, observed outcome, loss and recovery, independent disposition, buyer minutes saved, false-review cost, settled external payment, refunds, useful work, new conversions, variable costs and renewal status. Release consented aggregate data. Report uncertainty clustered by operator, including zero-loss months. Stop expansion when savings rely on one outlier or unverified attribution.

The commercial pilot should clear $120 in incremental monthly value and $5 contribution per paid service, with real repeat purchases. The model does not infer 49,000 customers from a pilot. It also gives no credit for demand caused by ending staking unless an independently reviewed comparison supports that claim. No burn policy, asset action or NNS change is part of this experiment.
