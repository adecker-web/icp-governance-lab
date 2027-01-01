# Phase 94 · What changes a delayed rollout forecast?

[Explore the 23 decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?context94) · [Protocol](PROTOCOL.md) · [Locked forecasts](lock.json) · [Full results](report.json) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**The 48-hour probabilities improved in both historical groups. The candidate failed promotion.** Its fallback preserved all ten false starts at the 50% threshold. Error on daily arrivals for active releases rose 1.10% on the larger panel. The new model remains a separate advisory experiment.

## What changed

The [registered test](https://github.com/adecker-web/icp-governance-lab/commit/2876e94246bf702fbdcff5c5100795295e43025a) changes a single decision. At the first 05:00 UTC forecast at least 48 hours after filing, is an unseen release likely to reach a tracked subnet by the end of day 21? We multiply the resulting probability by Phase 93's conditional timing estimate for that day's noon-to-noon window. We keep all 25 filing forecasts, all 502 other daily windows and both original probabilities on every deferral.

The [predictions were locked](https://github.com/adecker-web/icp-governance-lab/commit/4191839503d5436ad7390c4ed3c5915c1faf5474) before scoring. The two historical panels were studied previously. Their outcomes were known. Prospective validation and independent replication remain open.

| Measure | September | October–December |
| --- | ---: | ---: |
| Releases / daily windows | 6 / 126 | 19 / 399 |
| Delayed releases / later deployments | 6 / 3 | 17 / 10 |
| New estimates used / deferred | 4 / 2 | 11 / 6 |
| Phase 89 restart loss | 0.281914 | 0.253010 |
| Phase 92 delay loss | 0.291990 | 0.259036 |
| Phase 93 delay loss | 0.301527 | 0.246900 |
| Phase 94 without deferral | 0.145472 | 0.214563 |
| **Phase 94 with deferral** | **0.258233** | **0.235739** |
| 48-hour error vs. Phase 93 | −14.36% | −4.52% |
| All daily error vs. Phase 93 | −2.54% | +0.01% |
| Active daily error vs. Phase 93 | −0.19% | +1.10% |
| Inactive daily error vs. Phase 93 | −12.34% | −5.74% |
| Inactive at or above 50%, Phase 93 → raw → final | 3 → 1 → 3 | 7 → 4 → 7 |
| Active below 50%, Phase 93 → raw → final | 0 → 0 → 0 | 0 → 1 → 0 |

Brier loss is mean squared probability error. Lower is better. Changes use unrounded losses. An inactive version has no arrival among the 47 tracked registry keys during the observation period. Other subnets and later activity are outside the test. Related daily windows are not independent observations.

## Why the fallback matters

[Proposal 144740](https://dashboard.internetcomputer.org/proposal/144740) ultimately deployed. Context lowered its probability from 74.78% to 49.54%. The sensitivity range crossed 50%, so the governor retained the earlier forecast. The same rule restored five false starts on proposals 143907, 144028, 144741, 144831 and 144949. The eighth deferral, proposal 144318, had only one example within distance four.

The [post-scoring breakdown](diagnostics.json) shows that removing proposal 144198 alone reverses the larger group's 48-hour improvement. The gain survives every single omission in September. The raw result is a diagnostic. Replacing the registered decision rule based on this replay would require a new test.

In the larger group the number of delayed releases sharing inputs with a release that had the opposite outcome fell from 12 to zero. The richer inputs formed 13 distinct groups among 17 releases. Separating historical cases does not establish reliable prediction on unseen cases.

## Evidence available at the decision

* **Code and dependencies.** The [collector](source.py) uses immutable DFINITY IC revision IDs in the original filings. It resolves the replica entry point from its Cargo manifest and samples that file, message routing, the execution environment and the replicated state library. It compares Cargo.lock package names, versions and sources separately from other lockfile changes. [Fingerprints](source.json) cover 90 distinct revisions, with complete comparisons for 86 of 87 releases. Proposal 143078 lacked a stated base and was outside the delay task. The four files are a sample. They cannot demonstrate a full code review, build correctness or historical download availability.
* **Priorities and history.** The [evidence builder](evidence.mjs) distinguishes related filings by shared bases, parent and successor relationships, recorded arrivals and requests on the tracked panel. It checks prior outcomes for matching normalized release labels over 56 days. These observable indicators cannot establish operator intent. A matching label does not establish that two programs are identical.
* **Subnet evidence.** We reconstruct the predecessor's footprint and check explicit target requests against tracked subnet membership and revision. No historical evaluation release had a target request at this checkpoint. These data cannot establish mandatory subnet requirements or validate predictive gains from that signal. Tests cover tracked, out-of-panel and mismatched targets. The dashboard reports this gap. Filing times and registry transitions at or after the cutoff are excluded.

## Training, verification and publication

The isolated [SSGI Training Lab](Lab.mo) at `wvu3g-yqaaa-aaaeo-qabga-cai` fits a weighted nearest-neighbor model from 52 earlier delayed releases. It exposes queries only. The [model](Learn.mo) gives later training examples threefold weight, uses a Phase 93 prior, and measures sensitivity by removing one training release at a time. This range is not a statistical confidence interval. The [protocol](PROTOCOL.md) defines the distance, abstention rules and promotion criteria. No earlier weights, observer logic or voting permissions changed.

The [certified checkpoint](opening.json) matched the [rebuilt program](manifest.json). The live Lab verified all 23 decisions and 204 control queries. [Python](score.py) separately reconstructed the context and outcomes from the same archived data and file fingerprints. [Lean](Rules.lean) checks probability bounds, fallback behavior, arithmetic with one example removed and the range of the path index. The tests enumerate all 432 possible paths and verify the timestamp boundary. These checks make no guarantee about future performance.

The [publisher](../../.github/workflows/icp-stall89.yml) retains the same first 20 eligible distinct releases beginning January 2, 2027 at 05:00 UTC. [Phase 94](forward.mjs) binds the file comparisons and conditional forecasts to Phase 93 before first origin and first arrival. If four minutes or less remain before an origin, the optional preparation is skipped to protect earlier forecasts. A missing record cannot be substituted or backfilled. The [separate scorer](settle.mjs) verifies the public timestamp, all earlier forecasts, source fingerprints, registry changes, filings and complete 420-day coverage. Later downloads cannot fill in missing issue-time evidence. No score grants promotion or voting authority.

From `governor/` with the [Phase 88 toolchain](../select88/) and Python 3.11 or newer, run `bash context94/verify.sh --offline` for the saved evidence, model build, proofs, simulated publication and dashboard tests. Omit the flag for live Lab verification. Use `--inputs` with restored archives for the independent replay, or `--full` for earlier restoration and source collection. The collector caches immutable files in `build/94/source/`. Use an empty cache for a fresh comparison.

After restoring the archives and native decoder inputs, inspect the ongoing record while the original GitHub Actions logs are available using a GitHub CLI session with read access.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node adoption93/settle.mjs
node context94/settle.mjs
```

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) and January 1–8 weekly forecasts remain separate. Five of eight development milestones are complete. Prospective validation, independent replication and a supervised pilot remain open.
