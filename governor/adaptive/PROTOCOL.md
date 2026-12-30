# Phase 14 study protocol

[Eight-way comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive) · [Reproduction](README.md) · [Opening report](reports/opening.md) · [Raw observations](observations.json)

## Question and timing

Does an AI-generated sequence catch a change that all six independent checks and a matched fixed order miss? Does that additional evidence improve a seven-day rollback forecast?

The Phase 14 observer opened on December 30, 2026 at 16:57:02 UTC. Enrollment ends March 30, 2027 at 06:40 UTC. Seven-day follow-up closes April 6 at 06:40 UTC. The original [90-day experiment](../trial/PROTOCOL.md) runs separately. Both new services are advisory and have no voting authority.

The [Phase 13 rules](../differential/PROTOCOL.md) govern forecasts A through G and define eligible Standard Engine rollouts. A reversal requires a successful reduction in rollout percentage for the same pair within seven days after execution. Multiple reversed stages can belong to one incident. A missed measurement or missing follow-up is never counted as a successful rollout.

## Election-time generation

1. Every 21 seconds the [observer](Adaptive.mo) checks Phase 13 for executed elections, including up to seven days before opening. It verifies the proposal ID, execution time, action and candidate version directly with the NNS. A second release note comes from a distinct bullet where available. The [selector](Runtime.mo) favors a complementary family. Where none is available, it marks an explicit fallback about persistence or accounting. Two of the 13 historical elections needed that fallback.
2. A dedicated, quantized SmolLM2 decoder reads each description with the other as context. A frozen adapter trained on [216 synthetic examples](lessons.py) emits a main action, companion and shape for each pass. Its inputs exclude vote tallies, decisions and incident outcomes. The model produces bounded choices. The experiment never executes code or follows links supplied in a proposal.
3. The [generator](plan.mjs) orders both main actions, then their companions, removes repeats, fills missing families and repeats the first two in reverse. The first shape inserts a code upgrade after two, three or four actions. The second selects a small, medium or large workload. The fixed control runs all six families in canonical order and repeats the same pair in numerical order. It matches the AI plan's action counts, size and upgrade position. Order affects the next input through the previous reply, stored value, record and timer count.
4. Both plans run on the exact old and new PocketIC revisions. Each repetition starts a fresh synthetic application and peer. The runner checks the compressed runtime against a [pinned digest](../differential/digests.json) or the DFINITY release manifest. The [public application](workloads.cpp) persists its record and timer count and uses stable memory to retain the stored value. Each step records the reply and these three state values. Every nine-step trace contains 36 values.
5. The [GitHub workflow](../../.github/workflows/icp-adaptive-pairs.yml) checks the signed queue on a 20-minute schedule during enrollment. Schedules may be delayed. Each run handles up to four pending elections. A packet contains three repetitions per order and version, or 12 traces. It must match the planned operations, fixture, versions and numeric bounds. All three baseline traces must equal the reference. The candidate's three traces must agree. A difference triggers a second complete run before publication. A timeout or inconsistent measurement leaves a gap. The observer polls for each file for up to 14 days or until enrollment closes.
6. The observer recomputes both first-difference positions and seals the packet and model decisions. The [independent reader](api.mjs) checks the installed module hashes and verifies the IC certificate over the exact statement. A certificate establishes what SSGI recorded and when. It cannot prove that an external runner performed the claimed work. Independent reproduction is required to establish a defect. A repeated difference can also reflect an intentional change.

## Matched comparison

| Arm | Forecast |
|---|---|
| A | Historical rate |
| B | Phase 9 predictor |
| C | Registry checks |
| D | Registry checks with the language model |
| E | Phase 11 rollback predictor |
| F | Phase 12 regression governor |
| G | Phase 13 differential governor |
| H | Phase 14 adaptive governor |

H starts from F. All six [standard tests](../differential/compare.mjs) count at the Phase 13 selected size and at medium size. They cover stable memory, computation, timers, inter-canister calls, resource use and application state. A cost flag requires the smallest candidate reading to exceed the largest baseline by more than 20% and at least 10,000 units. The standard checks supply instruction and simulated resource measurements. The generated sequence tests behavior and persistence.

A standard flag or any reproducible difference in the AI sequence adds four percentage points once, capped at 99.99%. The alert threshold is 4%. Two diagnostic controls use F with all six checks alone and F with all six checks plus the fixed order. An AI-only difference requires the standard checks and the fixed sequence to stay clear. The dashboard compares these controls separately from the eight forecasts.

The [scorer](score.mjs) requires a matching election, exact version pair, runtime digests, primary description, context and prior forecast. It uses the latest required receipt time. That timestamp must precede enrollment close, the initial deadline, the NNS decision and any earlier observed incident signal. The filing must follow Phase 14 opening. All eight methods share one set of eligible stages. We report Brier loss, alerts, hits, misses, false alarms and distinct incidents. Only live predictions can earn lead time.

The [reporter](publish.mjs) uses the original 13 cumulative weekly cutoffs and the final follow-up. Its [calibration estimate](learning.mjs) uses the earliest mature verified stage per live release, grouped by evidence type, with the mean forecast carrying the weight of 20 releases. This estimate is for later evaluation. Model weights and scoring rules stay fixed during the experiment.

## Controls and limits

The opening replay used known outcomes and a single reversal incident. It provides no prospective evidence of an improvement. We separately ran the 13 frozen plans against [three synthetic changes and an unchanged application](challenge.mjs) on one pinned runtime. The altered apps clear the stored value, timer count or record at upgrade. Each plan runs three times in both orders for each version of the app. The resulting 312 traces are excluded from the rollback study.

| Planted case | AI order | Fixed order |
|---|---:|---:|
| Stored value lost | 13 / 13 | 13 / 13 |
| Timer count lost | 5 / 13 | 11 / 13 |
| App record lost | 1 / 13 | 0 / 13 |
| Total detections | 19 / 39 | 24 / 39 |
| False alerts on unchanged app | 0 / 13 | 0 / 13 |

Every run starts with a stored value. Timer and record losses are observable only when those fields contain a value before upgrade. These cases reuse three faults. The fixed order caught more of them. A useful follow-up is to require meaningful state in every field before upgrade, then test both strategies on new, held-out changes.

This experiment uses a small application in isolated PocketIC instances. It cannot characterize consensus, live traffic, production state or actual billing. SSGI controls the upgradeable services. The public code, [receipts](reports/) and [runner](run.mjs) enable independent review. An alert warrants investigation and does not authorize a vote, external notice or rollout action.
