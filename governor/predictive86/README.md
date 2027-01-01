# Phase 86 · Predicting the next seven days

[Explore the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predictive86) · [Protocol](PROTOCOL.md) · [Forecast lock](https://github.com/adecker-web/icp-governance-lab/commit/b008dc75e2403e6d84a34242e19245cebfad53ca) · [Scores](report.json) · [Weekly breakdown](weeks.json) · [Verification](validation.json)

**Network history helped after an edit. The weekly model missed a slowdown.** The learned ensemble cut seven-day Brier loss by 8.07% after a subnet edit against the best of three simple baselines. At a fixed weekly time it lost to all three. Removing the Gen 2 title expert made no difference to either primary forecast. The original 90-day experiment and the Phase 85 planner remain unchanged. This separate research canister has no vote, execution authority or automatic promotion path.

## What we trained

We rechecked registry versions 53,001 through 68,002 and their starting records using the [Phase 84 evidence](../causal84/). Versions 68,003–68,004 contained no additional retained writes. We predict whether GuestOS, membership, both fields or neither will change in seven days. We count intermediate changes even if reverted. This measures registry activity. It does not measure outages, capacity gains, governance quality or the effect of ending staking.

| Clock | Fit | Tune | Calibrate | Retrospective test | Forward |
| --- | ---: | ---: | ---: | ---: | ---: |
| Just after a matched write | 1,768 | 573 | 337 | 357 | — |
| Friday snapshot | 1,786 | 360 | 312 | 273 | 39 |
| Total | 3,554 | 933 | 649 | 630 | 39 |

[Extraction](panel.mjs) removes 182 post-edit and 125 weekly rows whose outcomes cross a split boundary. The weekly panel also excludes 152 rows without qualifying history and eight with incomplete states. Post-edit labels start after the current registry version. Friday inputs use records strictly before 05:00 UTC and measure changes after noon through noon seven days later. Inputs omit proposal IDs, raw versions and future events. Historical proposal matching and status filters use the archived sample. The vocabulary, frozen decoder and earlier research predate this experiment but can include information learned after a historical forecast date. These are chronological replays on previously studied data.

[Gen 2](../gen51/) and its seven SSGI departments supplied 10,752 advisory bits for 20 normalized titles and a missing-title marker. They share infrastructure. [Fitting](train.mjs) selected 3 parts weekday and 13 parts upgrade age combined with the number of subnets updated for post-edit calls. For weekly calls it selected 2 parts daily and 14 parts weekly upgrade counts. Neither selection used title similarity. The [secondary test](SUPPLEMENT.md), added after tuning and before grading, trained two four-output readouts with and without the title representation. The base decoder stayed fixed.

[Motoko](Learn.mo) independently fits the count tables and supervised readouts, applies the selected weights from JavaScript and fits prediction-set thresholds. The [query-only Lab](Lab.mo) at `xn5of-wqaaa-aaaeo-qabca-cai` returned the same trained checkpoint and all 669 sets of forecasts as the local code. The [certificate](opening.json) binds the module and serialized checkpoint at capture time. Query comparisons are reproducible. They cannot establish independent model ownership, data quality or future accuracy. [Lean](Rules.lean) checks abstract properties of timing, event probabilities, bounds and guards. It does not prove the deployed program correct.

## How the forecasts scored

Brier loss is the mean squared difference between the forecast probability of any change and the observed zero or one. Lower is better. The registered win requires beating all three frequency baselines on identical cases for each clock.

| Method | Post-edit Brier | Weekly Brier |
| --- | ---: | ---: |
| Tuned ensemble | **0.197361** | 0.127562 |
| History without text | **0.197361** | 0.127562 |
| Size and recent activity | 0.214687 | 0.124161 |
| Action rate | 0.222027 | **0.119853** |
| Pooled rate | 0.239796 | 0.119855 |
| Gen 2 title expert | 0.222693 | 0.122974 |
| Gen 2 readout | 0.241484 | 0.140542 |
| Readout without text | 0.241478 | 0.141285 |

The new post-edit ensemble also beat the best original Phase 85 rate on the shared 357 cases (0.215119). The optional readout changed 354 post-edit and 196 weekly estimates when text was included. It lost narrowly to its own text-free counterpart after edits and won narrowly on weeks. Both readouts lost to the stronger frequency baselines. The data do not establish incremental predictive value from language.

The nominal 90% prediction sets included the observed class in 287 of 357 post-edit cases (80.4%, mean size 1.81) and 190 of 273 weekly cases (69.6%, mean size 1). Both fell short. Timing and dependence matter. **All 312 weekly calibration examples changed.** The weekly ensemble then assigned 94.88% to any change for all seven historical test weeks. All 39 subnets changed in each of the first six weeks. Just one changed in the week starting December 18. The overall weekly loss exceeded the best simple rate by 6.43%. Seven windows give much less evidence than 273 independent events.

## Did an upgrade cause membership changes?

The [matching analysis](grade.mjs) supported 257 of 308 upgrades, with 2,704 matches across 37 peers. Seventeen upgrades fell outside the original cohort and 34 had no eligible match. Membership changed in 18.29% of treated cases versus 16.22% for peers. The gap was +2.07 percentage points, compared with −1.97 points in the preceding week. **Every matched control also upgraded during follow-up.** This compares timing within a rollout. It cannot isolate upgrading versus never upgrading. Allowing five points of bias gives −2.93 to +7.07 points. Worst-case bounds are −81.71 to +18.29 points. Neither interval is a statistical confidence interval.

## First prospective week

We published the [39 eligible subnet forecasts](lock.json) from the original 47-subnet cohort on January 1 at 06:48:59 UTC, before the noon opening. Every primary forecast puts 23.95% on any change. All 39 depend on the same network-wide input bands. The batch is one test of a shared environment. No live outcome was used in this release.

After January 8, 2027 at 12:00 UTC, run `node predictive86/settle.mjs`. It requires a contiguous registry scan and a retained write beyond the deadline. It records missing states separately and writes the result and evidence under `build/86/week-one.json` when follow-up is available. Publishing the score is a separate review step. The next experiment should test rollout pauses, resume dates and release-level holdouts, with new calibration data before promotion.

## Reproduce

From `governor/` use the [project toolchain](../) with Node supporting import attributes and `import.meta.main`, Motoko, the pinned core and sha2 packages, and Lean 4.

- `bash predictive86/verify.sh --offline` refits from published rows, checks boundaries and malformed inputs, runs Lean and compiled WASI comparisons, rebuilds the module, verifies the saved certificate, replays the lock and rescores [outcomes](outcomes.json).
- `bash predictive86/verify.sh` also compares the live module and all forecasts.
- `bash predictive86/verify.sh --inputs` additionally rebuilds the pinned public inputs with the earlier archive and Gen 2 toolchain. It requires network access and the existing decoder assets.
- `node tests/predictive86-ui.mjs` checks the dashboard interaction and fallback behavior.

No command above deploys a canister, modifies the 90-day trial or casts a vote.
