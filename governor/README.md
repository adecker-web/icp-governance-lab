# SSGI Governance Lab

**Our goal is to end ICP governance staking and replace stake-weighted voting with independent, verifiable AI governance.** SSGI contributes one advisory reviewer. [Project mandate and success criteria](../MISSION.md)

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/) · [Read the policy](src/Policy.mo) · [Inspect the launch sample](reports/initial-reviews.csv) · [Try the offline exercise](../docs/review-pilot.html)

The question is whether an observer can make an evidence-based recommendation **before** the Network Nervous System (NNS) settles a proposal. This research deployment runs on SSGI’s Standard Cloud Engine. The NNS observer accepts queries only. The separate Phase 39 worker accepts an objection to a disposable test ledger. It has no ballot, neuron, wallet, proposal submission or external language model integration.

## Phase 129 · Matching notes to changes

[All phases 1–129](../CHANGELOG.md) · [Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reader129) · [Results](reader129/) · [Reproduce or supply a challenge](../benchmarks/v10/) · [Protocol](../benchmarks/v10/PROTOCOL.md)

**The new reader found 40 swapped notes in 46 reviews on the harder NNS test**, up from 31 and level with word overlap. On 87 later Git changes, it flagged 30 swaps in 43 reviews. The trained text matcher flagged 28. Different tie orderings could reverse that lead. Neither advancement criterion passed.

In a separate historical replay, 109 of 173 upgrades were followed by a different program on the same canister within 14 days. Using that canister’s own history predicted replacement better than adding word coverage. The live reviewer and forecasts stayed unchanged.

## Phase 128 · Code changes and payments

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact128) · [Results](impact128/) · [Reproduction](../benchmarks/v9/) · [Protocol](../benchmarks/v9/PROTOCOL.md)

A provider list kept its size while swapping one name for another. The NNS corrected the list 17 hours and 46 minutes before the first affected payout. All 615 payments we checked matched the ledger. Keeping the earlier list would have shifted more than 18,000 ICP in each direction, with an estimated net increase of 828.29–828.30 ICP.

Six program upgrades kept identical service definitions. All 20 isolated upstream tests passed, and three failed when we restored earlier behavior. One configured subnet left actual SNS rotation unresolved. On 92 historical note pairs with 46 review slots, word overlap found 43 simulated swaps and the frozen reader found 39. The reader stays advisory.

## Phase 127 · Checking release notes

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127) · [Methods and results](risk127/) · [Implementation audit](risk127/AUDIT.md) · [Reproduce](../benchmarks/v8/)

The read-only Lab compares swapped descriptions, checks interface changes and separates policy motions from executable actions. Word overlap won more pairs than the reader. The two simulator adapters resumed mid-update. The trial remains unchanged.

## Phase 126 · Training beyond one call

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126) · [Methods and results](scale126/) · [Reproduce](../benchmarks/v7/)

The simulator completed two updates at 1,026,480,000 parameters. The separate specialist test improved from 3 to 10 correct component names on 22 later filings. The structured request already provided all 22. The new Lab is read-only and the trial remains unchanged.

## Phase 125 · Hourly NNS verification

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?watch125) · [Results](watch125/) · [Training tests](watch125/TRAINING.md) · [Reproduce](../benchmarks/v6/)

Three source builds matched eight closed filings. Hourly checks now seek a public comparison while voting is still open. Reports stay separate from the trial and forecast ledger.

## Phase 124 · Rebuilding SNS Root

[Compare the filings](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rebuild124) · [Build and results](rebuild124/) · [Source checks](../benchmarks/v5/) · [Phase 121 claim tests](reason121/)

The Lab now compares the proposed program with a source build. Of the two SNS Root filings naming the same revision, only #137920 matched. The 90-day trial remains separate.

## Phase 123 · From proposal to running code

[Trace the software](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trace123) · [Methods and results](trace123/) · [Release benchmark](../benchmarks/v4/)

The deployment audit matched 34 of 35 visible module hashes to published files by role and digest. Another 15 sampled certificates returned no hash. The strongest counterexample involves identical titles, actions and target roles but different binaries. The Lab stays advisory.

## Phase 122 · Same title, different actions

[Explore the filings](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?blind122) · [Results and limitations](blind122/) · [Independent review](../CONTRIBUTING.md) · [Earlier field checks](reason121/) · [January forecasts](ensemble120/)

Two historical tests covered 1,722 public NNS filings. The first learned fallback added nine mistakes. In the follow-up, revised rules made zero incorrect assertions and deferred 82 of 893 cases. Adding learned memory gave one error. The [90-day trial](trial/) continues separately.

## Find an experiment

| Area | Starting points |
| --- | --- |
| Advisory review | [Original model](sgm/) · [Gen 2 training](gen51/) · [Integrated review](integrated68/) |
| Understanding requests | [Registry changes](proof112/) · [Motions](policy113/) · [Economic evidence](policy114/) |
| Forecasting | [Public ledger](forecast63/) · [Release timing](dissent110/) · [Phase 118](prediction118/) · [Phase 119](adaptive119/) · [Phase 120](ensemble120/) |
| Transition | [Recovery](integrated68/) · [Provider costs](effects116/) · [Holder and provider response](behavior117/) |
| Testing | [Original suite](../benchmarks/v1/) · [Claim tests](../benchmarks/v2/) · [Action tests](../benchmarks/v3/) · [Software traces](../benchmarks/v4/) · [Source checks](../benchmarks/v5/) · [Phase 120 reproduction](ensemble120/README.md#reproduce-the-results) · [Project history](../CHANGELOG.md) |

## Phase 4 — Prospective trial

[Live comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Weekly publications](trial/reports/) · [Protocol](trial/PROTOCOL.md) · [Publication and verification](trial/)

[Trial.mo](src/Trial.mo) keeps a separate bounded journal for the 90 days beginning December 30, 2026 at 06:40 UTC. The dashboard and the weekly publisher use [the same scorer](trial/core.mjs). Voting power and decisions are recorded separately from the original policy inputs. The first seven-day group closes January 6, 2027.

## How to read the results

The dashboard opens the latest 80 reviews. The counters describe loaded reviews and the archive size appears below them. Load older pages to expand the search. **Governance motions** retrieves up to 32 recent motions from the archive. **Before decision** selects reviews first recorded with open status, before the recorded deadline and before any known decision time. A review can satisfy this filter after voting closes. Each detail page has the proposal link, evidence, timing and a JSON download.

The [launch sample](reports/initial-reviews.csv) was captured on December 30, 2026 UTC. It includes the first 200 public proposals returned and eight older motions from a separate sample of ten Governance records. Of 208 reviews, 50 recommended Support, 158 Abstain and zero Reject. **206 were retrospective.** Only the two Internet Identity upgrades were observed before the decision. Both received Abstain. The initial sample is heavily weighted to system upgrades.

| Example | Recommendation | Reason |
| --- | --- | --- |
| [145778](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-145778) and [145777](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-145777) | Abstain | The published hash matched the payload. Independent builds, upgrade argument checks and a recovery demonstration were missing. |
| [145769](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-145769) | Support, retrospective | The single-subnet rollout matched the elected release and earlier executions on other subnets. |
| [144944](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-144944) | Abstain, retrospective | Nine rows reconcile to 24 racks, 288 mainnet renewals and 48 optional Cloud Engine nodes. Placement and outage evidence remain unresolved. |

In the CSV, first status 1 means open, 2 rejected and 4 executed. Blank decision times were unknown when the sample was taken. Evidence IDs refer to earlier NNS proposals. Scores refer to classification. The sample records the observer’s reports, without independent proof of the time of publication.

## Phase 2 — Independent recommendations

[Observer.mo](src/Observer.mo) reads the public NNS governance canister directly. The [C++ Transformer](model/router.cpp) classifies title and summary. [Policy.mo](src/Policy.mo) checks the decoded action, the text, the model category and eligible earlier execution records. A separate reconciliation step updates the official outcome while preserving the first recommendation in the running archive. The current tally, proposer, ballots, voting power and outcome of the proposal under review are absent from the decision function. Prior execution evidence comes from the NNS itself.

The policy prioritizes network safety, continuity of service, distributed control and verifiable long-term benefit. The thresholds are choices made by the project maintainers. We can automate only a small part of that mandate.

- **Support** applies only to a canonical single-subnet GuestOS rollout with matching identifiers, complete bounded text, a rollout classification scoring at least 90/100, an earlier executed election for the exact revision and executions on two distinct other subnets at least an hour before filing. A known earlier failure of that revision blocks support. References are limited to the latest 600 archived entries. Successful execution alone cannot establish subnet health or recovery readiness.
- **Reject** requires a recognized conflict. Examples include a conflicting conventional rollout title, a supported Internet Identity verification flag with a different module hash, or inconsistent arithmetic in the specific 14-node rack table format.
- **Abstain** covers missing evidence, ambiguous scope and changes outside the mandate. [Motions.mo](src/Motions.mo) asks for evidence specific to the subject. For staking or rewards, it asks about issuance, participation, capture, succession, recovery and treatment of earned maturity. No automatic support is possible for a change in voting rights or rewards.

The code reads selected fields of the NNS self-describing action. It does not reconstruct the complete executable payload, rebuild third-party software, follow arbitrary links or execute proposal text. Text is bounded to 200 title and 4,000 summary characters for review. The archive stores a 440-character excerpt. The parsers handle narrow conventions and could miss or misinterpret other formats. Check the original source.

### What the model learns

The [feature table](model/features.csv) contains filtered public NNS IDs, action-derived classes and two fields of hashed text tokens. The [encoder](model/prepare.py) retains the first 24 distinct token IDs in each field using lowercase ASCII words and 32-bit FNV-1a modulo 1,023 plus one. Zero marks empty input. The model sees only those two fields and learns a five-class task. It never trains on the winning vote. This is a compact classifier using the [phase 1 Transformer](../src/model.hpp), with an explicit decision policy.

We selected IDs 144179–145778 plus Governance records at 140000–144178, excluding neuron management. At install or upgrade, the router initializes with seed 1701 and processes 1,076 records through ID 145578 for six passes in a fixed order shuffled with seed 47. Width is 32, with one attention head and 73,792 allocated parameters including the full output matrix. Only the first five output rows participate in classification.

The native build reproduced **96 correct classifications out of 106 later cases**. Actual labels run down the rows and predicted labels across the columns.

| Action class and numeric ID | 0 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 Single-subnet rollout | 43 | 0 | 0 | 0 | 0 |
| 1 Fleet deployment | 0 | 27 | 0 | 0 | 0 |
| 2 Code or release | 0 | 0 | 16 | 0 | 1 |
| 3 Infrastructure | 3 | 0 | 0 | 10 | 6 |
| 4 Policy or other | 0 | 0 | 0 | 0 | 0 |

Repeated templates make classification easier. The test contained **no policy cases** and the score is uncalibrated. Neither the held-out classification result nor the presence of training records in the historical archive measures the quality of governance. The phase 1 ballot experiment remains separate.

## Phase 3 — Public dashboard and API

| Component | Public canister | Source |
| --- | --- | --- |
| Transformer | `thllb-hyaaa-aaack-qaahq-cai` | [C++](model/router.cpp) and [Candid](model/router.did) |
| Observer | `r2wfj-uqaaa-aaack-qaaia-cai` | [Motoko](src/Observer.mo) and [Candid](src/observer.did) |
| Dashboard | `r5xd5-ziaaa-aaack-qaaiq-cai` | [UI](ui/) and [query client](ui/api.mjs) |

The timer schedules scans every 180 seconds even when the dashboard is closed. It requests up to eight pages of 25 proposals per scan, excludes neuron management and revisits unresolved records. It retains up to 6,000 reviews. Polling gaps, fast decisions, missing fields and the bounded history limit what it can observe. Health counters expose scan time, errors, backlog and pruning. Version 0.2.0 produced the original 200 records with a 3,600-character summary bound. Version 0.2.1 added the motion sample, arithmetic check and motions query and raised that bound to 4,000. Version 0.2.2 requires unsigned counts, an explicit table structure and distinct provider IDs before reporting a renewal calculation. Repeated verification flags or clipped summaries leave the module hash comparison unresolved. Earlier entries retain their original version. See the [launch implementation](https://github.com/adecker-web/icp-governance-lab/tree/bc3699f083717b9c3ed4cd0c4c539f4f18262762/governor/src).

Anonymous queries are available using the [client](ui/api.mjs). `status()` returns scan health. `snapshot(0)` starts the latest page of up to 80 reviews. Pass the last ID as the exclusive cursor for the next page. `review(id)` returns one optional review. `motions()` returns up to 32 motions. The router accepts a canonical Candid vector of up to 60 text values, each containing a title, newline and summary. It returns two bytes per item for class ID and rounded score.

**Trust boundary.** One operator controls all three upgradeable canisters. The first recommendation is retained by this implementation, but an operator could replace it with an upgrade. The dashboard uses the public IC SDK for anonymous queries. Inspecting installed module hashes verifies the current code at the time of the check. It cannot verify historical code, external facts or permanent immutability. Independent operators should reproduce the builds and archive pre-decision records externally before drawing conclusions.

## Reproduce the release

Run in `governor/`. The tested toolchain used GNU Make, g++ 14, Python 3.12, Zig 0.13.0, Node 24, Motoko compiler 2.3.1, [Motoko core 2.7.2](https://github.com/caffeinelabs/motoko/releases/tag/2.3.1), ICP CLI 1.11.0 and GNU tar. Set `CORE` to the core package’s extracted `src` directory. The public canister IDs below allow compilation and verification without any operator credentials.

```sh
export CORE=/path/to/motoko-core/src
export MODEL_ID=thllb-hyaaa-aaack-qaahq-cai
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export DASHBOARD_ID=r5xd5-ziaaa-aaack-qaaiq-cai
npm ci --ignore-scripts
make test
make all
make network
make deployed
```

- `make test` runs the native classifier, Wasm interface, policy cases and simulated mobile UI. Once dependencies are installed, it works offline. `make all` builds the three applications.
- `make network` queries the running deployment. It checks pagination, review consistency and the supporting references still retained in the archive. Run `node tests/audit.mjs --csv` to write a current sample to `build/reviews.csv`. Add `--compare-launch` to check the recorded first reviews against the public sample while they remain in the archive.
- `make deployed` builds all bundles, verifies each Wasm digest against a certified IC state read and compares four served HTTP assets with the local build. A later upgrade or toolchain difference may change the result. No deployment is performed.
- Optional `python3 model/fetch.py` refetches public Dashboard API windows, derives features into `build/refetched.csv` and compares them to the checked-in data. Public pages may shift during retrieval. The checked-in table fixes the training inputs.

For an independent deployment, run `make router` and bundle from `deploy/router` with `icp project bundle --output ../../build/router.tar.gz`. Deploy that bundle to your own engine and set `MODEL_ID` to the new canister. Repeat with `make observer` and `deploy/observer`, then set `OBSERVER_ID`. Repeat with `make dashboard` and `deploy/dashboard`. Set `DASHBOARD_ID` for verification. Keep private credentials and local deployment mappings outside Git. The observer targets the public NNS and starts scanning on install.

[MIT license](../LICENSE). The next research step is independent replication and measurement of proposal effects, including adverse outcomes and the cost of abstaining. These observations alone cannot justify replacing voters or eliminating rewards.
