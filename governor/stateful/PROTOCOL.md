# Phase 15 study protocol

[Nine-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?stateful) · [Test design frozen before scoring](https://github.com/adecker-web/icp-governance-lab/blob/6d2c917c9814cd9ed9ab88b3f9b9003ca51e8a78/governor/stateful/DESIGN.md) · [Reproduction](README.md) · [Opening report](reports/opening.md)

## Question

When two methods prepare the same state, does a language model order the steps well enough to reveal additional regressions? Does its evidence improve the seven-day rollback forecast? We compare the model with a fixed order using identical operations, repetition counts, workload size and upgrade position.

The Phase 15 observer opened on December 30, 2026 at 17:24:13 UTC. Enrollment closes March 30, 2027 at 06:40 UTC. Seven-day follow-up ends April 6 at 06:40 UTC. The [original 90-day trial](../trial/PROTOCOL.md) has its own observer and scoring. Neither new service can submit a proposal or vote.

## What the model learns

The [training code](train.py) fits a three-part output adapter over a frozen, four-bit SmolLM2-135M-Instruct decoder. We generated [216 lessons](lessons.py) about ordering, timing and workload size. Training excludes historical outcomes, proposal decisions and the 18 new test descriptions. We froze the adapter and plan generator before measuring the app.

The [observer](Stateful.mo) reads the Phase 13 election journal every 21 seconds and verifies the action, candidate, ID and execution time with the NNS. It can prepare an election executed up to seven days before the observer opened. The [selector](Runtime.mo) adds a second change from the release where available. Otherwise it records an explicit fallback. Only the model's first input and the workload size plus up to 98 characters from that second description reach the decoder. The model cannot choose a URL, supply code or trigger a live application upgrade.

The [plan](plan.mjs) is a constrained nine-step test.

| Steps | Model order | Matched control |
|---|---|---|
| 1–3 | Permute Store, Timer and Record so the selected pair finishes last | Store, Timer, Record |
| 4, 6 and 7 | Permute Compute, Call and Touch | Compute, Call, Touch |
| 5 | Upgrade the isolated application | Same |
| 8 and 9 | Repeat Record and Timer | Same |
| Size | Choose small, medium or large | Use the same size |

The common state setup removes the blind spot in [Phase 14](../adaptive/PROTOCOL.md) that let a timer or record be empty at upgrade. Changing the order also changes subsequent inputs, which depend on earlier replies and state.

## What counts as evidence

The [public runner](../../.github/workflows/icp-stateful-pairs.yml) checks the queue every 20 minutes during enrollment. Scheduled runs can arrive late. It handles up to four pending elections, checks the binary digests and runs a fresh [test application](../adaptive/workloads.cpp) and peer three times for each order on both pinned PocketIC versions. Each trace contains nine sets of four values covering the reply, stored value, app record and timer count.

The [reader](compare.mjs) accepts the planned operations, exact version pair, binary digests, fixture hash and measurement format. The three baseline traces must match the expected state after every step. All three candidate traces must agree. If a trace changes, the runner repeats the entire packet before publication. A timeout, unavailable build or inconsistent measurement leaves the comparison incomplete. The observer polls for a packet for up to 14 days per election or until enrollment closes.

The observer checks the first divergence in each order and seals the full measurements. The [verifier](api.mjs) checks the installed modules and validates the IC certificate and time over the recorded statement. The certificate establishes what the observer recorded and when. The external measurements still require independent reproduction. A difference could reflect an intentional change.

## Nine matched forecasts

[A through H](../adaptive/PROTOCOL.md) retain their original rules. Method I starts from F, the Phase 12 regression governor. A repeatable change in one or more of the six [standard checks](../differential/compare.mjs) at either tested size, or in the Phase 15 AI sequence, adds four percentage points once, capped at 99.99%. The alert threshold is 4%. The Phase 14 sequence flag and the Phase 15 fixed control cannot raise method I's score. The fixed control has its own diagnostic score using F and the same six standard checks.

The [scorer](score.mjs) requires a rollout filed after opening, a matching election, an identical old and new version, runtime digests, release descriptions, fallback status, workload context and the Phase 12 forecast. The latest required receipt must precede enrollment close, the deadline, the NNS decision and any earlier incident signal. Missing evidence earns no score. The [Phase 13 eligibility rules](../differential/PROTOCOL.md) govern the seven-day outcome. Several reversed stages can represent a single incident.

All nine methods use the same eligible stages. Metrics include Brier loss, hits, misses, false alarms, incident counts and live lead time. The [reporter](publish.mjs) uses the original 13 cumulative weekly cutoffs and final follow-up. The [exploratory calibration estimate](learning.mjs) uses the earliest mature verified stage per release and keeps a prior weight of 20 releases. It has no effect on the model or forecasts.

## Separate experiments and limits

The [historical replay](observations.json) covers 13 pairs, 14 runtimes, 156 runs and 58 rollout stages. Outcomes were already known. Replays earn no prospective credit.

The [synthetic challenge](challenge.mjs) runs local copies of the application on one pinned runtime. The first experiment clears one of three fields across 13 plans and checks an unchanged control. The second uses [18 held-out descriptions](holdout.json), three for each ordered pair of different writes. The test app loses the last field only when it sees the target pair before upgrade. Fixture initialization does not count as a write. We score the frozen Phase 14 plans and both Phase 15 plans on those cases and their unchanged counterparts. The two experiments contain 312 and 432 traces respectively. All traces are public in the [measurement archive](challenge.json).

Each brief states the dependency more explicitly than typical release notes. Permutations of the same planted fault are correlated. The union of the two orders is descriptive and doubles the workload. These tests cannot estimate incident rates or demonstrate a forecasting advantage. No synthetic result enters the live comparison.
