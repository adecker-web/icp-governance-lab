# Phase 33 audit · Cloud Engine revenue and Mission 70

[Dashboard and ledger exports](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?cashflow) · [Results](summary.json) · [Original signed study](../investigate33/)

## Who gets paid?

Under [Open Cloud §§3.2–3.3](https://opencloud.org/terms), DFINITY converts fiat payments to ICP and then cycles and transfers those cycles in full to the protocol. In a standard $100 rental, the providers selected for that engine split $80 according to their prices and the protocol burns $20 in cycles. A 25% markup on $80 gives the same $20. DFINITY participates as a supplier when its machines earn payouts. [Settlement history](https://opencloud.org/help/billing-balance-history) also includes ledger fees.

ICP supply falls at the conversion to cycles. Counting the later cycles burn again would inflate the effect. Credits may be prepaid or promotional and providers may reuse cycles. The ledger alone cannot establish cash sales, expenses, profit, funding strategy or management intent.

### Observed settlements

| December 1–30, 2026 UTC | Approximate USD equivalent |
| --- | ---: |
| DFINITY provider | $3,481.19 |
| Other providers | $1,494.71 |
| Cycles burned | $17,682.04 |
| Ledger fees | $0.06 |
| Total | $22,658.00 |

These 74 bills cover 423 transactions. DFINITY received 15.36% of settled rent and 69.96% of provider payouts. Five bills across two machine classes sent all value after fees to burn. A quote or an assigned node does not demonstrate payment. This snapshot uses one registry quote of 752,898,579,000 cycles per USD. Amounts are rounded independently. The settlement date can differ from the usage and funding dates.

The full window has 156 nonzero closed bills and 817 unique entries through December 30. [The registry](registry.mjs) reconciles each bill to [settlements](settled.json) in integer cycles. [The ledger check](settlements.mjs) uses journal references from `q6cfj-fyaaa-aaaar-qb77q-cai` and retrieves blocks from `um5iw-rqaaa-aaaaq-qaaba-cai`. It checks operation, registry sender, provider recipient where applicable, amount and fee. It excludes proxy movements, pending payments and returns. These are matched public query responses. A certified proof of the entire historical chain would require additional work. No customer names or payment card records are used.

## What changes in the economics?

[Mission 70](https://internetcomputer.org/whitepapers/mission70.pdf) targets a drop from 9.72% to about 2.92% under full realization. It retains staking. Review the [motion](https://dashboard.internetcomputer.org/proposal/140888), [legacy node reduction](https://dashboard.internetcomputer.org/proposal/141328), [provider floor](https://dashboard.internetcomputer.org/proposal/142681), [reward curve](https://github.com/dfinity/ic/blob/539df96322afb38c06bcb03f59ebeecb3c682884/rs/nns/governance/src/reward/calculation.rs#L74-L107) and [payment calculation](https://github.com/dfinity/ic/blob/539df96322afb38c06bcb03f59ebeecb3c682884/rs/nns/governance/src/governance.rs#L8428-L8440). Applying another 70% cut to the observed series would double-count reforms.

* [NNS records](nns.json) show 635,771.04 ICP in December mainnet provider rewards, including 12,116.39 ICP for DFINITY. These are separate from Cloud Engine payments. [Ledger and API windows](window.json) show net issuance of 944,542.44 ICP in 30 days. Residual minting is inferred by subtraction. It cannot all be attributed to staking.
* Supply grew 2.58% from January 1 through December 30. A separate annualized estimate using one available voting pool, December provider rewards and 30 days of burns is 4.67%. This is a sensitivity estimate. Outstanding maturity, future usage and different time intervals prevent treating realized growth as the Mission 70 score.
* The original test priced June–November provider payouts using the trailing exchange rate alone. Reconstructing each XDR amount with the larger of that rate and the applicable floor raises the annualized base budget from $17.02M to $18.60M. The floor rose from 1 to 2 XDR per ICP in July. Matching the restricted ICP payout at the study price would instead cost about $9.84M. This lower payout may be inadequate for provider costs. Neither estimate measures audited expenses.

### Staking exit at verified AI handover

[Seven replays](model.mjs) test all three services at every cent from $0 to $100, using 49,000 paying agents and 240 months. The comparison holds demand, price and total network value assumptions fixed across policies. It preserves principal, outstanding maturity and the original redemption assumptions. Only the benchmark earns new voting rewards. The reward-curve scenario uses the observed June–November share of available rewards and a midpoint monthly rate. The full-pool scenarios vary that assumption.

Restoring the nominal provider budget and applying the revised curve moves the best former-staker claim from 100.44% to 96.30% of continued staking at year 20. The $80.54 spending-controls fee still reduces supply by 15.33M ICP in year one. No eligible fee protects both groups in this case. Matching the lower ICP payout reaches parity from $67.00 for job delivery, but the optimum is near a fixed-price feasibility boundary. The model discards runs where the benchmark cannot cover locked principal. These ratios compare claims under assumptions and cannot predict market prices.

The separate direct-rental test assumes $58.8M of annual spending. Standard terms imply $47.04M for providers and $11.76M of cycles burned if all spending is rent. Zero net issuance in year one requires about $17.28M in additional ICP conversion at the study price, or 29.38% of that rent. This assumes current floor-limited public provider payouts, $662,585 for AI governance and prior maturity redemptions. The 20% additional-conversion preset is hypothetical and independent of the fee. The dashboard never adds this rental to revenue already counted in the agent service model.

## Reproduce

Run from `governor/` with Node 24. The first two commands run the offline replay after installing dependencies. The last command requires Python 3, curl and live access to public IC APIs.

```sh
npm ci --ignore-scripts --no-fund --no-audit
make testCashflow
make verifyCashflow
```

The offline check reproduces all 12,491 funded original combinations, exercises both provider policies, tests invalid settlements, renders dashboard controls and compares the regenerated report byte for byte. CSV files are written to `build/ce/`. The online checks query the NNS, independently compare monthly totals and proposals, check cycles blocks and match closed bills in that order. The temporary join index stays in the ignored build directory. Live rates, fleet counts and the latest reward event can change. The published snapshots retain the values used in this audit.

This follow-up changes the economic comparison and dashboard only. It leaves the original signed model, votes, trial, canister controllers and network parameters unchanged.
