# Phase 24 · The economics of ending ICP staking

[Compare the scenarios](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?economics) · [Model](model.hpp) · [Review policy](../sgm/economic-review.mjs) · [Inputs](observations.json) · [Scenarios](design.json) · [Annual results](results.json) · [Training Lab proof](receipt.json)

**SSGI’s research recommendation is to defer a protocol change.** In the reference case, an immediate end to new staking rewards leaves slightly more ICP in year one and 122.40 million fewer ICP in year 20 than continued staking. Both paths expand the supply. The outcome for a holder also depends on market demand, selling, lost rewards and the actual cost and effectiveness of replacement governance.

SSGI’s Training Lab runs a C++ stock and flow model alongside the existing language model. It estimates monthly economic parameters from public records and applies them to explicit policy alternatives. The language model weights and live rollout reviewer are unchanged. The research extension can retain a technical Hold or defer for more evidence. It has no authority to approve an upgrade, vote, unlock a neuron or move funds. The study supplies no observations to the [90-day trial](../trial/).

## Results under flat demand

Year-end total supply in millions of ICP, starting at 560.13M. Annual non-fee burn and provider costs stay fixed in XDR. Full replacement governance costs 500,000 XDR a year in assumed new minting. This budget is illustrative. No provider quoted it.

| Policy | Year 1 | Year 5 | Year 10 | Year 20 |
|---|---:|---:|---:|---:|
| Continue staking | 577.35 | 650.76 | 752.27 | 989.80 |
| End immediately, preserve maturity | 577.49 | 644.47 | 722.99 | 867.40 |
| End gradually over 24 months | 577.42 | 646.75 | 727.79 | 875.64 |
| End and convert all maturity immediately | 686.55 | 733.28 | 791.69 | 908.51 |

In year one, an immediate end avoids about 330,632 ICP of payouts on newly earned maturity, but the assumed replacement system issues about 472,634 ICP. The difference reverses by year two. The annual replacement budget that equalizes cumulative supply after one year is about 349,775 XDR. After five years it is about 1.83M XDR. A 2M XDR annual budget leaves more supply in year five. These thresholds assume the same conversion rate and no change to provider costs or conversion behavior.

In year 20 the immediate exit still adds about 13.85M ICP. Offsetting all that year's issuance after fee burns would require about 15.63M XDR of non-fee burn, versus 0.98M modeled. The 20% annual growth case reaches net burn in year 17 for that policy. Sustaining that growth for decades is a stress assumption. In the flat case, a roughly 12.37% loss of total market value relative to continuing staking would consume the year-20 per-token advantage. No market price path is inferred.

## What the lab measured

[IC API reference](https://docs.internetcomputer.org/references/ic-dashboard-api/) · [Ledger specification](https://ledger-api.internetcomputer.org/openapi.json) · [Network economics](https://docs.internetcomputer.org/concepts/network-economics/) · [Cycles](https://docs.internetcomputer.org/concepts/cycles/) · [NNS metric definitions](https://github.com/dfinity/ic/blob/master/rs/nns/governance/src/neuron_store/metrics.rs)

The [capture script](capture.py) records 183 daily intervals from June 1 at 00:00 UTC through December 1 at 00:00 UTC, 2026. The dated snapshot uses the most recent available ledger, governance and conversion-rate samples on December 30, 2026. Times differ by less than 15 minutes. See the exact URLs, timestamps, units and boundary values in [observations.json](observations.json). Supply and maturity are in hundred-millionths, conversion rates in ten-thousandths of XDR per ICP. All API reads are public. They carry no independent attestation from the experiment. We normalized daily changes before storing them, preserving large balance integers as strings.

| Opening measure | Recorded amount |
|---|---:|
| Total supply | 560,133,467 ICP |
| Total staked principal | 287,540,734 ICP |
| Principal still locked | 243,864,667 ICP |
| Unstaked maturity | 97,010,525 units |
| Staked maturity | 17,796,034 units |
| Disbursements in progress | 14,514 units |
| ICP conversion rate | 1.0579 XDR per ICP |
| Trailing rate for first provider payment | 1.1554 XDR per ICP |

The [build](build.py) checks the calendar, input bounds and supply reconciliation. It produces six monthly rows. During installation the [lab](lab.cpp) fits constant flows to these six observations and a pooled rate for maturity awards. Each path has 240 monthly steps. Retrospective validation estimates non-provider minting in September, October and November using only earlier months. Mean absolute error was 184,522 ICP per month versus 328,352 ICP for simply repeating the last month. Three adjacent tests of one component cannot establish long-term accuracy. No held-out comparison of the full policy model is possible from these data.

| Annualized estimate | Derivation |
|---|---|
| 5.884M ICP of non-provider minting | Change in total supply plus both burns minus provider minting. This residual is a proxy for realized maturity. |
| 14.158M new maturity units at opening supply | Daily samples of the last reward event divided by the sum of monthly opening supplies, applied to the opening snapshot. Event sampling can miss or duplicate a distribution. |
| 12.843M XDR of provider payments | Payment amounts times the sampled rolling ICP conversion rate on each payment date. |
| 0.984M XDR of non-fee burn | Daily changes in cumulative non-fee burns times the sampled opening conversion rate. The proxy includes other burns and can differ from actual compute use. |
| 807 ICP of fee burn | Twice the six-month fee total. |

Flows from the six complete calendar months are doubled for an illustrative year. Observed provider issuance was about 3.49M ICP over six months. The reference case prices the XDR budget at the December rate, so it gives different ICP issuance from simply doubling historical token amounts. No extra reduction for past reward reforms is applied. A cycle expenditure from inventory may occur long after the ICP burn that funded it. The data cannot identify AI purchases separately.

## How the comparison works

1. Fix a scenario's ICP conversion rate and a common opening snapshot. The first provider payment uses the opening trailing average. Later payments use the scenario rate. Keep provider costs constant in XDR. Apply the chosen demand growth rate at each yearly anniversary. The demand-loss case cuts burn in proportion to the share exited.
2. For the reference policy, keep the opening principal cohort locked and the reward mechanism active. For immediate exit, release the entire locked cohort, stop earning new rewards and start the full replacement budget in month one. For gradual exit, the exited share is the month number divided by 24, capped at one. This fraction also controls the replacement budget and reduction of new awards. Release measures exposure relative to a fixed cohort. Individual dissolution schedules, new deposits and sales are outside the model.
3. Preserve all opening maturity. The monthly conversion fraction equals observed monthly non-provider minting attributed to maturity divided by opening maturity. Apply it to outstanding balances before adding that month's new awards. Conversion is one-for-one, with no modulation, delay or compounding of voting power. Pay pending disbursements separately in month one. The accelerated payout case converts all opening maturity in month one. No case confiscates claims.
4. Add provider payments, replacement issuance, realized maturity and any unattributed minting. Subtract non-fee and fee burns. Moving already issued ICP from locked to transferable balances leaves total supply unchanged. New awards use opening monthly supply and the remaining reward share. Calculations retain full floating-point precision until annual display. Each field rounds independently to whole units.
5. Compare each choice with continued staking under the same economic assumptions. The [reviewer](../sgm/economic-review.mjs) counts the tests with less supply and separately counts those with negative annual issuance. These are sensitivity checks with no probabilities. A technical Hold remains a Hold. The research policy defers changes pending independent governance tests, costs, liquidity and participation evidence.

The eight cases vary one assumption at a time. The reference case holds non-fee demand flat. Two cases grow demand 10% or 20% annually. One cuts demand 30% after exit. One doubles XDR per ICP across all policies. Two set replacement cost to zero or two million XDR a year. The last attributes only half the residual to maturity and carries the rest as unrelated issuance. These do not cover combinations of shocks, actual replacement security, tokenized staking products, a run on liquidity, governance capture, new infrastructure costs, exchange-rate feedback or a change to future protocol rules.

### Dashboard calculations

- Annual burn needed for unchanged supply equals observed scenario non-fee burn plus net issuance times XDR per ICP. Coverage is the fraction supplied by the modeled non-fee burn. The agent calculator divides any remaining XDR gap by 12 times monthly incremental XDR purchases per agent and rounds up. It assumes constant costs, no displacement of existing demand and new conversions throughout the year.
- The hypothetical relative unit value equals the assumed market-value ratio times continued-staking supply divided by exit supply, minus one. This after-the-fact calculation has no feedback into the fixed XDR simulation. It omits lost rewards, trading costs and holder-specific behavior. The separate selling slider multiplies released principal by an assumed fraction. Neither is a forecast.
- The immediate-exit budget threshold subtracts the supply difference times XDR per ICP divided by years from the scenario budget. This works because there are no further maturity awards under immediate exit. The dashboard does not apply this simplification to gradual exit.

## Inspect and reproduce

The [query-only canister](https://dashboard.internetcomputer.org/canister/zirak-liaaa-aaaeo-qaacq-cai) runs once on installation. It has no timer, update endpoint, key or external data feed. A single query returns the record and IC proof. [Verification](receipt.mjs) checks the pinned module, certified data, canister identity and two certificate times within three minutes. Archived checks allow the recorded proofs to age. Certificates attest to the software and results at the indicated times. They do not verify the input APIs, assumptions, interpretation or economic feasibility.

[results.json](results.json) stores the two input hashes, fit statistics and annual records in scenario, policy, then year order. The field names and order are in [design.json](design.json). The certified record concatenates the two 32-byte input hashes, 11 fitted statistics and all 640 rows of 14 values each. Each number is a signed 64-bit little-endian integer. The SHA-256 digest covers the whole record. The CSV exports every path and year. Supply, released principal, issuance and burns use ICP, unconverted maturity uses units and the two annual XDR fields use XDR. The annual net column is the change over that year. The other flows are cumulative. The holder, agent and budget sensitivities are dashboard calculations using the authenticated rows.

From the governor directory, use Node 24 and npm. The offline check reconstructs the annual records from daily data, exercises the review rules and dashboard and verifies the archived certificates.

```sh
npm ci --ignore-scripts --no-audit --no-fund
make test24
```

With Python 3.12 and Zig 0.13.0 on PATH, rebuild the Wasm and check that the compiled code, fit and every projected value match the lab. The lab uses Zig's standard library for hashing.

```sh
make replay24
```

For live read-only verification and a separate dataset capture, run the following commands. The capture writes a new file under build/24 and leaves the public snapshot intact.

```sh
node economics/archive.mjs
node tests/economics-ui.mjs --live
python3 economics/capture.py
```

[Dashboard implementation](../ui/economics.mjs) · [Independent reconstruction](../tests/economics.mjs) · [Wasm replay](../tests/economics-worker.mjs) · [Deployment manifest](../deploy/economics/icp.yaml)
