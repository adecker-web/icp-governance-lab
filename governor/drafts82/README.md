# Phase 82 · One change or several?

[Compare drafts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?drafts82) · [Registered protocol](https://github.com/adecker-web/icp-governance-lab/commit/eb251ef715d92052e9f791a4afaedcc112c961cb) · [Frozen code and scoring](https://github.com/adecker-web/icp-governance-lab/commit/2a96799f867d7372f77e14097c74861d516cb57e) · [Results](report.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/xrzuu-bqaaa-aaaeo-qabaa-cai)

The governor can now draft alternatives for a single supported registry field, simulate each stage, reject plans that miss the requested end state and rank the rest. **A smaller step can buy time for review, but that delay can make a plan obsolete.** The reviewer must pause if another write intervenes. It has no method to submit a proposal, vote or execute a change.

## The tradeoff in 487 historical cases

The original request already met the study limits in 486 cases. The planner set [144987](https://dashboard.internetcomputer.org/proposal/144987) aside for independent rollback review. Among 835 distinct candidate sequences across those 486 cases, the planner selected 431 single changes and 55 two-step plans. In those 55, each stage contained half of the outstanding work. This cost 55 extra reviews. A simpler policy choosing the fewest steps covered the same 486 cases. There was **no primary coverage gain**.

For [144048](https://dashboard.internetcomputer.org/proposal/144048) the original request moved to 20% on a new release. The alternative goes to 10%, rechecks the field and then targets 20%. The next recorded change came about 27 minutes later. Even a one-hour review interval would have stopped the second step. For [144001](https://dashboard.internetcomputer.org/proposal/144001) the proposed sequence is 60% → 70% → 80%. A further change came after about 8.8 hours, leaving room for either interval in the simulation.

| At the recorded predecessor | Primary | Familiar replay |
|---|---:|---:|
| Complete historical cases | 487 | 210 |
| Distinct edits or sequences considered | 835 | 368 |
| Eligible sequences | 835 | 366 |
| Requests with an eligible one-step edit | 486 | 208 |
| Requests with a complete plan | 486 | 210 |
| Requests with competing eligible drafts | 55 | 30 |
| Selected plans with multiple stages | 55 | 30 |
| Total reviews under the fewest-stage policy | 486 | 212 |
| Total reviews under the default cost | 541 | 243 |
| Plans interrupted at one-hour intervals | 5 | 7 |
| Plans interrupted at six-hour intervals | 17 | 12 |

An interruption means a later recorded change to the same field occurred by a scheduled recheck. The simulation stops even if a later change would restore the original value. It holds the recorded schedule fixed. Real responses could differ. These counts measure possible conflicts. They provide no estimate of actual damage or operational benefit.

The two additional cases in the familiar sample were [145053](https://dashboard.internetcomputer.org/proposal/145053) and [145275](https://dashboard.internetcomputer.org/proposal/145275). Both exceeded the illustrative four-node limit in one step. For 145275 the draft adds two nodes at a time to move from 20 to 26. The next recorded change came before an hour elapsed. A plan that meets local limits can still be impractical.

## How the choice is made

The [Lab program](DraftLab.mo) fits counts from [1,507 earlier examples](../adaptive81/training.json) at installation. It uses the smoothed action-type rate of another change within 24 hours. The [Phase 81 title model](../adaptive81/) did not improve its registered result. No base language weights changed. The cost formula and limits are research choices. They carry no protocol or economic authority.

1. Reuse the [Phase 81 evidence checks](../adaptive81/Plan.mo). Preserve any earlier hold and otherwise defer. Keep the exact target revision and only outstanding node changes. Include leaving the field alone as a reference outside the candidate counts.
2. Compare the submitted edit, any needed correction and balanced partitions with up to eight stages. Cap rollout increases at 20 percentage points and membership edits at four IDs per stage. An add/remove pair stays together and counts as two edits but one work unit. Order by dictionary ID, without claiming this is the best placement of nodes. GuestOS revisions cannot be split.
3. For each eligible plan, score the largest share of work in a step, rounded up in basis points, plus the cost of each extra review. Lower wins, with ties going to fewer stages. Default cost is 1,500 plus one quarter of the action-type rate in basis points rounded down. The score measures this preference only. It cannot establish safety or the best outcome for ICP holders.
4. Require a fresh predecessor, field history, health, capacity, dependencies and independent approval at each step. [Checkpoint tests](../tests/drafts82.mjs) use synthetic observations. These checks are prerequisites for consideration. The Lab cannot attest that they are satisfied in production.

| Primary review cost | Total reviews | Plans changed from default | Interrupted at 1 h | Interrupted at 6 h |
|---|---:|---:|---:|---:|
| Action type | 541 | 0 | 5 | 17 |
| 500 | 639 | 49 | 5 | 25 |
| 1,500 | 590 | 49 | 5 | 21 |
| 5,000 | 486 | 55 | 0 | 0 |

At 5,000 every primary choice fits in one step. Such plans have no between-stage checkpoint at which this particular test can stop them. A separate [delay simulation](grade.mjs) omits the focal write and replays later feasible updates before generating a draft. After 24 hours only 450 primary cases still supported a draft. In 28 the rollout had passed the target, in eight the release had changed, and one still needed rollback review.

## Evidence and limits

These are the [same 697 complete cases](../adaptive81/cases.json) used in Phase 81. They were selected for supported operations, matched writes and complete follow-up. Direct NNS reads confirmed 17 primary and 100 familiar inputs. The public archive supplied 470 and 110 respectively. Matching final fields checks consistency on this selected history. No result is an independent estimate of future accuracy. The replay does not check subnet topology, capacity, operator intent, software quality, consensus behavior or the merits of ending staking.

[Deployed validation](validation.json) matched all 4,879 default-policy inputs across seven checkpoints and 29 additional controls. The [certified receipt](opening.json) binds the module and training checkpoint. The [local comparison](api.mjs) checks the query replies. The [independent checker](check.mjs) reconstructs the candidate family, scores and end states, sharing the Phase 81 eligibility gate. The [Lean proofs](Bounds.lean) cover abstract partition bounds, pair counts, score arithmetic and interrupted stages. They do not verify the entire program or the network.

## Reproduce

From the governor directory with the [Phase 77 toolchain](../transitions77/README.md), run the following commands. The first replays the saved evidence locally. The second also queries the deployed Lab. The last checks the dashboard. The [Phase 81 instructions](../adaptive81/) explain how to rebuild the historical inputs.

```sh
bash drafts82/verify.sh --offline
bash drafts82/verify.sh
node tests/drafts82-ui.mjs
```

The separate [query-only service](drafts82.did) has no timer. The dashboard can ask it to compare fresh snapshots from the existing observer. The 90-day trial, prospective forecast ledger and original reviewer remain unchanged.
