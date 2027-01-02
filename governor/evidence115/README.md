# Phase 115 · What can the records prove?

[Explore the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence115) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qx6gn-uiaaa-aaaeo-qabqq-cai) · [Public evidence](records.json) · [Findings and errors](results.json)

The reviewer follows references in NNS motions to retrieve economic evidence. It found three research paths in the [eight Phase 113 motions](../policy113/key.json). For each one, the evidence supports a narrower conclusion than a verdict on net benefit.

| Motion | What the reviewer established | What a decision still needs |
| --- | --- | --- |
| [#141307 · SNS services](https://dashboard.internetcomputer.org/proposal/141307) | At least 42 swap openings and 26 dated commitments by filing. These groups overlap. | Audited service costs, a billing rule and effects on project retention. |
| [#143662 · DOXA](https://dashboard.internetcomputer.org/proposal/143662) | 42 direct participants contributed 1,903.30108816 ICP after filing. | Evidence on eligibility, disclosure, feasibility and the consequences of intervention. |
| [#144944 · Gen1 renewal](https://dashboard.internetcomputer.org/proposal/144944) | Full nominal rates imply 4,388,601.6 to 4,526,150.4 XDR over 6,912 node-months. | Site allocation, adjustments, value of capacity and the cost of alternatives. |

The research runs on demand. [Filing extraction](filings.mjs) reads motion text, summary, title and date through NNS governance. It omits proposer identity, status, votes and tallies. [Rules](plan.mjs) select an allowlisted method from the text. The reviewer does not execute instructions in a proposal. It joins [Phase 114 labels](../policy114/comparison.json) only when the filing digest matches. DOXA had zero economic labels but a verifiable creation link. Five other motions remain outside the supported methods, including two with economic labels. This is a retrospective panel used to develop the rules. Coverage on new motions remains unmeasured.

## The two policy requests

**SNS services.** [#141307](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence115&proposal=141307) requests design work. A fee would require later review. We queried the [SNS-W registry](https://dashboard.internetcomputer.org/canister/qaa6y-5yaaa-aaaaa-aaafa-cai) and each listed swap. Of 56 deployments at observation time, 10 returned no usable lifecycle and another 14 lacked a termination timestamp. The reviewer counts a commitment only with a dated terminal record and committed state by the filing cutoff. Reconstructing dates from today's roster may omit earlier projects. No missing date counts as proof of inactivity.

The calculator asks what fee would cover an assumed annual cost if either observed group paid. Divide cost by the product of the assumed payer count and collection fraction. Round up to the next whole e8 when necessary. At the illustrative 10,000 ICP cost and full collection, the break-even fees are 238.09523810 and 384.61538462 ICP. Neither count identifies actual payers. Fee receipts alone are a transfer. A case for the policy needs evidence on the service and its effects.

**Swap safeguards.** [#143662](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence115&proposal=143662) asks for disclosure and conditional action. It does not change the swap by itself. [The collector](sns.mjs) resolved [creation proposal #143605](https://dashboard.internetcomputer.org/proposal/143605) and matched the root, governance and ledger IDs to the [swap](https://dashboard.internetcomputer.org/canister/axx2p-wiaaa-aaaaq-aaffa-cai). The swap opened August 24 and committed September 14, 2026 UTC, both after the August 23 filing. Summing each contribution reproduced the aggregate. Subtracting 0.00420000 ICP in fees left 1,903.29688816 ICP transferred. The Neurons Fund amount was zero. The million-ICP cap says nothing about realized losses.

The U.S. was absent from the configured restricted-country list. No inference about participant residence, legal eligibility or disclosure follows. The participant projection excludes identities. The detailed and aggregate queries come from the same swap and give an internal consistency check. There is no independent ledger reconciliation of the DOXA amounts.

## What it would cost to renew Gen1 nodes

[#144944](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence115&proposal=144944) names nine providers. It proposes renewing 12 of every 14 nodes for mainnet, or 288 of 336 slots, for 24 months from each provider’s existing expiry. Separate proposals would implement renewals and offboarding.

1. **Full regional schedule.** Read the [registry](https://dashboard.internetcomputer.org/canister/rwlgt-iiaaa-aaaaa-aaaaa-cai) type1.1 table at version 68017. The key was written at version 57918 on April 13, before the November 20 filing. Apply the closest available country or parent rate and include compatible regional exceptions. Take each provider’s low and high amount, then sum. The results bound location variation conditional on the stated regions, static rates and full payment. With the November quote of 1.9497 XDR per ICP and floor of 2 held constant, the range converts to 2,194,300.8–2,263,075.2 ICP. Actual dates, rates and performance will vary.
2. **Payment-based comparison.** For the last three periods before filing, convert each provider’s payment at the greater of the recorded quote and floor. Scale to its proposed share of slots for 24 months, truncating each provider to 0.0001 XDR. The median monthly projection is 4,226,328.6374 XDR. This assumes historical activity scales with slot count. Other services, eligibility and adjustments can change the result. The difference from the nominal range is not an estimate of savings.

[Governance records](rewards.mjs) for January through December 2026 sum to **1,530,803.81283353 ICP** for these providers across their services. [Ledger matching](ledger.mjs) uses the [index](https://dashboard.internetcomputer.org/canister/qhbym-qaaaa-aaaaa-aaafq-cai) only to locate candidates. It reads a block window from the [ICP ledger](https://dashboard.internetcomputer.org/canister/ryjl3-tyaaa-aaaaa-aaaba-cai) and designated archives. A match requires exactly one mint in that window to the specified destination for the exact e8 amount, from zero to under 600 seconds after the governance record. All 108 matched distinct heights. The window check does not establish global uniqueness. Historical payments cannot establish execution of the renewal.

## Forecast comparison

The first three periods initialize each method. For each later month, forecast nine provider amounts using only earlier periods, then average the individual absolute errors. December is the only post-filing period. These are retrospective calculations with a known panel and no new public forecasts.

| Mean absolute error, ICP per provider | Apr–Nov · 72 | Dec · 9 | Total · 81 |
| --- | ---: | ---: | ---: |
| Last payment | 1,884.62 | 866.39 | 1,771.48 |
| Three-month mean | 3,262.59 | 1,412.06 | 3,056.98 |
| Three-month XDR median | 3,681.77 | 1,153.78 | 3,400.88 |
| Adaptive selection | 1,884.62 | 866.39 | 1,771.48 |

The XDR model converts past ICP payments at their applicable rates, takes the median, then divides by the median quote subject to the last known floor. The adaptive method picks the smallest cumulative error so far, breaking ties in table order. It always picked the last payment here. The sample provides no evidence of improvement from adaptive selection. The providers share economic conditions, so the 81 errors are correlated.

## Verify the release

[Records](records.json) retain filing digests and public provider IDs, aggregate swap terms, dated swap states, registry rates and a payment projection. Each payment row gives the provider prefix, amount as an e8 digit string, block height and timestamp in UTC seconds. Payment destinations are used during retrieval and omitted from the archive. Every 100,000,000 e8 equals one ICP. Registry rates use ten-thousandths of XDR.

[Results](results.json) include findings, five summary rows, monthly tests and totals. The five rows contain SNS coverage, swap amounts and dates, nominal prices, historical comparison and four cumulative errors. A monthly test row contains the actual total, four predictions, four sums of individual absolute errors and the selected method index starting at zero.

The off-chain collector checks IC query signatures. The [Lab](Lab.mo) takes a fixed projection, calculates the monthly comparison and prices, and certifies the output together with the source digest. Its [four methods](evidence115.did) are queries. The [browser](api.mjs) verifies the IC certificate, Wasm hash, live subnet and result agreement. The [archived receipt](opening.json) attests to that checkpoint at observation time. It cannot establish the completeness of upstream data or certify a custom scenario. Live scenario queries are compared with local integer calculations.

Use the [existing toolchain](../bounded100/README.md#reproduction) with Node 24, Motoko 2.3.1, Python 3.11+ and Lean 4.19. From the governor directory, run the offline checks and optionally refresh the observations.

```sh
bash evidence115/verify.sh
bash evidence115/verify.sh --live
node evidence115/research.mjs --ids=141307,143662
```

The live check uses the archived roster and registry anchor. Differences in the source projection fail comparison and never replace the published snapshot. The last command writes a candidate projection and findings under `build/115/`. A custom run supports at most one linked swap and one renewal in a batch. Renewal replay requires a complete calendar year of rewards. Unknown layouts stay unresolved or stop extraction.

[JavaScript tests](../tests/evidence115.mjs) change future inputs at all nine cutoffs and reject 21 invalid projections. [Python](audit.py) recomputes the rows independently. [Motoko](../tests/Evidence115.mo) must reproduce the same output bytes. [Lean](Rules.lean) checks arithmetic and cutoff properties only. These checks confer no voting or transfer authority. The 90-day trial, earlier models and forecast ledger retain their existing behavior.
