# Phase 97 · Can competing releases explain delayed rollouts?

[Trace a release in the Lab](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compete97) · [Protocol](PROTOCOL.md) · [Forecast lock](lock.json) · [Scores](report.json) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**The first forecast improved in probability error and kept the same 21 correct decisions out of 23. Both false alarms were corrected 48 hours later. A rule based only on waiting time made the same corrections.** The historical study cannot distinguish the value of tracking competitors from the value of waiting. Phase 97 remains advisory.

We inspected the known outcomes, including the timing of both failures and a historical case where both versions rolled out. We then published the [protocol](https://github.com/adecker-web/icp-governance-lab/commit/880e7420b96442dc31ad3a8dc89dd1b7c1558f69), [locked forecasts](https://github.com/adecker-web/icp-governance-lab/commit/eaae98261e91acf9c5f1cacea1da9ce37c85e0b2) and [results](https://github.com/adecker-web/icp-governance-lab/commit/08728c9ea9f680bca32dfe3dabecce48f67f1cdd) in that order. All 25 evaluation outcomes stayed outside training. These are development results.

## What was knowable at each check

At the first 05:00 UTC decision at least 48 hours after filing, the governor estimates whether a version still unseen on the 47 tracked subnet records will arrive by the end of the 21st daily window. A follow-up 48 hours later uses the same deadline. Versions that have already arrived leave the follow-up sample. The original forecast stays on the record.

For a base release, the governor looks for an installed variant that shares its predecessor. A new variant with the same normalized label must explicitly name the base under review as its parent. The [evidence collector](evidence.mjs) considers only earlier filings and registry writes. It freezes these links at the first decision. A later filing cannot qualify retroactively.

| Base proposal | First check in 2026, UTC | Earlier variant installed | Competing variant arrived, UTC | Follow-up in 2026, UTC | First → follow-up |
| --- | --- | --- | --- | --- | ---: |
| [144832](https://dashboard.internetcomputer.org/proposal/144832) | Nov 16, 05:00 | 144740 on 3 subnets | [144830](https://dashboard.internetcomputer.org/proposal/144830) on Nov 16, 12:28 | Nov 18, 05:00 | 81.39% → 30.00% |
| [144946](https://dashboard.internetcomputer.org/proposal/144946) | Nov 23, 05:00 | 144830 on 38 subnets | [144948](https://dashboard.internetcomputer.org/proposal/144948) on Nov 24, 07:50 | Nov 25, 05:00 | 73.30% → 30.00% |

Both base versions had no recorded rollout or explicit deployment request by their follow-up. Neither appeared on the panel by its deadline. The [later request for 144832](https://dashboard.internetcomputer.org/proposal/144926) came on November 20, after both decisions. Both competing variants shared the same label, “enable heap limits”. See the [timestamped evidence](audit.json).

The early warning alone can mislead. In the earlier chronological replay, the predecessor variant for [141646](https://dashboard.internetcomputer.org/proposal/141646) was installed on four subnets. Both the new base and its variant deployed before follow-up. A stress test that simply halved the first estimate would have turned 97.32% into 48.66% and missed this deployment. That shortcut would have scored 23 of 23 on the known development cases. We kept it as a diagnostic because the earlier counterexample shows the cost.

## Original decisions and calibration

| Measure | September 2026 | October–December 2026 |
| --- | ---: | ---: |
| Releases / daily forecasts | 6 / 126 | 19 / 399 |
| Delayed / later deployed | 6 / 3 | 17 / 10 |
| False alarms, Phase 96 → 97 | 0 → 0 | 2 → 2 |
| Missed deployments, Phase 96 → 97 | 0 → 0 | 0 → 0 |
| Phase 96 delay Brier loss | 0.053307 | 0.115436 |
| Phase 97 delay Brier loss | 0.023928 | 0.092033 |
| Change in delay loss | −55.11% | −20.27% |
| Five-bin calibration gap, Phase 95 | 15.29% | 16.58% |
| Gap, Phase 96 → 97 | 22.93% → 15.43% | 11.83% → 9.42% |
| Change in daily loss, all releases | −0.42% | −1.94% |
| Change in daily loss, active releases | **+0.86%** | −1.52% |
| Change in daily loss, inactive releases | −18.87% | −5.75% |

Pooled first-check Brier loss fell 25.16%, from 0.099228 to 0.074266. Brier loss averages squared probability errors. The calibration gap averages absolute differences between forecast probabilities and observed rates across five probability bins, weighted by sample count. September's gap improved over Phase 96 and remained slightly above Phase 95's. September's daily loss on active releases failed the registered limit.

The [fit](model.mjs) uses 51 of the 52 earlier delayed releases with complete evidence and no request at the first decision. Each of 39 base versions contributes one vote. For variants, six other-change labels and three activation labels contribute one vote each, averaging repeated filings within each group. The class estimate in basis points is `floor((sum + 5000)/(n + 1))`. We average it with Phase 96, rounding down. The two estimates share evidence. The model keeps Phase 96 on sparse support, a competing path, missing evidence, a target request or a change of side. A tie at 50% counts as a rollout.

The original 25 filing forecasts and 502 other daily windows stay unchanged. Only the 23 delay days use the revised probability with Phase 93's conditional timing. Follow-ups never replace a daily forecast.

## What the later check adds

Four earlier base releases were still waiting without a deployment request at follow-up. One later deployed, giving a smoothed 30% estimate. Dropping any one example gives a range of 12.50% to 37.50%. This range measures sensitivity to one omission and carries no statistical coverage guarantee.

The governor reduces a positive estimate only when a qualifying competitor has arrived, the subject remains unseen and unrequested, and every single omission still supports a negative decision. The time-only control applies the same test without requiring a competitor.

| Follow-up group | Count | Later deployed | Carry first estimate | Time only | Confirmed competitor |
| --- | ---: | ---: | ---: | ---: | ---: |
| All still waiting | 10 | 0 | 0.141049 | 0.039077 | 0.039077 |
| Waiting bases | 2 | 0 | 0.599861 | 0.090000 | 0.090000 |

Entries in the last three columns are Brier losses. The two bases were the only eligible cases. Both were inactive and both involved one variant label. This misses the requirements for both outcomes, three distinct competing labels and an improvement over waiting alone.

The [earlier chronological replay](diagnostics.json) used only closed outcomes. Across 42 decisions, loss rose slightly from 0.155231 to 0.156006. With each variant label excluded from prior training in turn, 11 releases from eight labels had enough history to evaluate. Phase 97 matched Phase 96 on these cases, with five false alarms and no misses. One additional label lacked sufficient prior history. The [diagnostic code](diagnose.mjs) also refits the last two layers with each label omitted on the development set.

## Verification and future releases

The isolated [SSGI Training Lab](Lab.mo) at `w4xq2-oyaaa-aaaeo-qabhq-cai` fits the rates and exposes two queries. Its [certificate](opening.json) matched the [program and checkpoint](manifest.json). The live Lab matched 345 controls and all 23 first decisions with their applicable follow-ups. [Lean](Rules.lean) verifies arithmetic bounds, cutoff preservation and the later reversal conditions. [Tests](../tests/compete97.mjs) cover 160,016 valid inputs, edge cases and exact timestamps. A separate [Python implementation](score.py) used the same archives to reconstruct 97 filings, 75 pairs of evidence snapshots, 525 evaluation windows and all grouped scores. External replication remains open.

The [publisher](../../.github/workflows/icp-stall89.yml) preserves the original first 20 eligible distinct releases from January 2, 2027 at 05:00 UTC. Before the first forecast and first arrival, it binds the [conditional estimates](forward.mjs) for both decisions to the Phase 96 record and filing. The Python writer checks all 432 evidence combinations and all applicable follow-up routes. A missing extension cannot block earlier publication. The [scorer](settle.mjs) requires on-time records, all 420 mature daily windows, complete sources and no backfills. The [first run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53182586074) reproduced the saved decisions. No releases were eligible yet.

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial), frozen decoder, weekly forecasts and voting permissions are unchanged. No score grants authority. The next test should separate the probability of eventual rollout from the timing of the first arrival, keeping waiting time as a required control.

## Reproduce

From `governor/` with the [Phase 88 prerequisites](../select88/), Node 24, Python 3.11 or later and Lean 4.19, run `bash compete97/verify.sh --offline`. Omit the flag to check the live Lab. Use `--inputs` with restored registry and proposal archives or `--full` to rebuild earlier stages and collect sources.

With those archives, decoder inputs and GitHub Actions read access, inspect the public comparison using these commands.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node compete97/settle.mjs
```
