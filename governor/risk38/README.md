# Phase 38 · Does verifiable AI reduce the risk of holding ICP?

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk38) · [Frozen protocol and weights](https://github.com/adecker-web/icp-governance-lab/commit/8b851cf8781ee87f99e10f4f5c0ab4d9dbc352da) · [Full results](summary.json) · [Signed receipt](receipt.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/2yckm-xiaaa-aaaeo-qaakq-cai)

**We could measure control concentration and test the consequences of different ownership structures. We could not establish that replacing staking would lower the return investors require.** The rate effect remains unknown. Use zero improvement for the neutral case and include a downside scenario. No live governance change, trading or custody operation was performed.

The [mandate](../../MISSION.md) remains full elimination of governance staking at verified handover. New stakes, extensions, stake-weighted voting and new awards end together. Unlock all principal, honor prior maturity, and reconcile nICP and cICP separately. Keep provider and AI funding within approved limits. No part of this exercise authorizes a change. The ongoing comparison trial keeps its own schedule and data.

## What control can we demonstrate?

We verified [IC certificates](control.json) for the current SSGI panel router, governance reviewer, inference worker and Phase 37 worker. All four had the same sole controller principal when sampled. The [controller rules](https://docs.internetcomputer.org/concepts/canisters/) give that principal authority over upgrades. A principal can itself implement collective control. The [prior panel disclosure](../quorum/PROTOCOL.md) separately identifies SSGI as the single operating organization. The four components are infrastructure. They are not four votes.

Each design has seven seats. Voting requires at least five approvals across three families. Independent governance also needs four model families represented, distinct operators, ownership and hosting limits, and evidence of independent execution and recovery. We added stress tests for common upgrade control and common data sources. The [protocol](PROTOCOL.md) describes where the research assumptions go beyond the mandate.

| Seven-seat example | Owners | Fewest owners able to supply five votes | Fewest able to stop a quorum by absence | Panel screen |
|---|---:|---:|---:|---|
| Existing research setup | 1 | 1 | 1 | Fails |
| Two seats apiece for three firms and one for a fourth | 4 | 3 | 2 | Conditional pass |
| Separate owners, hosts, operators, controllers and feeds | 7 | 5 | 3 | Conditional pass |

These are raw voting thresholds under the stated groupings. A failed mandatory safeguard blocks a decision regardless of vote count. The seven-owner case still uses four families. If two of the families holding two seats each go offline, the remaining reviewers cannot form a quorum. Separate owner labels alone cannot establish operational independence. A shared upgrade path, common models or a common source can create correlated failures. We tested every one of 128 seat subsets in each of 20 cases, for 2,560 checks. These are possibilities with no assigned probabilities.

The [NNS sample](tallies.json) contains 25 settled governance proposals and four settled economics proposals. Median participation was 78.81% and 87.53% of total voting power respectively. Six governance proposals had participation below half. The recorded [NNS rules](https://docs.internetcomputer.org/concepts/governance/) allow decisions at the deadline without an absolute majority of all voting power. Turnout, proposal outcomes and voting concentration cannot reveal the number of independent owners or prove capture. These observation units differ from AI panel seats. No quantitative reduction relative to the existing NNS is identified.

## The economic tests interact

[Phase 37](../demand37/) needed a 253 basis point decrease in required return in its strong example. That threshold depends on other inputs, including net new investor bids, even with operating performance held fixed. One hundred basis points equal one percentage point. All values below are comparative simulations.

| Net extra bids as a share of locked ICP | First rate drop matching year 20 | First rate drop matching every anniversary |
|---:|---:|---:|
| 0% | 249 bp | None through 500 bp |
| 4.00% | 251 bp | 356 bp |
| 4.69% | 252 bp | 300 bp |
| 5.00% | 252 bp | 274 bp |
| 5.50% | 252 bp | 252 bp |
| 7.00% | 253 bp | 253 bp |
| 9.00% | 254 bp | 254 bp |

At 5% net bids, a 253 bp decrease leaves former stakers **0.21% behind in year one** even though they finish **0.13% ahead**. More early bids cushion sales. Higher early prices also retire fewer tokens per dollar, which can raise the later threshold slightly. At 7% bids, reducing the assumed rate from 10% to 7.47% adds about $320.47M to the modeled value through repricing alone. We found no independently observed market basis for assigning this benefit.

Two hypothetical designs cleared every separate test. We then varied orders and rates together by one basis point at a time. Each comparison recomputes 240 monthly periods with annual supply contraction and reserve checks. Ratios use one original ICP per holder. The staked benchmark includes new reward claims. It is the more demanding of the two holder comparisons.

| Conditional design | Net new bids | Assumed net drop in required return | Pass every anniversary | Weakest annual difference |
|---|---:|---:|---:|---:|
| Four owners | 5.00%–6.25% | 253–300 bp | 5,771 / 6,048 | −0.21% |
| Seven owners | 5.50%–7.50% | 265–330 bp | 13,266 / 13,266 | +0.31% |

The other 60 paired calculations check the four corners of 15 more designs. Three lack a bid or rate range. There are 19,374 calculations in all, including repeated assumptions across designs. The model does not change the price when the owner count changes. Swapping the economic ranges swaps their economic results. Neither the 277 misses nor the 13,266 passes estimate odds of success.

The two grids assume 49,000 continuously paying accounts at $100 per month, 50% more new signups, monthly attrition on new cohorts falling from 1.50% to 1%, and the same $3.5M annual acquisition budget on both paths. The strong demand assumptions are hypothetical. With 7% net bids and that agent response but no repricing, former holders are still about 14.6% behind in year 20. Without either demand improvement or repricing, liquid holders finish 41.45% ahead and former stakers 26.42% behind. The [matched comparison](../demand37/PROTOCOL.md) already includes lower issuance. Giving it an extra premium would count that benefit twice.

## Real-world checks

**Issuance predictability.** The [Mission 70 proposal](https://internetcomputer.org/whitepapers/mission70.pdf) and [network economics](https://docs.internetcomputer.org/concepts/network-economics/) inform the existing benchmark. We rechecked the [pre-existing audit](../cashflow/) of supply, burns, enacted proposals and 12 NNS provider rounds. Monthly provider payouts ranged from 475,996 to 1,028,829 ICP. December 1–30 net issuance was 944,542 ICP. These historical figures predate the hypothetical handover.

An external first-year gross issuance limit has to leave room for outstanding maturity. Assuming no new awards, full fee funding for governance and providers, and no other new issuance, the existing redemption schedule gives 5,761,848 ICP of year-one conversions, rounded up. Speeding and slowing monthly conversion by 20% gives 4,633,934 to 6,879,170 ICP. A six-million ceiling fits the base case but could obstruct earned claims. Even a seven-million ceiling has only 120,830 ICP of room at the upper bound. The range is a stress assumption. Stronger redemption waves, emergency expenses or a service revenue shortfall require additional testing. No cap was enforced, and the economic grids use the original conversion rate.

**Liquidity and institutions.** The reference assumes 10% of locked principal offered, with existing bids for half. That leaves 12.19M ICP unmatched. At the Phase 37 study price the imbalance equals $17.09M. Over nine paired [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-book) and [Kraken](https://docs.kraken.com/api-reference/market-data/get-order-book) observations from 03:27 to 03:31 UTC on December 31, we aggregated bids at or above the stated fraction of each venue's best bid.

| Below best bid | Median combined displayed ICP | Scale relative to unmatched ICP |
|---|---:|---:|
| 1% | 342,787 | 2.81% |
| 2% | 449,130 | 3.68% |
| 5% | 525,537 | 4.31% |
| 10% | 556,095 | 4.56% |

The [samples](depth.json) cover two USD books over about four and a half minutes. Shared liquidity providers could appear on both books. Orders can cancel or replenish. We cannot infer final execution, order ownership, flows through other venues, or what will happen after a future unlock. The model gives these quotes zero credit as incremental bids. Check net subscriptions and redemptions for separate institutional mandates, including demand potentially lost from [staking products](https://www.valour.com/en/newsroom/valour-inc-announces-launch-of-physical-backed-staking-etp-for-the-internet-computer-protocol-icp-token). Reconcile beneficial owners, overlap with unlocking sellers and settled purchases. Exchange trading generates no service receipts in this model.

**Evidence needed to change the conclusion.** Verify independent controlling organizations, model lineages, hosting and release authority. Record challenge, recovery, spending-limit and model replacement tests with externally witnessed outcomes. Compare similarly exposed, independently priced claims across governance arrangements, measuring order flow, paid renewals, market factors, actual issuance and service margins separately. Predeclare comparable periods and report uncertainty and failures. A before-and-after ICP price movement cannot identify the effect on its own. Without independent pricing evidence the estimate remains missing. A passing technical review cannot be converted into a number of basis points.

## What the language model learned

We fitted two readouts off-chain on the frozen four-bit SmolLM2-135M-Instruct decoder. Training used 150 prompts and 24,000 related contextual combinations. The first classifier identifies the requested risk test. The second interprets its available evidence indicators. The deterministic calculation supplies the numerical signs and requires agreement with the classifier. Conditional test classification differs from forecasting markets.

The [frozen inputs](PROTOCOL.md) preceded test inference. The [query-only worker](lab.cpp) ran the independent C++ comparisons and language inference on the SSGI Training Lab. The [signed record](receipt.json) verifies the module and the trial outputs. It does not certify demand, identify ownership, or guarantee market outcomes. Controller certificates have their own verification. The NNS query data and venue observations are separate snapshots.

| New evaluation cases | Result |
|---|---:|
| Correct test identified | 47 / 50 |
| Raw evidence result | 45 / 50 |
| Correct final decision | 44 / 50 |
| Correct test and final decision | 44 / 50 |
| Supported answers supplied | 31 / 36 |
| Correctly withheld | 13 / 14 |
| Always withholding | 14 / 50 |

Five supported answers were missed (R01, R05, R06, R13 and R48). R42 misclassified a request to spend nICP backing as a pricing question and returned a positive result. In separate retests, the model withheld D34 but answered D26, which asked to call simulated subscriptions collected revenue. A [separate review](review.mjs) rejects these requests, needs a second explicit test selection and gives no authority to act. This check received no evaluation credit. Wording filters cannot replace enforced permissions. The experiment is unsuitable for autonomous control. The evaluation questions differ from the previous phase.

## Reproduce

Run from `governor/` with Node.js 24 and `npm ci --ignore-scripts`.

- `make test38` checks the archived controller certificates, pinned files, signed results, exposure groups, evidence, holder calculations, model errors and dashboard. It regenerates `summary.json`, `evidence.csv`, `seats.csv`, `grid.csv` and `decisions.csv` under `build/38/`.
- `make verify38` compares the sampled controllers, module hashes, NNS tallies and live worker to the archive. Live state may change. The bounded NNS query can eventually age out of its first page.
- `python3 risk38/depth.py --samples 9` takes a fresh sample into `build/38/depth.json`. It never replaces the archive. Raw book hashes identify the observations. The ephemeral books cannot be re-fetched from this endpoint for the original instant.
- `node cashflow/nns.mjs --verify` and `python3 cashflow/capture.py --verify` check the earlier cash-flow inputs against the public endpoints.
- `make refit38` retrains the readouts, compares frozen predictions, rebuilds the worker and replays the Wasm and dashboard tests. Use Linux x86-64 with SSE4.1, G++ with OpenMP, Python 3, NumPy, curl and Zig 0.13.0. See the [decoder packer](../specialist/pack.py), [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). None of these steps deploys or votes.
