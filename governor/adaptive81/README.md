# Phase 81 · Is the proposal still current?

[Interactive review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive81) · [Training Lab observer](https://dashboard.internetcomputer.org/canister/4ppgk-2yaaa-aaaeo-qaa7q-cai) · [Registered protocol](https://github.com/adecker-web/icp-governance-lab/commit/e30fa855232b6744c1364a437cbdee9ba5557ce3) · [Locked forecasts and rules](https://github.com/adecker-web/icp-governance-lab/commit/edbc8629745b9af816e3c9f310b28c5971f63278) · [Scoring](SCORING.md)

A request that made sense at filing can conflict with an intervening change. The planner rechecks the registry, compares full revisions and node sets, and either keeps a candidate, prepares a revised draft or withholds the edit. The guard retains a hold and otherwise defers. Only independent review can determine whether an action is desirable. The planner has no execution or voting interface.

## Twenty-eight new reversals and one explicit rollback

In the primary simulation a one-day delay changed the starting field in 36 of 487 cases. The replay leaves out the focal edit and attempts the same later edits if locally feasible. Blindly reapplying the request would have reduced progress on the same release pair 29 times across 12 distinct pairs. **28 reductions emerged after the delay.** [144987](https://dashboard.internetcomputer.org/proposal/144987) was already an explicit rollback at filing. The planner requested a separate rollback review and proposed none of the 29 decreases. An intentionally lower percentage can be appropriate. None of these simulations establishes that damage occurred or that the planner prevented it.

For [144001](https://dashboard.internetcomputer.org/proposal/144001) the recorded rollout went from 60% to 80% and reached 100% about 8.8 hours later. If the 80% write were postponed but the later write still ran, applying the request after 24 hours would return progress to 80%. Changing the assumed response can change this result. The simulator uses the local rule from [Phase 80](../paths80/) throughout. No future edits are visible to the planner.

| One-day delay | Primary window | Familiar replay |
|---|---:|---:|
| Complete cases | 487 | 210 |
| Changed field at recheck | 36 | 14 |
| Blind progress decreases | 29 | 12 |
| Already requested at filing | 1 | 0 |
| Progress decreases in planner drafts | 0 | 0 |
| Amended drafts for review | 0 | 2 |

A strict rule withholding every field change would also have avoided newly introduced decreases. The adaptive rule distinguishes redundant changes, different releases, deliberate rollback review and partially completed membership edits. The two amended drafts above were in the previously examined group. The primary comparison supplies no evidence of extra coverage from amendments. [All six delays](report.json) · [Supplemental breakdown](comparison.json).

## What the network actually recorded

The [input archive](../transitions77/requests.json) supplied 490 supported public requests with IDs 144001–145000 and 216 with IDs 145001–145778. Two and five respectively failed local preconditions. A deletion in each group prevented complete follow-up. Of the remaining 487 and 210, direct NNS records confirmed 17 and 100 inputs. The public archive supplied the other 470 and 110. All 29 primary decreases used archive inputs. A [fresh IC read](recheck.json) covered 15,002 consecutive registry versions, checked 4,903 retained writes and reproduced 697 matched histories. A uniquely matched write near execution is evidence of correspondence, not proof of causation.

In the primary group no input field changed from filing to just before the recorded write. The filing projection matched all 487 fields. The planner supplied 486 matching drafts and referred the rollback for review. In the familiar group the original projections matched 208 of 210. Three newer key versions had unchanged fields. The other two changed membership. Before [145274](https://dashboard.internetcomputer.org/proposal/145274) the subnet had grown from 13 to 16 nodes. Adding four to 16 gives 20, where the filing snapshot suggested 17. Before [145275](https://dashboard.internetcomputer.org/proposal/145275) there were 20 and adding six gave 26, compared with 19 at filing. Refreshed drafts matched all 210 complete fields. They used later evidence. The sample also required the recorded operation to explain the write. This check measures consistency, not prediction accuracy.

## Scheduling costs and forecast error

Fit 1,507 earlier cases with full follow-up before the evaluation cutoff. Among 1,622 candidate requests, 66 failed the existing history or eligibility checks and 49 more lacked a full week before the cutoff. The Lab fits counts at installation with the frozen Gen 2 title features. Base language model weights and the original reviewer remain unchanged.

In 43 of the primary cases another field change occurred within 24 hours of the matched write. The mean Brier error per filing was 0.034987 with titles and 0.034906 without them. Equal weighting of the 58 field groups reversed the order, at 0.014618 and 0.014673. **The registered test for title improvement failed.** The action-only forecast scored 0.035418 per filing. It selected exactly the same review schedule in both samples. The historical schedule is not a deployment recommendation.

| Primary schedule | Reads across 487 cases | Mean wait after first change | Within six hours of change |
|---|---:|---:|---:|
| Adaptive | 1,614 | 9.03 h | 190/263 |
| Three fixed checks | 1,461 | 11.00 h | 170/263 |
| Six fixed checks | 2,922 | 7.96 h | 191/263 |

The adaptive schedule cut the mean wait by 1.96 hours for 153 extra reads versus three checks. It took 1.07 hours longer on average than six checks and used 1,308 fewer reads. These waits assume complete history is available at each check. The separate 90-second live poll reads current state and can miss intervening edits.

## Live scope and verification

The [deployed module](Planner.mo) checks up to 40 open public proposals per poll until the existing Phase 79 cutoff. It filters for three supported registry operations and rotates through at most six candidates. Missing or incomplete evidence, a full page, overlapping work, stale reads and unresolved rights require another review. The certified snapshot reports limits, skips, failures and counts of adjacent repeated and revised reviews. It replaces the prior snapshot. It is neither a complete event log nor a record of every possible dependency. The first [verified sample with the reader checks](opening.json) had no open proposals. Three closed public cases exercised the actual NNS and registry readers separately. There is no live accuracy result.

The [deployed comparisons](validation.json) matched the JavaScript implementation on 699 forecasts, 4,879 plans and 11 additional controlled checks. The [controlled tests](../tests/adaptive81.mjs) cover 28,830 small membership combinations and 9,261 progress triples. [Lean](Rules.lean) proves properties of the abstract per-node, staging and guard rules. It does not prove the network, readers or deployed program correct. No live trial, prospective ledger or SSGI production service was replaced.

## Reproduce

Run in the governor directory with the [Phase 77 toolchain](../transitions77/README.md). The first command checks local fixtures, saved evidence, forecasts, the pinned build, WASI and proofs. Cached mode reuses the public input histories and repeats IC and Lab reads. The default also rebuilds the public input caches.

```sh
bash adaptive81/verify.sh --offline
bash adaptive81/verify.sh --cached
bash adaptive81/verify.sh
node tests/adaptive81-ui.mjs
```

[Training rows](training.json) · [Forecasts](predictions.json) · [Matched cases](cases.json) · [Exclusions](events.json) · [Live verifier](api.mjs)
