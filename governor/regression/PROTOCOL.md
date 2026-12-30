# Phase 12 study protocol

[Public dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?regression) · [Opening report](reports/opening.md) · [Reproduction](README.md)

## Question and enrollment

Can model-selected tests improve a seven-day rollback forecast beyond the existing technical checks while avoiding unnecessary warnings? The new observer opened December 30, 2026 at 15:53:27 UTC on SSGI’s Standard Cloud Engine. Enrollment ends March 30, 2027 at 06:40 UTC with the original 90-day trial. Reporting follows the existing 13 cutoffs and April 6 settlement. Earlier study arms and their published results stay independent. The service has no authority over NNS actions.

A positive outcome requires a successfully executed increase and then a successfully executed decrease in the deployed percentage for **the same pair of Standard Engine versions** within seven days. An unrelated hotfix or a request to roll back alone does not qualify. The [Phase 11 protocol](../rollback/PROTOCOL.md) defines release identification, the earlier methods, the public incident monitor and the execution follow-up.

## Inputs and predictions

1. The observer requests the newest 32 Phase 11 rows every seven seconds. It accepts a completed, valid forward forecast for each eligible ID once. The earlier observer provides the immutable revision pair, digests and limits extracted from the two Rust embedder configuration files, a release-note excerpt, rollout context and three risk estimates. A model warning in Phase 11 with margin at least 20 adds an investigation cue. No final decision or vote totals enter the prompt.
2. The C++ worker runs the frozen quantized SmolLM2-135M-Instruct model with a separate output layer fit to 108 synthetic prompts. It chooses two test families and one of three workload scales. It cannot write arbitrary executable code. Duplicate selections advance the second family by one. If neither selected family covers a tightened limit, the first tightened family replaces the second. The receipt records this intervention. Multiple simultaneous changes can exceed the two-family budget.
3. The worker creates three small WebAssembly modules per family. For a tighter limit, it tests immediately below, at and above that limit within the bounds below. Otherwise the middle size is the typical count times one, two or three. Centers are clamped to the range from four through one less than the maximum. Zero means no parsed cap. A newly explicit cap on total exports counts as tightening. A parser or source format change can affect interpretation.
4. For each fixture the worker counts declarations and checks all six limits separately under the old and candidate configurations. An accepted fixture must call the single reply import once in the restricted interpreter. A regression requires the same fixture to pass previously and fail on the candidate. The weekly runner reconstructs the suites and uses V8 to compile the modules, independently count declarations, apply each profile and exercise each accepted query. Only fixtures emitted by the bounded C++ generator are run.
5. The observer binds the stage, evidence, earlier scores, output tokens, test results, overrides and probability in a certified record. A reference to the historical rollback on live export-related records is explanatory metadata. It does not enter inference. The public verifier checks the IC certificate, time, pinned program hashes on the live path and linked inputs. A certificate establishes what was recorded and when. Source retrieval, the scope of earlier monitoring and the model of the runtime remain limitations.

| Test family | Typical count | Maximum |
|---|---:|---:|
| Globals | 32 | 1,600 |
| Defined functions | 48 | 51,000 |
| Custom sections | 7 | 64 |
| Exported methods | 16 | 1,200 |
| Total exports | 128 | 4,096 |
| Bytes in method names | 512 | 24,000 |

This experiment tests configuration limits. It cannot establish that a full replica upgrade is safe. It excludes production canister state, user workloads, performance, networking, consensus and other runtime behavior.

## Six forecasts and one control

| Arm | Forecast |
|---|---|
| A | Historical rate |
| B | Phase 9 predictor |
| C | Registry checks |
| D | Registry checks plus Phase 10 language review |
| E | Phase 11 rollback predictor |
| F | Phase 12 regression governor |

The additional control uses C with the Phase 11 source and deployment checks alone. It provides a direct comparison to the same evidence without language inference. All methods warn at 4% risk.

- If a fixture newly fails and the control has no increase over C, F takes the larger of E and C plus 400 basis points, capped at 9,999 basis points.
- If E increases risk over C without support from that control or the new tests, F returns to C and marks the case for review. This preserves any warning already present in C.
- Otherwise F keeps E. A newly failing fixture is marked as a regression even when the technical control already detected the change.

## Scoring and publication

All six methods use the same eligible stages. Earlier receipts must satisfy the [existing checks](../rollback/score.mjs). The Phase 12 certificate must precede the forecast deadline, NNS decision, first observed incident signal when present and enrollment close. Ties are late. The first observed signal can lag the first public disclosure. Unmatched cases, missing receipts, incomplete observation and unexecuted stages receive no outcome credit. Reporting waits for the complete seven-day window even after an early reversal.

Report Brier score, alerts, hits, misses, false alarms, distinct versions and incidents. Monitor the number of earlier alerts suppressed, any true positives lost, coverage overrides and observed warning intervals. Historical replay receives no advance-warning credit. The five known false alarms concern one release and the two reversed stages concern one incident. These informed development, so the replay cannot demonstrate better prospective decisions.

The [weekly publisher](publish.mjs) audits the public journal, writes one immutable Markdown and JSON pair per cutoff and retains a hash manifest. [Candidate calibration](learning.mjs) uses the earliest mature live stage per version grouped by action. Each group starts with the equivalent of 20 observations at its mean forecast and adds the observed event counts. Published estimates are exploratory. The deployed weights and rules remain frozen.

The observer retains up to 1,024 records including nine demonstrations. It reports long polling gaps, skipped stages, queued work, missing receipts and failed jobs. A burst larger than the retrieval window or an upstream delay can reduce coverage. A missing forecast is never counted as a successful prediction.
