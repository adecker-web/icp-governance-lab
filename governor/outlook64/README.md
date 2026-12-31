# Phase 64 · Weekly network outlook

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?outlook64) · [Opening proof](opening.json) · [Original forecast](opening.csv) · [Weekly ledger](reports/ledger.json) · [Forecasts and outcomes](reports/forecasts.csv) · [Live scores](reports/scores.csv) · [Study plan](PROTOCOL.md)

The question is whether public evidence available by Tuesday can help forecast upgrade risk, workload and token flows for the seven days beginning Friday. The SSGI Training Lab runs a separate advisory model. The original trial, daily Phase 63 ledger, routing and voting authority remain unchanged.

## First forecast

The Lab issued its first projection on December 31, 2026 at 20:20:54 UTC. The IC certified the saved record at 20:21:25 UTC. The forecast covers January 1 at 00:00 through January 8 at 00:00 UTC, excluding the final instant. It uses the seven-day period ending December 29 at 00:00 UTC. All outcomes were pending at publication.

| Measure | Gen 2 | Weighted P10 to P90 | Historical mean | Without language | Prior period |
|---|---:|---:|---:|---:|---:|
| At least one upgrade failure | 27.8678% | — | 26.9230% | 27.8678% | 0% |
| At least one rollout reversal | 4.5541% | — | 3.8461% | 4.5541% | 0% |
| Messages per second | 4,972 | 4,027–6,431 | 5,575 | 4,972 | 4,348 |
| Million cycles per second | 47,583 | 22,543–55,875 | 48,025 | 47,583 | 35,517 |
| ICP burned | 12,269 | 3,981–24,143 | 12,714 | 12,269 | 10,280 |
| Implied gross ICP issued | 167,660 | 59,205–382,335 | 258,785 | 167,660 | 176,014 |
| Net change in ICP supply | +155,391 | +47,847–378,008 | +246,071 | +155,391 | +165,734 |

For the opening week the two models with and without the language features agree exactly. These estimates cover the whole network. They cannot attribute an outcome to an individual proposal. The workload series do not measure spare capacity. The ranges describe weighted examples and carry no guaranteed coverage.

## What the replay showed

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/1902e6a89713f169ee8091dac4eab6fe7e6af622), [model](https://github.com/adecker-web/icp-governance-lab/commit/ae5ef523b3f08848b9c45ffee608bf3a95e29da5) and [Lab implementation](https://github.com/adecker-web/icp-governance-lab/commit/baae302d0431fddab3b71564ab2d4a3e8d9e3029) preceded the [public opening](https://github.com/adecker-web/icp-governance-lab/commit/7aa9fb8e31afcc6592404b46145d99aea634232e). The frozen history contains 38 Fridays from April 3 to December 18, 2026. The [replay](replay.json) evaluates the last 12, beginning October 2. Each fit excludes all weeks that ended after its input cutoff. Prior studies used these records, so this comparison is exploratory.

Lower is better. The first two rows show Brier scores. The others show mean absolute error in the units above. The last column counts actual levels inside the Gen 2 P10–P90 range.

| Measure | Gen 2 | Mean | Without language | Prior period | Inside / 12 |
|---|---:|---:|---:|---:|---:|
| Failure | 0.160587 | **0.158729** | 0.159663 | 0.250000 | — |
| Reversal | 0.082232 | **0.081456** | 0.082179 | 0.166667 | — |
| Messages | 1,356 | 1,906 | 1,346 | **1,132** | 5 |
| Cycles | 42,135 | **34,219** | 42,050 | 50,716 | 6 |
| Burn | 4,607 | **4,134** | 4,656 | 5,329 | 11 |
| Issuance | **128,788** | 199,238 | 128,911 | 310,064 | 12 |
| Net change | **131,483** | 201,961 | 131,626 | 309,750 | 12 |

Gen 2 cut issuance error by 35.4% and net supply error by 34.9% relative to the historical mean. The version without language captured almost all of those improvements. Only two weeks included a failure and one included a reversal. Workload ranges missed frequently. Prospective performance still needs to be measured.

## If governance staking ends

The [calculator](kernel.mjs) varies three assumptions independently. These are the share of gross issuance that actually stops that week, newly minted ICP for replacement governance and the change in ICP burned. It rounds the avoided amount and revised burn down to whole ICP. Earned maturity and unaffected provider obligations must be left in the residual. Unlocking principal creates no burn.

With the opening forecasts and no other change, net supply grows by 155,391 ICP. Avoiding 50% of gross issuance still leaves growth of 71,561 ICP. The minimum reduction at whole basis-point precision to prevent growth is 92.69%. This is an accounting threshold. The data do not establish the avoidable share. If new costs exceed revised burn, even a 100% reduction cannot reach balance. The [84 scenarios](scenarios.csv) are hypothetical and never enter the forecast score.

## Evidence and publication

- [Preparation](prepare.py) extracts hidden states from the fixed Gen 2 decoder. [Model.mo](Model.mo) fits a weighted empirical model to the frozen weeks on the Lab. Recent history, the calendar, action counts, prior workload and text similarity set the weights. This is a forecasting extension with no new decoder fine-tuning. [The advisory runner](run.mjs) attaches its results to existing reviews without changing any call.
- [Sources](sources.py) uses the [proposal frame](../predict/frame.csv), IC Dashboard proposal and rate series and the public ICP ledger supply and burn series. A failure requires filing and terminal failure inside the same week for one of six action classes. A reversal requires a lower executed Standard Engine rollout percentage on the same ordered pair within seven days of its preceding successful step. Other rollback mechanisms can be missed.
- The [opening context](context.json) includes eight daily boundaries. The last indexed filing preceded the cutoff, so the reader required agreement with the later [Phase 63 certified observation](../forecast63/opening.json) on proposal 145778. The [coverage record](coverage.json) contains the 100 consecutive IDs checked by range. This documents the index check. It cannot prove the absence of an unindexed event.
- [Burn reconciliation](burn.py) checks that the aggregate burn series equals burn operations plus fee burns at all 289 saved boundaries. Gross issuance equals change in total supply plus burned ICP. The [independent reader](audit.mjs) does the subtraction in e8s, then rounds each weekly flow to whole ICP. Reported net change uses the difference between the rounded values. Cycle rates are never added to ICP burn.
- The [Lab service](outlook.did) at `7y5ky-laaaa-aaaeo-qaaxa-cai` has two queries. The [verifier](api.mjs) checks IC certificates for the deployed module and opening record, confirms the live subnet and compares every returned projection with a separate JS implementation. The [ten Lean proofs](Bounds.lean) cover defined timing, order, arithmetic and permission properties. They do not establish end-to-end correctness or future accuracy.
- The [reporting workflow](../../.github/workflows/icp-outlook64-reports.yml) responds to the existing finite trial publication requests, independently of the trial workflow. It seeks up to 12 further pre-window forecasts through March 26. Each new forecast must be ready between Tuesday and Friday 00:00 UTC and published with time to spare. The March 26 week closes April 2. A final reporting request is planned for April 6. A missed slot stays empty. Incomplete observations await a later read. The workflow permits manual retries until April 12 at 00:00 UTC. Availability depends on the Lab, public feeds, GitHub and the original reporting requests.
- Only the opening forecast is certified directly on the IC. For later forecasts the workflow archives a fresh module and opening receipt, the public inputs and the calculated output. The receipt timestamps a Lab check. GitHub history records when the subsequent projections and observations were published. The client recomputes the figures and checks previous records on refresh. Operators can change code and repository owners can change files. Keep independent copies. The dashboard allows a credential-free request to one exact public GitHub ledger file. It labels saved data if a live check fails.

## Reproduce

Run from `governor/` with Node 24 and Python 3. The [verification workflow](../../.github/workflows/icp-outlook64-verify.yml) pins the compiler, Lean 4.19.0, NumPy, Zig and action versions. The first test target works from published inputs after dependency installation.

```sh
npm ci --ignore-scripts --no-audit --no-fund
make -f outlook64/Makefile test64
node outlook64/receipt.mjs live
python3 outlook64/burn.py --live
```

To rebuild the decoder, Lab module, proofs, independent replay and dashboard in the pinned environment, run the following commands.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
bash forecast63/deps.sh
make -f outlook64/Makefile verify64
```

For the optional live exercise, run `node gen51/fixtures.mjs` and `node tests/outlook64-live.mjs` after rebuilding. To try an advisory review, pipe a JSON array of public packets to `node outlook64/run.mjs`. The seven departments receive derived features. Use only public cases. The browser check uses Python Playwright and Chromium with `python3 tests/outlook64-live.py --online`.
