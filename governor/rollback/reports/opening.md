# Phase 11 · Opening replay

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rollback) · [Protocol](../PROTOCOL.md) · [Receipts](opening.json)

Historical reconstruction only. Opening check at 2026-12-30T15:28:41Z.
The November incident informed this design. Its case study is excluded from the prospective trial. No retrospective lead time is claimed.

58 mature stages across 13 versions. 2 reversed stages from 1 distinct incident. The warning threshold is 4%. Lower Brier scores indicate less probability error.

| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to first observed signal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historical rate | 0.03340782 | 0 | 0 | 2 | 0 | 0 | — |
| Phase 9 | 0.03360607 | 0 | 0 | 2 | 0 | 0 | — |
| Registry checks | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Registry + LLM | 0.03362940 | 0 | 0 | 2 | 0 | 0 | — |
| Rollback predictor | 0.02945068 | 7 | 2 | 0 | 5 | 1 | — |

## What the language step added

Without language inference, the same evidence produced 2 hits and 0 false alarms. Its Brier score was 0.03096981. The LLM changed 41 estimates, improving 36 and worsening 5.

## Coverage

0 live stages under review. 0 unmatched Phase 11 records. 0 Phase 9 records missing from the prior comparison. 0 coverage flags. See the JSON file for evidence and diagnostics.

- [#145475](https://dashboard.internetcomputer.org/proposal/145475) · historical demonstration sealed 2026-12-30T15:27:22Z
- [#145003](https://dashboard.internetcomputer.org/proposal/145003) · historical demonstration sealed 2026-12-30T15:27:27Z
- [#144973](https://dashboard.internetcomputer.org/proposal/144973) · historical demonstration sealed 2026-12-30T15:27:34Z
- [#144962](https://dashboard.internetcomputer.org/proposal/144962) · historical demonstration sealed 2026-12-30T15:27:40Z
