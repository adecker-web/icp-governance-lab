# Phase 85 · Planning across linked proposals

[Explore the four weeks](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?world85) · [Registered protocol](PROTOCOL.md) · [Commitments](lock.json) · [Scores](report.json) · [Lab comparison](validation.json)

**Planning ahead reduced simulated loss. The language features made little difference.** Across 624 simulated situations the adaptive planner improved on a fixed schedule by 1.75% and a one-week greedy policy by 23.42%. These are reductions in a constructed loss function. They do not establish better live decisions, a staking transition benefit or actual ICP savings.

The [Training Lab](Lab.mo) fits two forecast tables on frozen SSGI Gen 2 representations and uses them in a [four-week planner](World.mo). The planner is a separate, query-only advisor. It cannot submit proposals, vote, execute changes or modify the original 90-day experiment. The decoder weights and live reviewers are unchanged.

## What changed in the simulation?

Suppose both a membership edit and a GuestOS upgrade are available. Each gets one week. Activating a new workload must follow both. The remaining week can buy backup service or stay idle. The planner examines all 16 feasible schedules, commits to the same first action under either future and may take different actions from week two if a disruption appears. The two branches differed in 223 cases. A new observation must pass the guard before the Lab will return a continuation.

For example, in the high-exposure simulation using [#142584](https://dashboard.internetcomputer.org/proposal/142584) and [#142552](https://dashboard.internetcomputer.org/proposal/142552), the planner starts with membership. With no disruption, it upgrades GuestOS, activates work and waits. With a disruption, it reserves backup in week two and moves the upgrade and activation back one week. In the latter simulation backup serves 13 units during the week the primary service is unavailable. Removing backup alone raises loss from 288 to 336. The experiment assumes the two requests are known together. The alternative timelines are hypothetical.

## Registered comparison

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/281c4668726c95fa6a972855cd7c46534aece933) preceded the [implementation and fitted models](https://github.com/adecker-web/icp-governance-lab/commit/6b3d9d20a46998eb71759001552a22e664672a75). The implementation commit determined four sets of stress inputs per pair. The [prediction commit](https://github.com/adecker-web/icp-governance-lab/commit/8f529beb052f80897be77a06f432466facd073f6) fixed all schedules and determined the 322 simulated disruptions. [Scoring](bench.mjs) uses the same draw and same historical review indicators for each policy. All policies covered all 624 cases. Lower loss is better.

| Policy | Mean loss | Unserved units | Weeks primary unavailable | Operating cost | Modeled burn | Cost less burn | Gen 2 wins / ties / losses |
|---|---:|---:|---:|---:|---:|---:|---:|
| Adaptive Gen 2 | 392.48 | 23.11 | 1.319 | 201.87 | 158.10 | 43.77 | — |
| Fixed schedule | 399.46 | 24.11 | 1.316 | 201.63 | 155.82 | 45.81 | 74 / 544 / 6 |
| One-week greedy | 512.50 | 41.56 | 1.571 | 160.44 | 102.42 | 58.02 | 606 / 13 / 5 |
| Recorded edit order | 478.26 | 37.02 | 1.498 | 164.63 | 116.96 | 47.68 | 395 / 219 / 10 |
| Adaptive action rate | 392.50 | 23.11 | 1.319 | 201.89 | 158.10 | 43.79 | 1 / 623 / 0 |

The best schedule with perfect hindsight averaged 390.01. Fixed planning minimizes expected loss using a single schedule. Greedy minimizes the current week among feasible continuations. Recorded order places both edits first, followed by activation and an idle week. The adaptive action-rate policy uses the same optimization with only the kind of edit for forecasting. The primary test required full coverage, no guard violations and lower mean loss than both fixed and greedy. All three conditions held. The small rise in primary downtime relative to fixed planning illustrates why missed service and primary availability are separate metrics.

| Same choices rescored | Adaptive Gen 2 | Fixed | Greedy | Recorded order | Adaptive action rate |
|---|---:|---:|---:|---:|---:|
| No disruptions | 348.97 | 365.31 | 419.60 | 370.60 | 348.86 |
| Half the missed-service penalty | 330.42 | 334.93 | 397.55 | 375.26 | 330.44 |
| Twice the penalty | 516.61 | 528.52 | 742.41 | 684.26 | 516.63 |

### Two interventions

Keep the stress, workload, per-edit review indicators and all other time slots fixed on the selected adaptive branch. Compare the new trajectory with the original without optimizing again.

* Swapping the membership and GuestOS edits increased average loss by 18.85. It helped in 19 cases, tied in 309 and hurt in 296.
* Replacing the backup reservation with an idle week increased average loss by 70.11 over all 624 cases. Among the 265 reservations, it helped in two cases, tied in three and hurt in 260. The conditional mean increase was 165.08.

These are causal effects **within the simulator**. A real operator could respond differently. The review indicators come from the original writes, even when those writes change order in the simulation. They measure a proxy for review burden. Neither the disruption probabilities nor the service and economic parameters were estimated from live operations.

## Forecasts and the contribution of language

The [input builder](records.mjs) reconstructs membership and GuestOS jointly from Phase 84. It excludes 84 of 3,341 writes with inadequate lookback and 40 with incomplete follow-up. Of 3,217 usable writes, 1,337 had a filing and full week of outcomes before May 1, 2026 UTC. The 1,815 later filings form the retrospective test set. The remaining 65 were outside both groups. A second fit using all 3,217 completed examples is for new scenarios only.

| Change within seven days | Observed | Gen 2 | Size and activity | Action rate | Pooled rate |
|---|---:|---:|---:|---:|---:|
| Either field | 1,043 / 1,815 | 0.229202 | **0.229041** | 0.238835 | 0.244544 |
| Other field | 201 / 1,815 | 0.061861 | **0.061700** | 0.062845 | 0.098595 |

The table gives Brier scores, the mean squared probability errors. Smaller is better. The simpler size-and-activity model did slightly better on both targets. The models differed on only 50 predictions for each target. The [five public operation descriptions](../replan83/prompts.mjs) used here represent GuestOS and four membership patterns. The [fitted layer](Learn.mo) weights examples by matching bits above 96 of 128 within the same action family, subnet size band and recent activity group. It shrinks toward the action rate with weight 384. The comparison removes the similarity weights and uses weight 12 for shrinkage. A full match contributes 32 units in the weighted model.

The registered adaptive action-rate comparison removes size and activity as well as language. In an **additional exploratory check after grading**, we [removed only language similarity](diagnostics.mjs) and kept size and activity. Only one of 624 plans changed. Mean loss became 392.51. See the [diagnostics](diagnostics.json). This check did not change the locked plans or the primary result.

The 156 adjacent pairs come from 43 subnets and 226 distinct requests. All 43 subnets repeat, and 86 requests occur twice. Two candidates had intervening changes and one lacked lookback. Both orders had to reach the same observed joint state. Of the 156 pairs, four have direct-source matches for both edits, 110 for one edit and 42 for neither. The remainder rely on the archived public sources described in [Phase 84](../causal84/). The cases overlap and are not independent trials. This historical dataset had already been studied. The later-trained representation and the fact that both requests are supplied limit claims about prospective performance.

## Assumptions and units

[Stress settings](scenario.mjs) use disruption probabilities of 10%, 35%, 65% and 90% and vary other inputs too. A disruption adds unavailable nodes from week two onward. Membership can change node count immediately and relieve some unavailability from the next week. Maintenance adds the larger number of incoming or outgoing members during the edit, or one node for GuestOS. If unavailable nodes exceed floor((nodes − 1) / 3), the primary serves zero that week. Otherwise it provides the specified capacity, with a boost after the GuestOS edit. Reserved backup capacity is independent. This is a stress assumption specific to this model.

Service is capped by capacity and active demand. Waiting to activate incurs missed units against the full potential workload throughout. Spend includes node operations, backup rent, edit or activation fees and review charges. For an edit the review charge rounds the sum of two terms. Multiply the probability of either change by 10, or 4 with backup. Multiply the probability of a change in the other field by 16, or 5 if the other edit is complete. Planning uses forecasts. Grading substitutes the recorded binary indicators.

Illustrative issuance is assumed to fund all spend. Modeled burn equals served units times the supplied burn rate. Net issuance is spend less burn. **Loss = spend + missed units × (penalty + burn rate)**. Within a case this equals net issuance plus the service penalty and a constant for potential burn. These normalized units are unrelated to actual ICP amounts, current prices or real protocol issuance.

## Verification

The [Motoko interface](world85.did) exposes only checkpoint, advise and resume queries. The [certificate](opening.json) authenticates the module and trained state. [Validation](validate.mjs) compares live responses against the local implementation. The recorded digests cover 3,120 plans and both continuations for all 624 adaptive Gen 2 plans. Another 113 controls cover normal, malformed and blocked cases. Query results are checked by reproduction. The certificate covers the checkpoint. Each reply is checked separately.

A prior hold stays on hold. Earlier deferral, evidence older than 120 seconds, pending work, incomplete checks and a changed first step or state prevent continuation. The example evidence is constructed for the scenario. It does not attest to actual current subnet conditions. [Independent enumeration](check.mjs) checks the arithmetic and minima. The [Lean proofs](Rules.lean) cover abstract guards, shared first actions, bounds and accounting. They do not verify the whole deployed program.

From the governor directory with the [project toolchain](../), run `bash world85/verify.sh --offline` for the local replay, saved certificate, Lean checks, compiled WASI tests and diagnostics. Use `bash world85/verify.sh --inputs` to recheck the upstream registry range and representations and compare with the deployed Lab. Run `node tests/world85-ui.mjs` to test the interactive replay. None of these commands deploy or modify the trial.
