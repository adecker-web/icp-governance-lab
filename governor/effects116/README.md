# Phase 116 · Effects of two node reward policies

[Interactive comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?effects116) · [Isolated SSGI Training Lab](https://dashboard.internetcomputer.org/canister/q65nr-caaaa-aaaeo-qabra-cai) · [Source records](records.json) · [Results](results.json) · [Policy decisions](decisions.json)

**For July through December 2026, the two changes together reduced modeled provider issuance by about 1,064,658 ICP.** The ledger shows 3,426,858.84299304 ICP minted for these provider rewards. The comparison changes the payment rules while keeping the providers, service days, performance, affected cohorts, exchange quotes and settlement dates fixed.

| Floor in XDR per ICP | Temporary reduction | Six payments combined, ICP | Additional ICP vs actual |
| ---: | ---: | ---: | ---: |
| 2.00 | 50% | 3,426,858.84 observed | 0 |
| 1.00 | 50% | 4,064,589.65 | 637,731 |
| 2.00 | 0% | 3,808,100.29–3,808,100.42 | 381,241–381,242 |
| 1.50 | 25% | 4,218,029.94–4,218,030.08 | 791,171 |
| 1.00 | 0% | 4,491,516.73–4,491,516.87 | 1,064,658 |

The 1.50 floor and 25% reduction are illustrative alternatives. Ranges capture daily rounding alone. Under either rule, changes in provider retention, future performance or market prices could alter the result. The replay cannot estimate these responses, the net value of network resilience or the effect of ending staking.

## How the policies interact

[Proposal #142681](https://dashboard.internetcomputer.org/proposal/142681) changed the node reward exchange floor from 1 to 2 XDR per ICP. The first higher floor in this panel appears in July. In October the quote reached 2.2732, exceeding both floors. The floor had zero effect that month.

[Motion #142724](https://dashboard.internetcomputer.org/proposal/142724) called for a 50% reduction for three months after two missed readiness tests. The motion itself did not transfer funds. The [published reward implementation](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/node_rewards/canister/src/canister/mod.rs#L214-L474) lists four successive cohorts. The first window began July 15, after the July payment's last service day. We model removal or weakening of the implemented mechanism across all four cohorts. How providers would have responded to a different vote is unknown.

We counted 2,601 affected provider-days on the monthly payee lists, including 1,095 in overlapping windows. A day covered twice still receives a single 50% reduction. Removing both changes adds about 45,686 ICP more than adding the two isolated differences. At the lower floor, each unit of restored reward converts into more ICP. The joint comparison accounts for that interaction once.

## Reconstructing payments

The [collector](collect.mjs) joins three public IC sources with signed queries. It checks the NNS filing and execution times, matches earlier filing digests, reads dated calculations and uses the archived [Phase 115](../evidence115/) block heights only to locate windows. The published code revision is a pinned reference for the replay. It does not establish the exact binary installed historically.

1. [Daily calculations](daily.mjs) use the Node Rewards Canister's reported base and adjusted totals, with the algorithm version recorded for each settlement. The 365 service days run from December 14, 2025 through December 13, 2026. The NRC [sums daily totals](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/node_rewards/canister/src/canister/mod.rs#L586-L640) per provider. Two provider-period totals, in January and October, were outside the corresponding NNS payee lists. Both are recorded separately. No payment or reason for omission is inferred.
2. [NNS governance](chain.mjs) supplies monthly payees, quotes, floors and rewards. For each payee, compute `floor(adjusted × 100000000 / max(quote, floorRate))` with XDR amounts and exchange quotes in ten-thousandths. The [rate selection](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/nns/governance/src/governance.rs#L7838-L7866) and [integer conversion](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/nns/governance/src/governance.rs#L8428-L8440) are applied before summing. No scenario crosses the recorded per-provider limit.
3. The [ledger reader](../evidence115/ledger.mjs) checks 361 heights around each monthly anchor, including designated archives. Each reward must match exactly one mint in that window by destination, amount and delay under 600 seconds. The 1,239 entries matched 1,239 distinct heights. Of these, 944 had positive amounts and 295 had zero amounts. A zero entry is never treated as a positive payment.

After truncation, an affected daily total `y` implies a pre-reduction amount in `[2y, 2y+2)`. Removing the cut yields either `2y` or `2y+1` integer units. A 25% cut yields either `floor(3y/2)` or the next integer. The [model](model.mjs) counts odd daily totals to preserve the order of rounding. No inference about a wider economic confidence interval follows.

## What was predictable at filing?

Both retrospective projections use the six payment periods that predate the July 3 filing and the proposed floor. Neither receives subsequent rewards, future quotes or the later reduction lists. Only the observed path can be scored.

| Projection for July–December | Predicted ICP | Actual minus prediction, ICP |
| --- | ---: | ---: |
| Repeat January–June conditions | 4,604,511.34 | −1,177,652.50 |
| Repeat June six times | 3,920,485.31 | −493,626.46 |

The June projection came closer and still overshot by 14.4%. Only one six-month outcome was tested. This was designed after the period ended and creates no entry in the public forecast ledger.

## Decisions with no direct payment

The [decision comparison](decisions.mjs) distinguishes an observed vote from possible actions after it. Each alternative is a research scenario.

- [#141307](https://dashboard.internetcomputer.org/proposal/141307) was rejected. Adoption would have requested a study. Either vote leaves the immediate fee change at zero. The alternative is a cost audit with no commitment to charge projects.
- [#143662](https://dashboard.internetcomputer.org/proposal/143662) was adopted. The DOXA swap opened 38 hours, 16 minutes and 3 seconds after filing. The decision took 96 hours, finishing 57 hours, 43 minutes and 57 seconds after launch. The timing test compares an alternate delay with this observed opening. Even a timely decision would have required a separate intervention. Contributions do not establish residence, eligibility or harm.
- [#144944](https://dashboard.internetcomputer.org/proposal/144944) was adopted. A hypothetical 12-month renewal halves the proposed 6,912 node-months before any extension. Future capacity, replacement costs and implementation remain uncertain.

## Reproduction

From the governor directory, use the [existing setup](../bounded100/README.md#reproduction) with Node 24, Python 3.11+, Motoko 2.3.1 and Lean 4.19.

```sh
bash effects116/verify.sh
bash effects116/verify.sh --lab
bash effects116/verify.sh --live
```

The default run uses the saved data. The second adds live Lab checks. The third also retrieves the pinned source revision, all daily calculations, NNS records and ledger windows. The fresh projection must equal the saved records. Raw provider IDs and addresses are excluded from the release. Monthly rows contain block height, delay in seconds, minted e8s, adjusted XDR units, adjusted units on covered days, counts of covered days, odd covered totals, overlapping days and days present. Each ICP is 100 million e8s.

The [Lab](Lab.mo) recalculates the comparison at installation and certifies the records digest and output rows. The [browser](api.mjs) checks the certificate, code hash, subnet and agreement with local results. The [saved certificate](opening.json) binds the calculation to the snapshot. Source completeness requires separate verification. [Python](audit.py) uses rational endpoints, [Motoko](../tests/Effects116.mo) reproduces the exact output, and [Lean](Rules.lean) checks seven arithmetic or timing properties. This release has four query methods and no voting, payment or trial controls.
