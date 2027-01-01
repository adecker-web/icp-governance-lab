# Phase 84 · How long does a change matter?

[Explore proposals](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?causal84) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/x73z4-2aaaa-aaaeo-qabba-cai) · [Protocol](https://github.com/adecker-web/icp-governance-lab/commit/0521522c97e5a0f2d24660318fe57178b918b0c1) · [Locked forecasts](https://github.com/adecker-web/icp-governance-lab/commit/5ebe94dbec7c7e84298007ea678d5c83eec0ec9d) · [Scores](report.json) · [Verification](validation.json)

The SSGI advisory governor now asks two questions about a proposed registry change. Will the exact value last? If the write were omitted, could later edits have produced the same field? These questions have different answers. For [proposal 142570](https://dashboard.internetcomputer.org/proposal/142570), one replacement was followed by another. The first target was gone at day 90. Omitting that first replacement would still have left a different membership under every modeled response.

**The simpler action-frequency forecast beat the Gen 2 forecast on the primary endpoint.** Forecasts have no authority over plans, votes or execution. The original reviewer, the 90-day trial and the earlier forecast ledger continue separately.

## What lasted

The unit is one public request with a unique matched write. An ordinary upgrade can replace a working revision. The loss of an exact value says nothing by itself about whether a proposal was good or bad.

| Days after write | Training examples | Scored | Exact value | Never changed | Too recent | Deleted key | Missing value |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 7 | 1,338 | 1,966 | 925 | 918 | 0 | 56 | 0 |
| 30 | 1,167 | 1,642 | 45 | 43 | 134 | 191 | 55 |
| 90 | 664 | 1,007 | 8 | 8 | 588 | 287 | 140 |
| 180 | 242 | 367 | 1 | 1 | 1,487 | 133 | 35 |

Each row starts with the same 2,022 locked requests. Require a full observation window, then exclude a deleted key or an empty field at any point in that window. Gaps before a restoration still count as missing evidence. These changing samples cannot be read as a survival curve. [Independent field checks](followup.mjs) count the exclusions [by deadline](followup.json). After locking, we separated empty GuestOS revisions from deleted keys in the reason labels. This changed no training row, forecast, scored packet or metric.

Brier error is the average squared distance from the observed indicator. Lower is better. The last two columns give equal weight to each affected field, including fields with few requests.

| Days | Gen 2 | Without language | Action | Pooled | Always present | Always absent | Gen 2 by field | Action by field |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 7 | .248207 | .248220 | .248167 | .251031 | .529502 | .470498 | .209029 | .208952 |
| 30 | .012192 | .012185 | .012226 | .028779 | .972594 | .027406 | .076940 | .077363 |
| 90 | .005636 | .005602 | .005426 | .008189 | .992056 | .007944 | .064578 | .062203 |
| 180 | .004021 | .004021 | .004254 | .002746 | .997275 | .002725 | .028379 | .029924 |

At 90 days, 956 GuestOS requests, 19 partial rollouts and seven rollout endpoints had no exact values left. Eight of 25 membership requests retained their exact value. The 982 low forecasts averaged 0.068% and had zero hits. The other 25 averaged 33.77% and had 32% observed. Language features changed only one of the 1,007 estimates compared with using the family and size alone. There is little variation in the ten canonical descriptions. At 180 days only one event was positive, and always predicting absence won. Repeated fields, correlated rollouts, few positive examples and selective follow-up limit generalization. The [full report](report.json) includes all four targets, calibration in 20-point bins, action families, source coverage and both weighting methods.

## What depended on the decision

Start both worlds at the observed predecessor. Apply the focal write only in the factual world. Replay later changes to that same field in order. A response must apply the recorded edit when the hypothetical state matches its recorded predecessor. Otherwise it can withhold the edit or apply it if locally feasible. A local rule checks revisions, rollout pairs and membership differences. The simulation models the recorded edits, including membership set differences, without inferring the intent behind them.

| Days | Different in every path | Depends on response | Same in every path | Unknown | Require original state, different | Attempt if feasible, different |
|---:|---:|---:|---:|---:|---:|---:|
| 7 | 952 | 994 | 20 | 0 | 1,945 | 953 |
| 30 | 87 | 1,536 | 19 | 0 | 1,623 | 87 |
| 90 | 31 | 966 | 9 | 1 | 998 | 32 |
| 180 | 11 | 348 | 8 | 0 | 359 | 11 |

The two specific policies disagree in 966 cases at 90 days. The set calculation considers mixtures as well. It merges equal states and widens to unknown above 48 states. This occurred once at 90 days. The effect on *having the exact target* is a different quantity from whether the final fields differ. Subtract the largest and smallest possible omitted-world target indicators from the observed indicator to form lower and upper bounds. Across the 1,007 cases the average difference is bounded between 0.70 and 0.79 percentage points under this model. This interval describes assumptions about responses, without statistical confidence guarantees.

Unrecorded actions, new proposals, changes to other fields and economic or reliability effects are outside the model. Omitting a write is a hypothetical intervention. The historical sample cannot establish how operators would actually respond. No estimate here measures the value of ending staking.

## Data and training

[Phase 78](../interactions78/) and [Phase 77](../transitions77/) supply public requests and source comparisons. The [status archive](status.json) records proposal ID, execution second and failure second. Of 3,451 candidate public requests, 16 lacked a valid execution, eight had no nearby change and one lacked a confirmed transition. Match a single field change within ten seconds either side of the recorded execution second, using the predecessor, payload and resulting value. The [registry replay](refetch.mjs) rechecked 15,002 consecutive versions through 68,002, with 4,903 retained writes and 47 starting keys. Archives provide most older requests. Of 2,022 later inputs, 127 matched a separate direct source. Direct counts for the four scoring windows are 127, 50, seven and zero. Matching is observational and time-based.

The cutoff is May 1, 2026 at 00:00 UTC. Train only on earlier filings with a closed outcome at each horizon. Score later filings conditional on execution. The replay used previously studied public sources, and the Gen 2 representations were made after the historical period. It is a retrospective test. The [lock](lock.json) stores the field list and one row per filing with ID, field index, registry version, timestamp in nanoseconds, feature index and direct-source flag. The feature index selects the entire prediction table for that request. We committed the table and the digest of all expanded predictions before grading.

The [Lab](Forecast.mo) fits both the locked and [updated](mature.json) models on installation. The latter uses 3,369, 3,044, 2,409 and 1,663 completed examples respectively. It serves new requests only. The [frozen decoder](../replan83/encode.mjs) supplies ten 128-bit representations. The change size is one revision, a count of nodes added or removed, or the change in rollout basis points. Group within three size bands and four action families. Give an example weight equal to the number of matching feature bits above 96, floored at zero. Shrink toward the family rate with weight 384, equivalent to 12 identical examples. Use a smoothed pooled rate if the family is absent. Constrain uninterrupted retention to the current exact-value estimate and prior uninterrupted probability.

[Checkpoint](opening.json) verification covers the compiled [module](manifest.json) and both fitted tables. The separate canister polls the Phase 81 reader every 90 seconds, checks eligible open proposals with the NNS and can record 256 forecasts before March 30, 2027 at 06:40 UTC. Forecasts are conditional on the reviewed change being written. A future observer must match the execution and complete the follow-up, which may extend beyond the logging window. The first verified snapshot held zero eligible forecasts. There is no live accuracy estimate.

## Reproduction

Use the [governor toolchain](../) from the governor directory. Run `bash causal84/verify.sh --offline` for the deterministic replay, Lean proofs, WASI comparison and saved certificate. Run `bash causal84/verify.sh --inputs` to also check the frozen representations, registry, packet reconstruction and deployed Lab. Run `node tests/causal84-ui.mjs` for the dashboard controls. No deployment is required to reproduce the historical scores.

[History](history.json) uses packet rows for horizon count, initial field, focal operation and later operations prefixed with the zero-based deadline bucket. IDs are local to each case. The [effect outputs](effect.mjs) contain presence, uninterrupted retention, forced and possible difference, the two fixed responses, reachable count, overflow, edit count, two bounds offset by one and the factual field. Overflow sets the conservative lower and upper difference flags to zero and one. The [forecast outputs](head.mjs) begin with four support counts, then four groups of probabilities in basis points in the first four method columns of the score table. A guard is always a hold or a deferral.

The [Lean proofs](Rules.lean) cover abstract response containment, reunion, bounds, forecast constraints and guard preservation. They do not prove the deployed code end to end. A separate enumeration checked 11,358 small response trees. The [live comparison](validation.json) matched all 2,022 prediction and replay inputs, including 1,966 usable histories, 56 empty packets and 82 controls.
