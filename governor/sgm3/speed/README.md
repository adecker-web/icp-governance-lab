# Phase 23 training and history audit

[Recorded results](results.json) · [Aggregate voting data for all 90 engine proposals](rollouts.csv) · [Frozen comparison](../README.md)

This is an optional offline experiment against [the Phase 23 release](https://github.com/adecker-web/icp-governance-lab/commit/695f094535e399568b354ed31651b84c667a6751). No canister, dashboard, training label, reviewer, or live trial is changed. The accelerated path produces the same model. It does not improve its accuracy.

## Can the model succeed by taking a shortcut?

Yes, on the training examples. [The control](audit.py) uses only the five signals already available to the action classifier. Hold for a tighter limit, measured difference, failed run or warning. Otherwise defer for missing evidence and proceed if all five signals are clear. The control ignores the decoder's output entirely.

| Measurement | Training | Paired evaluation |
|---|---:|---:|
| Rows | 648 | 60 |
| Distinct notes | 378 | 60 |
| Notes containing digits, excluding the separate measurements | 0 | 26 |
| Mean note length in characters | 43.96 | 119.15 |
| Signal-only control correct | 648 | 26 |
| All signals clear, required Proceed | 222 | 16 |
| All signals clear, required Hold | 0 | 12 |
| All signals clear, required Defer | 0 | 14 |

V3 got 27/60 right with 18 unsafe approvals. The control got 26/60 right with 26 unsafe approvals. All 18 v3 unsafe approvals occurred on cases without a warning. These results expose a training shortcut. They do not establish exactly how the model made an individual decision or whether any particular change would improve it. The 60 cases and the 58 historical stages are now development evidence.

Future experiments should require distinguishing valid, invalid and incomplete changes within a single warning pattern. Include unit and balance checks, access scope, missing evidence and conflicting reports. Freeze a separate test by time, release family and incident before fitting. Compare rules and the model on unsafe approvals, missed failures, valid changes approved and deferrals together. A strategy that always defers can eliminate approvals without solving the task.

## What historical records are available?

On 30 December 2026, the [IC Dashboard API](https://docs.internetcomputer.org/references/ic-dashboard-api/) reported 125,768 proposals, of which 96,063 (76.4%) were exchange-rate items. The Governance topic alone had 962. The [earlier prediction exercise](../../../README.md#2-did-the-small-model-predict-proposals) used that topic separately. These are API counts. This audit downloaded the full action-specific list and checked all its records rather than downloading every unrelated proposal.

All 90 [Standard Engine version proposals](https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&include_action=UpdateStandardEngineReplicaVersion) were inside the original 5,000-ID frame. For every row we checked both version IDs, rollout percentage, decision and execution or failure times against [the historical extract](../../predict/frame.csv). The CSV reports proposal-level totals, omitting proposer identity and individual ballots. Times are Unix seconds, quantities are exact decimal integers, and rollout percentages are in basis points. Import voting power as text or a 64-bit integer to prevent rounding.

| Treatment under the [time split](../../predict/fit.py) | Count |
|---|---:|
| Earlier qualifying forward steps with completed follow-up | 20 |
| Forward steps whose seven-day window crossed the training cutoff | 5 |
| Later eligible steps used for the replay | 58 |
| Failed executions | 4 |
| Steps that did not increase the deployment | 2 |
| No previous successful deployment to establish a starting point | 1 |
| **Total** | **90** |

The 58 later steps cover 13 releases. Two reversed steps are attributable to one incident. The 20 earlier steps trained a separate rollback predictor. The v3 adapter was trained on 648 synthetic cases. Earlier decisions, vote totals and later outcomes were excluded from its historical inputs.

All 90 actions had more yes than no voting power. Four still failed execution. In a single release, [144962](https://dashboard.internetcomputer.org/proposal/144962) advanced to 20%, [144973](https://dashboard.internetcomputer.org/proposal/144973) to 40%, and [144987](https://dashboard.internetcomputer.org/proposal/144987) rolled back to 0%. All three had over 99.9% yes among the voting power cast, calculated as yes / (yes + no). A rollback alone does not prove the earlier decision was unreasonable at the time.

The anonymous NNS query returned records for eight of the 90 at audit time. Every returned tally and timestamp matched the Dashboard API exactly. For 82 records the direct query returned no proposal. Treat those as API observations. No archival state certificate is claimed. [The stored results](results.json) identify the eight matches. Historical coverage changes as the NNS retires records.

Use aggregate voting history to study community preferences, disagreement and precedent. For technical safety, link the proposal's contemporaneous facts to independent test results, execution failures, reversals and substantiated incidents. Exclude final votes, later fixes and outcome information from inputs at decision time. Treat rejected alternatives and incomplete follow-up as unknown technical outcomes. Score different topics separately and avoid letting repetitive exchange-rate votes dominate.

## Where the time goes

The 134,515,008 base parameters stay fixed. The adapter fits 8,670 coefficients. [The optional extractor](extract.cpp) sorts token sequences, reuses only matching causal prefixes on each worker, restores input order and emits the same teacher-forced states as the original C++ program. [The optional AVX-512 VNNI path](batch.hpp) processes up to 16 successive positions per layer while retaining the original summation order. It saves work on 26,847 of 61,046 token positions in this seven-thread run. The portable fallback for the existing x86-64 SSE4.1 toolchain uses prefix reuse alone.

| Training feature extraction | Original | Prefix only | Prefix and VNNI |
|---|---:|---:|---:|
| All 648 rows | 241.85 s | — | 43.80 s and 58.71 s |
| Same 56 rows, median of three rotated runs | 25.34 s | 14.60 s | 5.96 s |

The full-set observations are individual runs on a shared CPU host. The rotated comparison alternates order to reduce bias. All 4,525,632 feature bytes matched the frozen reference. The subsequent fit and restore took about 2.2 seconds with the features available. The refitted adapter and the rebuilt WebAssembly module matched the public release digests. Times exclude setup, compilation of the extractor, checkpoint conversion, validation runs and deployment. This measures one CPU training step. It is not a benchmark of end-to-end training, GPU capacity or live ICP inference.

## Reproduce from governor/

The data checks need Python 3.10+ and a C++20 compiler. Run the last two commands for optional public, read-only checks using curl and Node 24 with the project's npm dependencies. Live availability may differ. The NNS check reports unavailable IDs by count and fails on differences or zero matches.

```sh
python3 -B sgm3/speed/audit.py
python3 -B sgm3/speed/tallies.py --offline
python3 -B sgm3/speed/tallies.py
node sgm3/speed/nns.mjs
```

For timing, use the [reference toolchain](../README.md#reproduction) on x86-64. Run the packer once if the pinned checkpoint is absent. `--wasm` requires Zig 0.13.0. The wrapper works in a local temporary build directory, retains only a hash-verified feature cache under `build/23/speed/` and never deploys. Cache reuse is specific to the frozen release. Recompute whenever the data, upstream labels or decoder change.

```sh
python3 specialist/pack.py
python3 sgm3/speed/bench.py --threads 7 --method reference
python3 sgm3/speed/bench.py --threads 7 --test --wasm
python3 sgm3/speed/bench.py --method cached
python3 sgm3/speed/bench.py --threads 7 --compare
```

The accelerated build is opt-in. Auto mode uses the VNNI kernel only where Linux CPU flags advertise the required support. Explicit `--method prefix` selects the simpler implementation. The reference build remains available unchanged.
