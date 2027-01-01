# Phase 87 · When will a rollout pause or restart?

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forecast87) · [Pre-training rules](https://github.com/adecker-web/icp-governance-lab/commit/5a967e07e01a762efd3086de005ceae15a2332e0) · [Pre-score lock](https://github.com/adecker-web/icp-governance-lab/commit/a39269b89d3520cdcbb19db7cee0f24f08765e22) · [Report](report.json) · [Diagnostics](diagnostics.json) · [Lab verification](validation.json)

**Keep the new candidate in research.** The feedback update reduced daily forecast quality overall. It did help on versions that reached a subnet within the study. The full model lost to a calendar baseline on the 19 held-out releases and to the Phase 86 action rate on the same seven Friday windows. The new Lab cannot vote, execute a change, retrain itself or replace the original reviewer. The 90-day trial remains separate.

## What the test showed

The primary score is mean squared probability error (Brier loss) for any deployment or any weekly change. Lower is better. Every case counts, even when the system defers. Weekly uncertainty is measured on four classes. Daily uncertainty uses two.

| Method | Daily loss, 399 rows | Weekly loss, 273 rows |
| --- | ---: | ---: |
| Registered Gen 2 with feedback | 0.077286 | 0.134977 |
| Structured evidence only | 0.078896 | 0.132482 |
| Before feedback | **0.069499** | 0.134923 |
| Without the Gen 2 representation | 0.076525 | 0.136691 |
| Pooled training frequencies | 0.119539 | 0.122001 |
| Calendar | 0.075734 | 0.123916 |
| Recent activity | 0.088445 | 0.124095 |
| Open requests proxy | 0.119587 | 0.121963 |
| Original Phase 86 ensemble | — | 0.127562 |
| Original Phase 86 action frequencies | — | **0.119853** |

The model **before** the feedback pass beat the calendar by 8.23% and won 11 of 19 paired release comparisons. This is a diagnostic comparison. The registered model after feedback lost by 2.05% and won 9 of 19. Removing one influential release can change the direction of the latter comparison. The before-feedback advantage over the calendar persists in all 19 leave-one-out calculations. Only a fresh test can establish whether that advantage transfers.

[Post-score breakdown](diagnose.mjs) shows why updating from mistakes needs a control. Feedback improved 11 of the 12 releases with a deployment and worsened all seven without one. The mean loss on those seven rose from 0.02197 to 0.06145. The split uses actual outcomes and cannot be used to route new requests. Across all releases feedback increased loss by 11.20%. Adding the Gen 2 representation to the otherwise identical text-statistics model worsened daily loss by 0.99% but improved weekly loss by 1.25%. Language did not consistently beat structured evidence.

| Primary decision | Daily releases | Friday snapshots |
| --- | ---: | ---: |
| Observations with an event | 53 / 399 | 235 / 273 |
| Issued / deferred | 197 / 202 | 0 / 273 |
| Errors among issued forecasts | 7 / 197 | No forecasts issued |
| Target set coverage | 90% | 90% |
| Observed set coverage | 355 / 399 (89.0%) | 270 / 273 (98.9%) |
| Sets containing every class | 137 / 399 | 268 / 273 |

The primary model issued four of the 23 pause cases, correctly, and deferred all ten restarts. Only 19 of the 53 actual deployments had an issued call. Weekly coverage was high because nearly every set included every outcome. In the week starting December 18, only one of 39 subnets changed. The model still assigned a mean probability of 97.81% to a change. Its seven-week loss was 12.62% above the original action rate and 5.81% above the Phase 86 ensemble.

## Evidence and training

- [Source](archive.py) reads all 7,078 IDs in the public IC dashboard range 138701–145778. It extracts the complete filing fields for 108 GuestOS elections, 3,196 deployment requests, 165 membership changes and 90 engine updates. There are 97 distinct election targets. The text and payloads are processed under build/87, without archiving ballots or resolution fields. The [source audit](direct.json) matched the filing time, title, summary and URL for 70 election texts still available through NNS queries. The other 38 came from the public archive. This does not independently certify every payload. The deployment, engine and membership inputs agree with the archived Phase 77–78 requests. Registry versions 53,001–68,002 and the 47 seeds were rechecked. No additional retained writes occurred through 68,004.
- [Release documents](notes.mjs) use the first filing for each target. We resolved 96 base revision references, measured full-text counts, extracted component and change counts, and compressed each release into a line of up to 138 characters using the branch flavor, components and first available change. The frozen Gen 2 model encoded 89 distinct lines. Seven SSGI workers matched 45,568 locally reproduced bits. A fixed 128-bit projection is summarized in 16 groups. This is a bounded language input. The decoder does not directly ingest the full notes, and the workers share ownership.
- [Feature construction](panel.mjs) joins prior registry changes, base-version presence, prior deployments, membership turnover, linked engine proposals and recent requested versions. The open-request proxy counts filings in the prior three days whose target differs from the observed subnet version. It never uses a later acceptance or rejection. A weekly row uses the latest deployment filing linked to an election known at the snapshot. Auxiliary proposal title and summary signals come from the previous seven days. Unique identifiers serve only for joins and selection of fixed document vectors.
- [Model](model.mjs) and [trainer](train.mjs) fit separate categorical output layers on the two clocks. Two chronological passes start with smoothed class frequencies. A third pass on later data halves the learning rate for correct classifications and gives misclassified rows double that update weight. It never sees the test outcomes. Four versions separate the feedback pass, document statistics and Gen 2 projection. The structured control retains explicit dependency links. Calendar rates condition on age and weekday for releases and latest election age on Fridays. All simple rates shrink toward pooled training frequencies.
- Class-specific prediction sets use the 90% finite-sample rank of one minus the observed class probability on calibration rows. Missing or too-sparse classes remain possible. An empty set is enlarged to include the largest probability. Only a singleton matching the most probable class with at least 60% probability may issue a research forecast. Holds, prior deferrals and stale input take precedence. The checks operate on supplied fields and do not authenticate their origin. All 672 weekly calibration examples had a change. Overlapping events, shared deployment schedules, later-trained features and distribution shifts limit generalization. The October–December daily test is retrospective. The Phase 86 weekly cases were previously studied.

| Time partition | Release versions | Daily rows | Weekly rows |
| --- | ---: | ---: | ---: |
| Fit before April 2026 | 24 | 504 | 1,175 |
| Feedback from April through June | 14 | 294 | 564 |
| Calibration from July | 20 | 420 | 672 |
| Historical test | 19 | 399 | 273 |
| January forward batch | — | — | 39 |

Daily calibration ended before October 1 and weekly calibration before November 1. Three October targets provided context to weekly calibration only. No daily test version appeared in either fitting or feedback dataset. The release study excludes one early version, 17 crossing boundaries and two without complete follow-up. The Friday comparison additionally purges 47 rows crossing April 1. Outcomes count transitions after noon through the next noon or seventh noon, including reversals. Prior activity uses only records strictly before 05:00 UTC. A pause can also mean rollout completion. Restarts follow an earlier deployment and at least a quiet day at the snapshot. These events do not measure uptime, governance quality or economic impact.

## Verification and prospective scoring

[SSGI Training Lab](Lab.mo) `xk4ir-3iaaa-aaaeo-qabcq-cai` independently fits the layers and calibrates thresholds from the supplied training rows, prepared document features and lookup table in [Motoko](Learn.mo). Its read-only API exposes the [checkpoint](opening.json) and query forecasts. We matched all 672 archived and 39 forward forecasts to the local implementation. The certificate binds the checkpoint and program at capture time. [Lean](Rules.lean) checks abstract arithmetic and decision rules. It does not prove the implementation or its forecasts correct.

From `governor/` using the [project toolchain](../), run `bash forecast87/verify.sh --offline` to recreate the weights, compiled tests, lock, scores, diagnostics and certificate verification. Omit `--offline` to compare the live Lab. Use `--inputs` to rebuild public inputs, including the earlier decoder assets and registry queries. The direct-source comparison can shrink with NNS retention. Run `node tests/forecast87-ui.mjs` for the dashboard checks.

The first [forward batch](lock.json) reached main on January 1 at 07:12 UTC, ahead of the noon opening. All 39 primary calls deferred, with probabilities preserved. The [parallel scorer](settle.mjs) checks the original Phase 86 commitment and uses the same subnet order, states and observation window. After January 8, 2027 at 12:00 UTC, run `node forecast87/settle.mjs`. It produces `build/87/week-one.json` only after complete evidence. Publication requires a separate review. No earlier model, ledger or routing was changed.
