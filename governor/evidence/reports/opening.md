# Evidence-based governor · Opening comparison

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence) · [Evidence and certificates](opening.json) · [Protocol](../PROTOCOL.md)

Observation began 2026-12-30T15:01:50Z. These forecasts have no voting authority.

These are exploratory historical results. The design team knew the incidents. Six demonstrations have twelve IC receipts. No replay counts toward the live trial.

## Execution failure within seven days of adoption

283 matched cases. Alert threshold 5.00%. Lower Brier scores mean smaller probability errors.

| Method | Brier score | Alerts | Hits | Misses | False alarms | Mean forecast |
|---|---:|---:|---:|---:|---:|---:|
| A · Historical rate | 0.01052803 | 0 | 0 | 3 | 0 | 0.43% |
| B · Phase 9 | 0.01000795 | 1 | 1 | 2 | 0 | 0.61% |
| C · Registry checks | 0.00868609 | 3 | 3 | 0 | 0 | 0.11% |
| D · Registry + LLM | 0.00869496 | 4 | 3 | 0 | 1 | 0.13% |

Adding the language model changed 1 estimates, improving 0 and worsening 1.

## Reversal within seven days of execution

58 matched cases. Alert threshold 4.00%. Lower Brier scores mean smaller probability errors.

| Method | Brier score | Alerts | Hits | Misses | False alarms | Mean forecast |
|---|---:|---:|---:|---:|---:|---:|
| A · Historical rate | 0.03340782 | 0 | 0 | 2 | 0 | 2.38% |
| B · Phase 9 | 0.03360607 | 0 | 0 | 2 | 0 | 1.68% |
| C · Registry checks | 0.03362940 | 0 | 0 | 2 | 0 | 1.56% |
| D · Registry + LLM | 0.03362940 | 0 | 0 | 2 | 0 | 1.56% |

Adding the language model changed 0 estimates, improving 0 and worsening 0.

Reversing proposals observed in the scored sample — 1. A single rollback can affect multiple stages.

The added warning on [#144987](https://dashboard.internetcomputer.org/proposal/144987) was a false alarm for execution failure. The rollback itself executed successfully.

## On-engine examples

| Proposal | A | B | C | D | Recommendation | Outcome | Status |
|---|---:|---:|---:|---:|---|---|---|
| [#145764](https://dashboard.internetcomputer.org/proposal/145764) | 0.43% | 2.57% | 0.01% | 0.01% | Abstain | Executed | Historical replay |
| [#145501](https://dashboard.internetcomputer.org/proposal/145501) | 0.43% | 0.22% | 9.48% | 9.48% | Reject | Failed | Historical replay |
| [#145228](https://dashboard.internetcomputer.org/proposal/145228) | 0.43% | 0.22% | 0.01% | 0.01% | Support | Executed | Historical replay |
| [#144991](https://dashboard.internetcomputer.org/proposal/144991) | 0.43% | 6.30% | 9.48% | 9.48% | Reject | Failed | Historical replay |
| [#144977](https://dashboard.internetcomputer.org/proposal/144977) | 0.43% | 3.24% | 9.48% | 9.48% | Reject | Failed | Historical replay |
| [#144973](https://dashboard.internetcomputer.org/proposal/144973) | 0.43% | 1.29% | 0.01% | 0.01% | Support | Executed | Historical replay |

A is the historical rate. B is Phase 9. C uses network state. D adds a language review. Individual case columns show execution risk.

Health warnings at publication — 0. The audit data includes coverage, calibration bins and measured language instructions.
