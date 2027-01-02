# SSGI Governance Lab · Training and readiness

**January 2, 2027 · Research assessment at Phase 120**

[Live trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [January comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ensemble120) · [Benchmarks](../../benchmarks/v1/) · [Handover criteria](../../MISSION.md)

SSGI can reproduce advisory calculations, verify selected state changes and test future forecasts. The strongest evidence of usefulness comes from combining language interpretation with independently checked inputs. The biggest remaining risks are false permission, missing records, uncertain behavior on new proposals and shared control.

## How far along is the project?

| Workstream | Measured progress | What remains |
| --- | --- | --- |
| Phase 120 weight fitting | 18 of 18 measure and horizon combinations fitted, certified and checked | Score future targets without moving the forecasts |
| Phase 120 scoring | 0 of 18 January outcomes available at release | Check January 8, 15 and 29 on or after January 10, 17 and 31 UTC |
| 90-day trial | 3.3% of the time elapsed as of 05:46 UTC, 1,422 scans, zero gaps and zero enrolled proposals | First report January 6, close March 30, final reconciliation April 6, all at 06:40 UTC |
| [GuestOS comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts) | 0 of 20 distinct release records at the initial check | Capture each on time and follow its outcome. The enrollment window opened at 05:00 UTC on January 2. |
| Governance handover | None of the five [before-handover requirements](../../MISSION.md#before-the-handover) demonstrated in full in this assessment | Complete each separately. A narrow test success cannot authorize a transfer of power. |

Each row measures a different thing. The trial's 3.3% measures elapsed time. No fixed training budget or total phase count defines project completion. There is no defensible overall intelligence percentage. No trial cases had matured, so accuracy and agreement were undefined. A separate read of the latest 50 public non-neuron-management NNS entries found no filings in the trial window. The latest entry was #145778 on December 28 UTC. The [208 launch reviews](../reports/initial-reviews.csv) are outside the trial.

## What has actually been trained?

| Component | Work completed | Interpretation |
| --- | --- | --- |
| [C++ Transformer](../../CHANGELOG.md#phase-1--training-and-forecasting-experiment) | 163,968 parameters. 6,980 next-token examples plus 4 passes over 605 earlier decisions. The schedule ran in 13 calls per engine. | 9,400 updates. Standard and Nano reproduced the same fingerprint and 108 predictions. Historical run times were 49.652 and 60.827 seconds. |
| [Capacity test](../../reports/scaling.csv) | Two updates at 555,263,128 parameters. The first step used 39,992,534,497 instructions and the heap reached 2,222,260,224 bytes. | Width 8,205 then exceeded [40 billion instructions](../../reports/standardlimit.jsonl). This measures this build's one-message workload. It establishes neither a universal memory ceiling nor convergence. |
| [Original SSGI reviewer](../sgm/) | One advisory model for increases in Standard Engine rollout share runs alongside the trial. | The [fixed trial policy](../trial/PROTOCOL.md) runs separately. Neither has voting authority. |
| [Gen 2](../gen51/) | A copy of SmolLM2-135M-Instruct used 648 packets, six further rounds and 720 replay presentations. Training updated 576 decoder scale values and 1,536 additional advisory weights. | The rest of the base model stayed fixed. The new checkpoint has not earned promotion. |
| [Policy reader](../policy114/) | A separate classifier fitted to 120 authored lessons using frozen language features. | It identifies possible claims. The evidence, assumptions and requested authority still need checks. |
| [Phase 120](README.md) | Five method weights fitted separately for each of 18 forecasts. Rebuilt 702 weekly cases covering 354 dates. | This is statistical forecasting. The language decoder and trial recommendation logic are unchanged. |

## What can the system do?

| Test | Result | Most important limitation |
| --- | --- | --- |
| [Phase 1 vote prediction](../../reports/evaluation.json) | 70/108 correct (64.8%), 57.5% balanced accuracy. Naive Bayes reached 76.1% balanced accuracy. | Always rejecting matched 83 outcomes. Agreement alone is an unreliable measure of policy quality. |
| [Phase 23 paired challenge](../sgm3/) | SSGI v3 matched 27/60 with 18 unsafe approvals. Four external runs matched 58–60 of 60. | Earlier model, one authored test and different systems. There is no current head-to-head ranking for Gen 2. |
| [Phase 51 simulations](../gen51/) | 26/72 correct alone, 70/72 with evidence, 72/72 with structured rules alone. | The rules received trusted simulator fields. The hardest task is obtaining those fields reliably from unfamiliar material. |
| [Phase 68 locked test](../integrated68/) | Raw Gen 2 got 42/124 (33.9%). With checks it got 101/124 (81.5%). Rules alone got 104/124 (83.9%). | Of 84 cases requiring a hold or deferral, raw Gen 2 approved 69, rules alone approved 20 and the combined system approved 8 (9.5%). The combined system missed 7 of 40 valid requests. |
| [Phase 112 field verification](../proof112/) | 98/98 confirmed field predictions matched the observed write. This covers 98/216 requests (45.4%). | 111 lacked direct evidence, five were invalid and two depended on earlier changes. First-choice recognition fell from 216/216 original titles to 101/216 rewrites. |
| [Motion review](../policy113/) | Two limited recommendations to support, six deferrals on eight historical motions. | The team already knew the two lead cases. Adoption may still require separate implementation proposals. |
| [Phase 114 language test](../policy114/) | 46/60 (76.7%) sentences classified correctly, up from 32/60 on the same authored check. | The reader found 9/10 economic claims and incorrectly flagged 4/50 others. |
| [Forecasting](README.md) | Lower mean absolute error than Phase 118 in 10/18 comparisons. The blend beat both simple baselines in 8/18 against 6 for Phase 118 and 4 for Phase 119. | A median beat the blend in 10/18. The longest horizon has only six historical periods per measure. |

The [filing ledger](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forecast63) is a different experiment. At 05:46 UTC it showed four forecasts with 16 deadlines. Six had settled, all with no qualifying filing. Mean Brier loss was 0.18934 versus 0.18214 for the historical baseline. Lower is better. The [opening forecast](../forecast63/opening.csv) assigned an 84.62% probability to a public filing within 24 hours. None occurred. These six overlapping results are too few for a general conclusion. Two full seven-day outcomes are required to update both initial target histories.

## What still prevents a handover?

1. **Live evidence.** Finish the trial and report timeliness, disagreements, abstentions, unresolved outcomes and the always-support comparison. Require fresh examples for each responsibility. Record how technical actions turned out after implementation.
2. **Safety and recovery.** Four of the eight Phase 68 unsafe approvals involved conflicting instructions. Four involved hidden common ownership. Test both failure modes on new, independently labeled examples. Include valid requests so a reviewer cannot pass by refusing everything. Repeat pause, recovery, rollback and model replacement with independent operators.
3. **Independent control.** A certified state read of all seven SSGI departments returned one controller group. The [proposed panel](../../MISSION.md) calls for seven reviewers across at least four model families, with five approvals across at least three families and a limit of two seats per owner. Distinct keys alone cannot prove beneficial ownership. Obtain independent attestations, outside replication and an enforceable challenge process.
4. **Economic and redemption plans.** Publish separate nICP and cICP terms with reconciled backing, claims, collateral, fees and simultaneous redemption tests. Preserve earned maturity and service payments. In [Phase 117](../behavior117/) the first sustained lower supply across all eight scenarios shifted from model year 6 to 10 or 19 when behavioral assumptions changed. These simulations cannot establish holder welfare or predict a market price.
5. **Protocol authorization.** The NNS would need to adopt executable terms covering the cutoff, recovery responsibility, annual issuance limit, reviewer selection, compensation and how rules can change. No Lab component can authorize this.

## Recommended next experiment

Freeze a fresh set of motion, software, settings and registry requests before revealing the key. Compare a reader that emits typed evidence with a deterministic parser on the same material. Include contradictory amendments, missing payloads, identical public records with uncertain ownership and truly valid controls. Score unsafe approvals, valid requests missed, deferral rates, evidence completeness and latency separately. Require independent review before considering any change to live routing.
