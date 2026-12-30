# Phase 18 · Opening replay

[Twelve-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation) · [Protocol](../PROTOCOL.md) · [Evidence](opening.json)

Historical reconstruction recorded at 2026-12-30T18:35:12Z.
Each scenario starts at the last known executed split. Reconstructed forecasts do not count toward live performance.

Scored stages · 58 · Releases · 13 · Reversed stages · 2 · Distinct incidents · 1. Warnings start at 4%. Lower Brier scores are better.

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
| State-aware governor | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |
| Peer-reviewed governors | 0.02932956 | 2 | 2 | 0 | 0 | 1 | — |
| Continuous learning | 0.02926359 | 2 | 2 | 0 | 0 | 1 | — |
| Governance simulation | 0.03073568 | 2 | 2 | 0 | 0 | 1 | — |

## Decision simulation

Advance · 56 · Stage · 2 · Hold · 0. The three forecasts favored different actions on 3 stages. Changing the assumptions changed the preferred action on 22 stages.

The default cost of exposure is 24 times the cost of delay. The simulator assumes 75% of problems surface within 24 hours and a 2% false signal rate. A seven-day hold avoids new exposure. These are assumptions. Only the submitted rollout has an observed outcome.

Change in Brier score from Phase 17 · 0.00147209 (lower is better). Phase 18 added 0 correct warnings, lost 0, added 0 false alarms and avoided 0.

## Live evidence

Verified receipts including the opening record · 1 · Coverage notices · 0. Missing evidence receives no score.


## Proposals

| Proposal | Starting share | Requested | Forecast | Default action | Initial share | D / E / K | Observed rollout |
|---|---:|---:|---:|---|---:|---|---|
| [#144192](https://dashboard.internetcomputer.org/proposal/144192) | 80.00% | 100.00% | 1.41% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144218](https://dashboard.internetcomputer.org/proposal/144218) | 0.00% | 20.00% | 2.47% | Advance | 20.00% | Advance / Stage / Advance | No observed reversal |
| [#144228](https://dashboard.internetcomputer.org/proposal/144228) | 20.00% | 40.00% | 2.37% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144241](https://dashboard.internetcomputer.org/proposal/144241) | 40.00% | 60.00% | 2.37% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144263](https://dashboard.internetcomputer.org/proposal/144263) | 60.00% | 80.00% | 2.37% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144308](https://dashboard.internetcomputer.org/proposal/144308) | 80.00% | 100.00% | 2.37% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144339](https://dashboard.internetcomputer.org/proposal/144339) | 0.00% | 20.00% | 1.48% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144353](https://dashboard.internetcomputer.org/proposal/144353) | 20.00% | 40.00% | 1.39% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144368](https://dashboard.internetcomputer.org/proposal/144368) | 40.00% | 60.00% | 1.39% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144394](https://dashboard.internetcomputer.org/proposal/144394) | 60.00% | 80.00% | 1.39% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144459](https://dashboard.internetcomputer.org/proposal/144459) | 80.00% | 100.00% | 1.39% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144493](https://dashboard.internetcomputer.org/proposal/144493) | 0.00% | 20.00% | 1.57% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144507](https://dashboard.internetcomputer.org/proposal/144507) | 20.00% | 40.00% | 1.35% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144520](https://dashboard.internetcomputer.org/proposal/144520) | 40.00% | 60.00% | 1.35% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144573](https://dashboard.internetcomputer.org/proposal/144573) | 60.00% | 80.00% | 1.35% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144574](https://dashboard.internetcomputer.org/proposal/144574) | 80.00% | 100.00% | 1.35% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144578](https://dashboard.internetcomputer.org/proposal/144578) | 0.00% | 20.00% | 1.55% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144591](https://dashboard.internetcomputer.org/proposal/144591) | 20.00% | 40.00% | 1.45% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144603](https://dashboard.internetcomputer.org/proposal/144603) | 40.00% | 60.00% | 1.45% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144615](https://dashboard.internetcomputer.org/proposal/144615) | 60.00% | 80.00% | 1.45% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144649](https://dashboard.internetcomputer.org/proposal/144649) | 80.00% | 100.00% | 1.45% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144667](https://dashboard.internetcomputer.org/proposal/144667) | 0.00% | 20.00% | 1.55% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144683](https://dashboard.internetcomputer.org/proposal/144683) | 20.00% | 40.00% | 1.33% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144696](https://dashboard.internetcomputer.org/proposal/144696) | 40.00% | 60.00% | 1.33% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144719](https://dashboard.internetcomputer.org/proposal/144719) | 60.00% | 80.00% | 1.33% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144735](https://dashboard.internetcomputer.org/proposal/144735) | 80.00% | 100.00% | 1.33% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144756](https://dashboard.internetcomputer.org/proposal/144756) | 0.00% | 20.00% | 1.53% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144838](https://dashboard.internetcomputer.org/proposal/144838) | 20.00% | 40.00% | 1.44% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144839](https://dashboard.internetcomputer.org/proposal/144839) | 40.00% | 60.00% | 1.44% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144840](https://dashboard.internetcomputer.org/proposal/144840) | 60.00% | 80.00% | 1.44% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144841](https://dashboard.internetcomputer.org/proposal/144841) | 80.00% | 100.00% | 1.44% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144862](https://dashboard.internetcomputer.org/proposal/144862) | 0.00% | 20.00% | 1.51% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#144871](https://dashboard.internetcomputer.org/proposal/144871) | 20.00% | 40.00% | 1.42% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#144883](https://dashboard.internetcomputer.org/proposal/144883) | 40.00% | 60.00% | 1.42% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#144902](https://dashboard.internetcomputer.org/proposal/144902) | 60.00% | 80.00% | 1.42% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#144927](https://dashboard.internetcomputer.org/proposal/144927) | 80.00% | 100.00% | 1.42% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#144962](https://dashboard.internetcomputer.org/proposal/144962) | 0.00% | 20.00% | 5.97% | Stage | 10.00% | Advance / Stage / Stage | Reversed |
| [#144973](https://dashboard.internetcomputer.org/proposal/144973) | 20.00% | 40.00% | 5.87% | Stage | 30.00% | Advance / Stage / Stage | Reversed |
| [#145003](https://dashboard.internetcomputer.org/proposal/145003) | 0.00% | 20.00% | 1.28% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#145007](https://dashboard.internetcomputer.org/proposal/145007) | 20.00% | 40.00% | 1.28% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#145035](https://dashboard.internetcomputer.org/proposal/145035) | 40.00% | 60.00% | 1.28% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#145046](https://dashboard.internetcomputer.org/proposal/145046) | 60.00% | 80.00% | 1.28% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#145056](https://dashboard.internetcomputer.org/proposal/145056) | 80.00% | 100.00% | 1.28% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#145109](https://dashboard.internetcomputer.org/proposal/145109) | 0.00% | 20.00% | 1.37% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#145215](https://dashboard.internetcomputer.org/proposal/145215) | 20.00% | 40.00% | 1.28% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#145226](https://dashboard.internetcomputer.org/proposal/145226) | 40.00% | 60.00% | 1.28% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#145248](https://dashboard.internetcomputer.org/proposal/145248) | 60.00% | 80.00% | 1.28% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#145264](https://dashboard.internetcomputer.org/proposal/145264) | 80.00% | 100.00% | 1.28% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#145475](https://dashboard.internetcomputer.org/proposal/145475) | 0.00% | 20.00% | 1.36% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#145486](https://dashboard.internetcomputer.org/proposal/145486) | 20.00% | 40.00% | 1.27% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#145528](https://dashboard.internetcomputer.org/proposal/145528) | 40.00% | 60.00% | 1.27% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#145529](https://dashboard.internetcomputer.org/proposal/145529) | 60.00% | 80.00% | 1.27% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#145533](https://dashboard.internetcomputer.org/proposal/145533) | 80.00% | 100.00% | 1.27% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
| [#145709](https://dashboard.internetcomputer.org/proposal/145709) | 0.00% | 20.00% | 1.35% | Advance | 20.00% | Advance / Advance / Advance | No observed reversal |
| [#145716](https://dashboard.internetcomputer.org/proposal/145716) | 20.00% | 40.00% | 1.26% | Advance | 40.00% | Advance / Advance / Advance | No observed reversal |
| [#145748](https://dashboard.internetcomputer.org/proposal/145748) | 40.00% | 60.00% | 1.26% | Advance | 60.00% | Advance / Advance / Advance | No observed reversal |
| [#145763](https://dashboard.internetcomputer.org/proposal/145763) | 60.00% | 80.00% | 1.26% | Advance | 80.00% | Advance / Advance / Advance | No observed reversal |
| [#145764](https://dashboard.internetcomputer.org/proposal/145764) | 80.00% | 100.00% | 1.26% | Advance | 100.00% | Advance / Advance / Advance | No observed reversal |
