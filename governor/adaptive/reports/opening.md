# Phase 14 · Opening replay

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive) · [Protocol](../PROTOCOL.md) · [Receipts](opening.json) · [Sequence traces](../observations.json)

Historical reconstruction recorded at 2026-12-30T17:03:44Z.
We ran 156 isolated sequences across 13 version pairs after the outcomes were known. These examples earn no advance-warning credit.

Scored stages · 58 · Releases · 13 · Reversed stages · 2 · Distinct incidents · 1. Alerts start at 4%. Lower Brier scores are better.

| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historical rate | 0.03340782 | 0 | 0 | 2 | 0 | 0 | — |
| Phase 9 | 0.03360607 | 0 | 0 | 2 | 0 | 0 | — |
| Registry checks | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Registry + LLM | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Rollback predictor | 0.02945068 | 7 | 2 | 0 | 5 | 1 | — |
| Regression governor | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |
| Differential governor | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |
| Adaptive governor | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |

## What changed?

Compared with Phase 13, Phase 14 caught 0 additional reversed stages and added 0 false alarms. Of the additional alerts, 0 came from extending the standard checks.
The generated sequence differed with all standard checks clear on 0 stages. On 0 of those, the matched order also stayed clear.

## Controls

| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Same evidence without LLM | 0.03096981 | 2 | 2 | 0 | 0 | 1 | — |
| Six checks alone | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |
| Fixed order | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |

Only the sequence order changes between the two sequence runs. The fixed order has the same actions, repetitions, upgrade position and workload size. The [planted application changes](../challenge.json) are excluded.

## Coverage

0 live elections, 0 rollout stages and 0 coverage notices. Missing evidence receives no score.
0 distinct live releases contributed to the offline calibration estimate. The active model stays frozen.

- [Election #145685](https://dashboard.internetcomputer.org/proposal/145685) · sealed 2026-12-30T16:57:22Z
- [Election #145265](https://dashboard.internetcomputer.org/proposal/145265) · sealed 2026-12-30T16:57:36Z
- [Election #145067](https://dashboard.internetcomputer.org/proposal/145067) · sealed 2026-12-30T16:57:47Z
- [Election #144983](https://dashboard.internetcomputer.org/proposal/144983) · sealed 2026-12-30T16:57:59Z
- [Election #144948](https://dashboard.internetcomputer.org/proposal/144948) · sealed 2026-12-30T16:58:09Z
- [Election #144832](https://dashboard.internetcomputer.org/proposal/144832) · sealed 2026-12-30T16:58:21Z
- [Election #144738](https://dashboard.internetcomputer.org/proposal/144738) · sealed 2026-12-30T16:58:32Z
- [Election #144660](https://dashboard.internetcomputer.org/proposal/144660) · sealed 2026-12-30T16:58:46Z
- [Election #144568](https://dashboard.internetcomputer.org/proposal/144568) · sealed 2026-12-30T16:58:59Z
- [Election #144468](https://dashboard.internetcomputer.org/proposal/144468) · sealed 2026-12-30T16:59:11Z
- [Election #144316](https://dashboard.internetcomputer.org/proposal/144316) · sealed 2026-12-30T16:59:21Z
- [Election #144194](https://dashboard.internetcomputer.org/proposal/144194) · sealed 2026-12-30T16:59:34Z
- [Election #144117](https://dashboard.internetcomputer.org/proposal/144117) · sealed 2026-12-30T16:59:45Z
