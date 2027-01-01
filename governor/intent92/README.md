# Phase 92 · Can we tell a delayed rollout from an inactive release?

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?intent92) · [Protocol](PROTOCOL.md) · [Locked forecasts](lock.json) · [Scores](report.json) · [Prospective records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep the candidate in the read-only comparison.** Phase 92 reduced average daily error relative to Phase 91 in both historical panels. It assigned too much probability to starts on releases that remained inactive. At the first forecast at least 48 hours after filing, Phase 89 was better at predicting whether a still-unseen version would arrive by the end of the study window.

## Two different decisions

The daily forecast asks whether a tracked subnet will move to a particular GuestOS revision during a noon-to-noon UTC window. The second question is asked once per qualifying release. If it is still unseen after 48 hours, will it arrive by the close of day 21? The 47 registry keys, 05:00 UTC forecast times and 21 daily windows follow the earlier comparison. An inactive release means no arrival on these keys within the window. Activity elsewhere or later is possible.

[The protocol](https://github.com/adecker-web/icp-governance-lab/commit/3af0c5f1935a55bb7ee8dbf311b302ae83c05005) preceded fitting and [the predictions](https://github.com/adecker-web/icp-governance-lab/commit/fc5d00a55ef32d7b06f68d649b4b7ac0606d0e33) preceded grading. Both groups had already been analyzed in earlier phases. This is historical replay. Daily observations from a given release are related.

## Results

Mean Brier loss measures squared probability error. Lower is better. Relative changes use unrounded loss, with Phase 91 as the daily reference and the Phase 89 restart model as the delayed-start reference.

| Measure | September, 6 releases | October–December, 19 releases |
| --- | ---: | ---: |
| Daily forecasts | 126 | 399 |
| Active / inactive releases | 3 / 3 | 12 / 7 |
| Phase 88 frozen | 0.039417 | 0.051971 |
| Phase 89 statistical | 0.039316 | 0.051035 |
| Phase 90 release age | **0.035886** | 0.050742 |
| Phase 90 adaptive | 0.043900 | 0.052046 |
| Phase 91 guarded | 0.044427 | 0.050040 |
| Age and family blend | 0.043764 | 0.049117 |
| Phase 92 daily | 0.042388 | **0.046955** |
| Daily change | −4.59% | −6.17% |
| Active releases, Phase 91 → 92 | 0.068684 → 0.064599 (−5.95%) | 0.067857 → 0.059673 (−12.06%) |
| Inactive releases, Phase 91 → 92 | 0.020169 → 0.020176 (+0.03%) | 0.019498 → 0.025154 (+29.01%) |
| Later starts / eligible at 48 hours | 3 / 6 | 10 / 17 |
| Phase 89 restart | **0.281914** | **0.253010** |
| Delayed-start age and family control | 0.287839 | 0.268727 |
| Phase 92 delayed start | 0.291990 (+3.57%) | 0.259036 (+2.38%) |

The daily score improved on four of six releases in September and eleven of nineteen in the later panel, with one tie in the latter. Leaving any one release out kept the daily advantage over Phase 91 positive, ranging from 0.000556 to 0.002826 in September and 0.001584 to 0.004255 later. These ranges measure sensitivity. The [predefined checks](grade.mjs) rejected Phase 92 on both panels.

## What the model learned

The [input builder](data.mjs) uses filing times and registry transitions strictly before each forecast. The pinned history covers proposals 138701–145778 and registry versions through 68002. It contains 3,196 deployment requests, including 2,773 for tracked keys. We inspected training signal coverage before registration. Of 62 closed training releases, four had already arrived by the first forecast. The other 58 contributed 350 daily examples before first arrival and 52 delayed-start examples. No later vote, decision or eventual activity group enters the forecast.

The [Motoko trainer](Learn.mo) fits separate conditional rates for daily timing and delayed starts. Each rate uses release age, family, competing revisions, previous deployments under a matching release label, and requests to deploy the exact revision. Competing filings start 24 hours before the target filing. Label history spans the prior 56 days. The estimate shrinks sparse groups toward broader groups, then combines two parts of the estimate with one part of the corresponding prior forecast. The [protocol](PROTOCOL.md) specifies all counts, weights and rounding. The governor's existing language decoder is unchanged. All 271 daily predictions after a first observed arrival match Phase 91 exactly.

**The main limitation is how late direct evidence arrives.** Only 2 of 350 training windows and 0 of 254 evaluation windows before first arrival had a deployment request for the target on a tracked subnet. In evaluation, 14 windows had only requests outside the tracked set and 240 had none. Of the 181 waiting windows on the larger panel, 24 had a combination of signals absent from training. A matching release label does not establish code identity. Historical timestamps also cannot establish when a live observer could first retrieve each filing.

The [post-scoring analysis](diagnose.mjs) adds each signal in the registered order. On the larger panel, daily loss went from 0.049117 for age and family to 0.048769 with competing revisions, 0.047830 with prior label history and 0.046955 with request categories. These differences depend on the order and training mix. They do not establish that an early deployment request caused the improvement. No weights were changed after grading.

## Lab and verification

The isolated [SSGI Training Lab](Lab.mo) at `whsm7-uaaaa-aaaeo-qabfa-cai` trains on installation and exposes queries only. Its [module and checkpoint](manifest.json) were checked against the [certified state](opening.json). The Lab passed 192 controls and reproduced all [525 daily and 23 delayed-start forecasts](validation.json). [Python](score.py) independently reconstructs the inputs, fits the model and checks losses against the same underlying archives. Independent external replication is still needed. [Lean](Rules.lean) verifies probability bounds, smoothing with no observations, blend bounds, timing properties and the indexing of 18 signal combinations. These proofs establish arithmetic properties only.

From `governor/` with the [Phase 88 toolchain](../select88/), run `bash intent92/verify.sh --offline` to rebuild the Lab and test the committed evidence, saved certificate, proofs, publication, scoring and dashboard. Omit the flag to check the live Lab as well. Use `--inputs` with restored historical archives to rerun input extraction and Python scoring, or `--full` to run the earlier restoration and decoder checks first.

## Prospective comparison

The [existing publisher](../../.github/workflows/icp-stall89.yml) uses the first 20 eligible distinct releases from January 2, 2027 at 05:00 UTC. [Phase 92](forward.mjs) binds its conditional table to the original Phase 91 forecast, before the first origin and first arrival. Only the path consistent with pre-origin evidence can be scored. An optional preparation failure leaves earlier forecasts publishable. A missing Phase 92 entry cannot be replaced or backfilled.

The [scorer](settle.mjs) checks evidence, prior forecasts, timestamps, table contents and coverage. All 420 daily windows must mature before group scoring. It also requires filing and registry history through the final close. For a manual audit after restoring source history, use GitHub CLI with read access to the original Actions logs while they remain available.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node trust91/settle.mjs
node intent92/settle.mjs
```

The January 1–8 weekly forecasts and the [90-day observer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) continue separately. There is no automatic promotion or voting. Five of eight development milestones are complete. Prospective validation, independent replication and a supervised pilot remain open.
