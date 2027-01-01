# Phase 106 · When a competing release deploys

[Replay the forecast](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?event106) · [Isolated Training Lab](https://dashboard.internetcomputer.org/canister/vzdlr-tqaaa-aaaeo-qabma-cai) · [Results](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep this rule advisory.** In the historical replay, four switches to a competing variant corrected one false alarm 4 hours 31 minutes and 29 seconds before the next scheduled forecast. The other 22 releases were unchanged. Removing the affected release or its connected family erased the gain. The first forecast remained wrong.

Phase 105 had already identified this case. We [published the protocol](https://github.com/adecker-web/icp-governance-lab/commit/197e822d94003461817bcd34a073cf33203a3455) before fitting and [froze the rule and predictions](https://github.com/adecker-web/icp-governance-lab/commit/43bf9eaedf69e5096c4fe99257a5bf2466f41533) before computing these scores. This is a development test. Only new releases can show whether it generalizes.

## What the event rule learned

The [Training Lab](Lab.mo) fits an integer threshold from 52 earlier releases. Ten base releases had eligible direct variants. Eight of the ten base releases eventually deployed. A single competing subnet led in two of those eight cases, #141556 and #142444. The largest count before a successful base deployment was one, so the rule requires two. It would require more if a larger lead had previously reversed. With no supporting examples it would keep the previous forecast.

The [evidence builder](source.mjs) locks the subject and eligible direct variants at the delayed origin. It uses the Phase 98 filing window and excludes revisions that already deployed. The maximum number of eligible direct variants in training was one. Seeing two marks unfamiliar structure. The flag alone never changes the forecast.

For 12 hours after the delayed origin, watch revision changes on the same 47 tracked subnet records. Count the first switch to any eligible direct variant on each distinct subnet, including switches across different variants. After the trigger, divide the scheduled deployment odds by 2 raised to the distinct count, capped at four switches. At two, three and four switches the divisors are 4, 8 and 16. These divisors are a fixed sensitivity assumption. Correlated subnet rollouts can exaggerate the strength of the evidence.

Every adjustment starts from the latest Phase 105 forecast at hour zero or six. Never apply a multiplier twice to the same evidence. Use the first whole second strictly after each registry timestamp and batch simultaneous events. Stop at the first subject transition or hour 12. All 94 scheduled predictions and their next-day probabilities remain intact. Phase 106 adds a separate estimate of deployment by the original day-21 deadline. It leaves the language model and the 90-day reviewer unchanged.

## The remaining false alarm

[Proposal #144832](https://dashboard.internetcomputer.org/proposal/144832) had two eligible variants. All four switches went to [#144830](https://dashboard.internetcomputer.org/proposal/144830). The original release did not deploy by the deadline.

| November 16, 2026 UTC | Observation | Scheduled estimate | Event estimate |
|---|---|---:|---:|
| 05:00:00 | First check | 76.08% | 76.08% |
| 11:00:00 | Six-hour check | 72.57% | 72.57% |
| 12:28:13 | First switch, registry 65747 | 72.57% | 72.57% |
| 12:28:31 | Second switch, registry 65748 | 72.57% | 39.81% |
| 12:59:32 | Third switch, registry 65751 | 72.57% | 24.85% |
| 12:59:53 | Fourth switch, registry 65752 | 72.57% | 14.18% |

The scheduled model corrected itself at 17:00. The registry replay assumes evidence is available at the next whole second. With ideal checks 13 and 43 minutes past the hour, the new rule would first correct the call at 12:43, 4 hours 17 minutes ahead of the scheduled change. Neither time measures actual network or job latency. The separate next-day timing error on #144468 remains open.

## Same-time comparison

Each of the 23 delayed releases has equal weight. Within each release the [scorer](grade.mjs) integrates squared probability error over the exact waiting time. It uses the same interval for every method. The time columns sum errors at the 50% decision boundary. Two releases that had already arrived before the delayed origin remain outside the comparison.

| Rule | Mean time-weighted Brier loss | False alarm time | Miss time |
|---|---:|---:|---:|
| Hold Phase 105 | 0.035959 | 12h 00m 00s | 0 |
| React to one switch | 0.027911 | 7h 28m 31s | 0 |
| Phase 106 at registry time | 0.027915 | 7h 28m 31s | 0 |
| Phase 106 with simulated polling | 0.028349 | 7h 43m 00s | 0 |

Time-weighted Brier loss fell 22.4% at registry time and 21.2% with simulated polling. The one-switch control scored slightly better on this sample. No rule changed the initial call. September was unchanged across six releases. On the 17 October–December releases, the loss fell from 0.043326 to 0.032443. Just one of two connected families improved. Leaving out the 12-member family containing #144832 yielded 0.013704 for both rules on the remaining 11 releases. Two registered checks therefore failed.

## Verification and prospective use

[Lean](Rules.lean) proves the unchanged forecast at divisor one, monotonicity in the divisor, the probability bound, the training threshold safeguard and the exact 50% boundary. These are arithmetic guarantees. They cannot establish future accuracy. The [independent Python replay](replay.py) rebuilt the model, evidence references, 50 records, checkpoint and exact rational losses. [Tests](../tests/event106.mjs) covered all 480,048 probability and breadth pairs, duplicates, simultaneous events and time cutoffs. The [deployed Lab](validation.json) matched all 50 records in multiple batch orders and 497 controls. Local verification rejected 600 altered records.

The [publication workflow](https://github.com/adecker-web/icp-governance-lab/actions/runs/53214284640) verified the comparison and the [monitor](watch.mjs). Eligibility starts January 2, 2027 at 05:00 UTC. Each eligible release binds the Phase 105 record, rule, training memory, Lab ID, module and checkpoint. A missing extension leaves earlier publications intact. The cohort stays capped at 20. The original twice-hourly schedule continues until the last monitoring window closes.

The monitor reads issued routes and registry updates, reconstructs the current scheduled estimate from earlier evidence, checks the adjustment against the live Lab and logs provisional estimates and sampling times. It uses a compact [registry history](history.mjs) for the 56-day lookback. A proposal feed that has yet to advance past an origin is flagged. Delays or failed samples can leave gaps. An actual observation is never inferred from a later reconstruction. The independent [settlement](settle.mjs) uses registry time and requires all 20 timely witnesses, complete filings and 420 original daily windows. No votes, proposal submission, backfill or automatic promotion.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the project Motoko toolchain. From the governor directory run

```sh
npm ci --ignore-scripts
bash event106/verify.sh
```

Add `--inputs` to reconstruct the source records from the restored Phase 78 registry and Phase 87 filings. Add `--live` to check the deployed Lab. The default tests use disposable repositories for publication. For future scoring, follow the [prospective preparation](../bounded100/README.md#reproduction) through the witness step and run `node event106/settle.mjs`. The [workflow](../../.github/workflows/icp-stall89.yml) shows the separate online sampling commands.
