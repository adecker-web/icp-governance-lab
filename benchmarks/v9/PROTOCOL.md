# Phase 128 · Can we verify a behavior change and its consequences?

## Evidence boundaries

This is a retrospective study. The team has read the relevant filings and inspected the upstream code. Phase 116 already studied aggregate payments and Phase 127 compared release interfaces. Do not count these records as new prospective outcomes. Freeze this plan before scoring the new comparisons. Keep source behavior, historical observations and counterfactual estimates separate. Use only public, read-only data. No voting, controller changes, new production model, trial changes or forecast entries.

## Source behavior

Study the five Node Rewards upgrades from #142858 through #144953 in the Phase 127 set and SNS-Wasm rotation in #143578. Pin source paths and revisions, check the proposed programs against release hashes and compare with available NNS records. Measure which changes are visible from service definitions alone. Exercise the original Rust decision functions and existing upstream tests in a small, isolated harness with disclosed type substitutes. Include controls using the earlier behavior. Verify the new arithmetic separately. Distinguish upstream-authored tests from our own generated fixtures and from genuinely blind outside review. Never execute a filing or a proposed Wasm payload.

For rewards, compare the second provider list before and after #143512. Intersect its membership changes with paid provider-days. Apply start-inclusive, end-exclusive dates and the smallest applicable multiplier. Report overlap, gaps, rounding uncertainty and the effect of retaining the earlier second list while keeping other windows and inputs fixed. Use the six settlements from July through December 2026, fresh daily calculations, NNS payee lists and ledger mints. Use integer bounds when pre-reduction values cannot be recovered. An estimate for a different list is not an observed overpayment. Exclude non-payees from payment estimates and count them separately.

For SNS-Wasm, compare first-subnet and round-robin placement using the position in the deployment list and the configured subnet list. Link deployments to proposal IDs and execution timestamps where available. Use the cut at #143578 execution and the public records through #145778. Report every exclusion and whether the order at deployment is independently established. If only today's configuration can be observed, report a conditional replay. Do not call current placement proof of original routing, uptime or even load.

## Frozen reader transfer

Use the same six programs and release-note projection for #134001–139000. Exclude empty notes and all matches to the 120 prior records by normalized note, revision or requested module digest. Do not retrain on this older material. Compare the unchanged Phase 127 four-bit reader without interface features and the word-overlap rule on the Phase 127 main and same-target donor rules. Report paired wins, ties and losses, budgeted swaps, false alerts, all possible tie outcomes and grouped differences by revision. The queue holds the top quarter rounded down. If a split is empty, report that. Historical text is externally written. Substitutions are generated here, not sealed challenges from a third party. No model promotion is possible in this replay.

## Acceptance

Require agreement across the frozen data, local replay, independently computed arithmetic and the read-only Lab certificate. Hold unsupported claims. Preserve negative results, missing data and caveats. Publish deterministic offline checks, provenance, instructions, test logs and a dashboard with review controls. The Lab certifies its fixed calculations, not external truth.
