# Phase 12 · Opening replay

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?regression) · [Protocol](../PROTOCOL.md) · [Receipts](opening.json)

Historical replay recorded at 2026-12-30T15:55:08Z.
The known incident and previous false alarms informed the design. The nine on-engine demonstrations have no live prediction credit.

58 stages across 13 versions. 2 reversed stages from 1 distinct incident. Warnings start at 4%. Lower Brier scores indicate smaller probability errors.

| Forecast | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to first observed signal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historical rate | 0.03340782 | 0 | 0 | 2 | 0 | 0 | — |
| Phase 9 | 0.03360607 | 0 | 0 | 2 | 0 | 0 | — |
| Registry checks | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Registry + LLM | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Rollback predictor | 0.02945068 | 7 | 2 | 0 | 5 | 1 | — |
| Regression governor | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |

## Differential tests

Stages with a new test rejection · 2. Stages requiring a mandatory check · 1. Earlier alerts moved to the watchlist · 5. Reversed stages lost to that filter · 0.

Without language inference, the same source and deployment checks caught 2 reversed stages and raised 0 false alarms. The control Brier score was 0.03096981.

## Coverage and learning

0 live stages, 0 unlinked records and 0 coverage flags. The candidate calibration uses 0 distinct live versions. The deployed model stays frozen.

- [#145475](https://dashboard.internetcomputer.org/proposal/145475) · demonstration sealed 2026-12-30T15:53:40Z
- [#145003](https://dashboard.internetcomputer.org/proposal/145003) · demonstration sealed 2026-12-30T15:53:46Z
- [#144973](https://dashboard.internetcomputer.org/proposal/144973) · demonstration sealed 2026-12-30T15:53:50Z
- [#144962](https://dashboard.internetcomputer.org/proposal/144962) · demonstration sealed 2026-12-30T15:53:58Z
- [#144308](https://dashboard.internetcomputer.org/proposal/144308) · demonstration sealed 2026-12-30T15:54:05Z
- [#144263](https://dashboard.internetcomputer.org/proposal/144263) · demonstration sealed 2026-12-30T15:54:12Z
- [#144241](https://dashboard.internetcomputer.org/proposal/144241) · demonstration sealed 2026-12-30T15:54:17Z
- [#144228](https://dashboard.internetcomputer.org/proposal/144228) · demonstration sealed 2026-12-30T15:54:24Z
- [#144218](https://dashboard.internetcomputer.org/proposal/144218) · demonstration sealed 2026-12-30T15:54:30Z
