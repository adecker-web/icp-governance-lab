# Phase 98 · Time to first rollout

[Replay the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?survival98) · [Protocol](PROTOCOL.md) · [Frozen paths](lock.json) · [Results](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Decision — keep Phase 98 advisory.** Accounting for a related version helped predict which release would arrive first. It also gave the lowest overall error for the chance of deployment by the deadline. The model missed the registered comparison with release type in October–December and lost to waiting alone on unfamiliar variants. The simpler clock estimated the arrival hour more closely.

The team had already seen historical outcomes while designing the study. The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/3cb4f42383ea0c73001089973b6df04e541d10dd) preceded fitting and the [conditional predictions](https://github.com/adecker-web/icp-governance-lab/commit/9e0ce81d4597a59862ed25ef3b9a71526f983226) preceded [scoring](https://github.com/adecker-web/icp-governance-lab/commit/4558c6f3d3686aedd4e063d9dadacc9f1aec784d). These results measure historical replay. The prospective comparison is pending.

## What the governor predicts

For a version that has yet to arrive, the governor estimates two probabilities.

* Will a tracked subnet switch to this version before the end of the 21st daily window?
* Will the first such switch happen in the next 24 hours?

A registry change on one of 47 tracked keys establishes arrival. Filing, adoption and a deployment request are distinct from that event. The first check T falls at 05:00 UTC at least 48 hours after filing. The deadline H is noon UTC 21 days after the first scheduled 05:00 origin following filing. Only events strictly before a check are visible. The next-day interval includes its start and excludes its end, except that H is included if reached. A release with no arrival by H may still roll out later.

The [archive reconstruction](data.mjs) uses 52 earlier delayed releases, of which 42 arrived. At T, 20 had an eligible related version. Among those 20, both versions arrived in 12 cases, including six where the related version arrived first. The model therefore tracks the first event separately from whether the subject eventually arrives. It freezes parents, children and siblings with an explicit predecessor from the day before filing up to T and excludes already observed versions. Simultaneous first events count for the subject.

The [model](model.mjs) learns the joint distribution of arrival intervals given rollout by H or no rollout by H. It uses boundaries at 0, 6, 12, 24, 36, 48 and 72 hours and H. Timing is linear within each interval, using the same relative position for the two events on a path. Exact first-event order is retained for the three-way forecast. This approximation can hide short delays between two events in one interval. Each stratum adds a path without a related arrival, placing any subject arrival in the last interval. The linked model adds a second path with the related version arriving in the first interval.

The starting probability is unchanged from Phase 97. At each later check the model keeps the probability mass consistent with the subject still waiting and the observed state of any related version. It divides the mass of future arrivals by the remaining mass. The same denominator gives the next-day estimate. Initial 10th, 50th and 90th percentiles refer to timing conditional on deployment. Removing one training case at a time measures sensitivity with the Phase 97 estimate fixed. Neither range carries a future coverage guarantee.

## Historical findings

Two of 25 versions arrived before T, leaving 23 for first-arrival evaluation. Thirteen deployed and ten stayed inactive through H. All 13 deployments began above 50%. Two inactive releases also began above 50%. There were 94 checks while still waiting at 0, 6, 12, 24, 48 and 72 hours. We averaged squared errors within each release, then across releases. Lower scores are better.

| Model | Deadline Brier | Next 24 h Brier | Arrivals inside 80% window | Mean width | Median absolute error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Waiting alone | 0.170045 | 0.191471 | 12/13 | 28.82 h | 1.95 h |
| Phase 97 + pooled timing | 0.059407 | 0.111693 | 12/13 | 28.82 h | 1.95 h |
| Phase 97 + release type | 0.057748 | **0.106521** | 12/13 | 27.58 h | 2.00 h |
| Phase 98 with related releases | **0.054685** | 0.110264 | 13/13 | 28.48 h | 3.98 h |

Waiting alone starts at the training rollout rate. The pooled clock uses all training times with equal weight. Release type doubles the weight for a matching Phase 96 wording class. Phase 98 uses that same rule on linked histories when a related version is eligible. It follows the release-type estimate otherwise.

| Period | Delayed releases | Checks | Type by H | Phase 98 by H | Type next day | Phase 98 next day |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| September | 6 | 26 | 0.037813 | **0.021465** | 0.104612 | **0.099307** |
| October–December | 17 | 68 | **0.064783** | 0.066410 | **0.107194** | 0.114132 |

The 207 daily checks of remaining first-arrival risk exclude times after rollout. All 525 original daily windows remain separate and unchanged. Those windows count any transition, including later ones. The last scheduled 05:00 forecast precedes H by 31 hours, so the final seven hours contribute to the deadline outcome only.

## What worked and what failed

* **Order of arrival.** Eighteen releases had at least one eligible relative. For subject first, related version first or neither, summed three-class Brier loss fell from 0.861988 to 0.612262 at 24 hours and from 0.975306 to 0.523895 at H. The release-type control assigns no mass to a related version arriving first. This comparison tests the benefit of representing that event.
* **Waiting 48 more hours.** All ten still waiting at this point stayed inactive. Deadline loss was 0.039077 for Phase 97, 0.022462 for Phase 98 and 0.002983 for release type. [#144832](https://dashboard.internetcomputer.org/proposal/144832) fell from 81.39% to 37.78% and [#144946](https://dashboard.internetcomputer.org/proposal/144946) from 73.30% to 27.60%. Both first forecasts stay recorded as errors. With no positive examples remaining, these follow-ups tell us little about late deployments.
* **Sparse evidence.** No linked training release first arrived between 48 and 72 hours. A 0% next-day forecast can reflect that empty interval. On [#144740](https://dashboard.internetcomputer.org/proposal/144740), a related version arrived after 7.26 hours and the subject arrived after 28.08 hours. Competition alone cannot rule out deployment.
* **Earlier releases and unfamiliar variants.** The [chronological replay](diagnose.mjs) admits at least eight previously closed examples per forecast. All arms share a starting probability estimated from those examples. Across 42 earlier releases, next-day loss was 0.193378 versus 0.181751 for waiting alone. With prior examples of the test variant label withheld, Phase 98 scored 0.300686 on 12 releases versus 0.283588 for waiting and 0.275615 for release type. Those six measured arrivals all fell within the projected windows, but mean width increased to 286.58 hours. [Detailed diagnostics](diagnostics.json)
* **Evidence limits.** The same versions can be related to one another. Checks within one release and releases from one family share information. The small replay does not establish a reproducible advantage on new families. A useful next test is to learn how much to borrow from pooled timing when a release type has few examples, using only outcomes closed before each prediction.

## Verification and publication

The isolated [SSGI Training Lab](Lab.mo) at `ubk6s-5qaaa-aaaeo-qabia-cai` fits the [training rows](training.json) at initialization. Its [interface](survival98.did) contains two read-only queries. The [opening certificate](opening.json) binds the [checkpoint and program](manifest.json). The client separately checks the query results against a local implementation. The live Lab matched [281 control inputs](controls.mjs) and [244 historical states](validation.json), including all 94 scored checkpoints. The [tests](../tests/survival98.mjs) include 5,802 boundary states and nanosecond cutoffs. [Lean](Rules.lean) proves arithmetic properties of the probability bounds, conservation, quantile interpolation, omission ranges and starting estimate. These proofs address arithmetic, leaving statistical accuracy to empirical evaluation.

A separate [Python replay](score.py) rebuilt the first filings, timing histories, conditional predictions, single-omission ranges, first-cause scores and [group losses](independent.json) from the same sources. It reuses the Phase 96 text extractor. Independent external replication is still open.

The [publisher](../../.github/workflows/icp-stall89.yml) uses the same first 20 eligible distinct releases starting January 2, 2027 at 05:00 UTC. Before the first origin and first arrival, it [commits](forward.mjs) every distinct starting probability in the Phase 97 routes for both link states, covering future observations of a related rollout. A second [implementation](replicate.py) reconstructs the commitments before publication. Missing or invalid additions leave earlier records intact. The [scorer](settle.mjs) requires on-time records, complete sources and 420 mature daily windows. It never substitutes or backfills a release. The [first workflow run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53188140270) reproduced all 23 historical commitments. No releases were eligible yet.

The [90-day experiment](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial), weekly forecasts, previous releases, frozen decoder, voting and execution permissions remain unchanged. No result grants authority.

## Reproduce

From `governor/`, use the [Phase 88 prerequisites](../select88/), Node 24, Python 3.11 or later and Lean 4.19. Run `bash survival98/verify.sh --offline` with local tools and saved evidence. Omit the flag for live Lab checks. Use `--inputs` to re-extract from restored proposal and registry archives, or `--full` to rebuild prior stages and collect inputs.

To inspect the prospective comparison with those archives, the decoder and GitHub Actions read access, run the following commands.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node survival98/settle.mjs
```
