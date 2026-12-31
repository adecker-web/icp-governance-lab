# Phase 67 · Upgrade rehearsals

## Question

Can the Lab reproduce a source warning on the exact candidate runtime and recover the right application state if it rolls back? The Gen 2 reference profile, previously studied November incident and 14 historical PocketIC revisions are known at design time. The [three opening Phase 66 revisions](../preflight66/reports/records.csv) are an engineering exercise. Freeze this plan before executing the new workload.

## Paired test

Use the DFINITY Linux PocketIC build for the complete commit ID and check the compressed digest. Use an isolated runner, local sockets and disposable instances. No live application, production state, user identity or voting key enters the simulation. Keep the original trial and the earlier observers untouched. Run the same workload twice in fresh instances. Show missing builds, incomplete experiments and disagreement as unverified. Never substitute a nearby release.

1. Use the 190 fixed [Gen 2 outputs](../gen51/outputs.json) in file order as journal data. Submit the first 128 records to version 1. Save an application checkpoint before migration. Compare all bytes to an independent local oracle.
2. Compare the unchanged runtime with a candidate runtime starting from the same portable stable memory. Upgrade to version 2 in a small control and a separate 2,048-export library build, the existing Phase 66 workload. Measure installation, the retained prefix, and the last 62 writes. Confirm the prior application still works after an explicit rejection. Also execute the production Phase 65 calculation module on the public rollout, staking-exit and source-check examples.
3. Return the latest stable memory to version 1 on the original runtime. Compare this with restoring only the pre-upgrade checkpoint and with restoring then replaying all acknowledged writes after the checkpoint. Require ordered byte equality for success. Include a negative control with a missing write and one with altered content. These are planned application examples. They never count as observed release failures.

A compatibility warning needs a reproducible new rejection or behavior mismatch after the same workload succeeds on the reference. Distinguish an old limitation, a recovered workload and an unchanged result. The stale checkpoint is an intentional comparison. Losing later writes through restore alone is not a regression. Portable application state does not represent a full subnet migration.

## Reporting

Replay the known rollout pairs separately from new source revisions. Count a release pair once even when multiple stages use it. Freeze the current reference at the same revision as Phase 66. Link new runs to the exact certified source observation. A source timestamp alone cannot establish that a runtime test finished before filing. To earn advance credit require the test record itself to have an IC time certificate strictly before filing, a matching target revision and a matching base for rollout comparisons. Follow the Phase 65 enrollment and reversal criteria. Keep untested candidates in coverage totals. Distinguish an execution warning from an observed reversal or a proven cause. No automatic execution, promotion, vote or change to a review decision.

## Engineering amendment before enrollment

The [first runner](https://github.com/adecker-web/icp-governance-lab/actions/runs/53043658368) reused the old application across branches. The first return on the unchanged runtime read 128 records in 32 of 32 runs. Every subsequent branch read 190. A later branch could therefore inherit a previous result. All 16 initial pairs are unverified. The [original traces](initial.json) and original code at commit f151078a8cf3d156d12cf8497a3a4dc4e5975c0e remain available.

For each branch use a new, empty version 1 destination on the old runtime, allow two ticks, compare every exported stable byte and query the returned journal. Use a separate fresh application for snapshot restoration and verify its complete journal before restoring. Record an additional independent in-place overwrite on an already populated instance, both immediately and after two ticks, with an image comparison. Treat the overwrite as a harness diagnostic. Retain the original workloads, references, repeated trials and controls. No failed initial trial earns forecast credit.
