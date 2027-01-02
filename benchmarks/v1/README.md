# Governance benchmarks · v1

Run `make bench` from the project root with Python 3.12 and Node 24. The fast suite uses only their standard libraries. No account, canister, package install or network is required. [Input hashes](manifest.json) pin 46 data, score and code files. The release commit identifies this edition. Keep its files fixed and put revised inputs, scoring or tasks in a new version. A maintainer can still change a branch, so use a specific commit when comparing results.

| Task | Source | What the runner checks |
| --- | --- | --- |
| 108 earlier decisions | [Phase 1](../../reports/holdout.csv) | Recount adoption and rejection matches |
| 62 Standard Engine actions | [Phase 8](../../governor/hybrid/replay.csv) | Check distinct IDs and rejection count |
| 58 rollout stages and 60 paired cases | [Phase 23](../../governor/sgm3/) | Recompute the safeguard on recorded decoder results and check 60 answers against the key |
| 4,352 settings across 1,088 synthetic drafts | [Phase 59](../../governor/critic59/) | Recreate the texts and compare the fixed reader with the reference interpreter |
| 124 simulated requests | [Phase 68](../../governor/integrated68/) | Reapply checks to the saved inputs and count unsafe approvals separately |
| 46 forecasts for 23 delayed releases | [Phase 112](../../governor/proof112/report.json) | Recalculate Brier loss on common outcomes |
| 216 registry changes | [Extraction test](../../governor/ensemble120/extraction.mjs) | Reproduce family selection on original and reworded titles, compare field effects and challenge the input boundary |
| 252 historical forecasts and 18 January predictions | [Phase 120](../../governor/ensemble120/) | Refit five weights at each origin and verify all published weights, comparisons and ranges |

A later candidate should use only the rows matching its task. Compare every candidate with the same archived inputs and report omitted cases. These populations overlap and their metrics differ. A pooled accuracy percentage would be misleading. The suite checks for regressions against public examples. It cannot establish performance on unseen proposals.

## Native and Wasm checks

Run `make bench-native` to add C++20, Zig and V8 execution in a disposable copy. The reference environment uses Python 3.12, Node 24, GCC 14, GNU Make and Zig 0.14.1. This reproduces the small C++ model and the demo canister. The [original build](../../docs/methods.md) used a different Zig version. The [read-only workflow](../../.github/workflows/icp-bench.yml) reports the newly compiled binary size and the historical IC instruction count separately. It publishes no artifacts or votes and changes no credentials or repository contents. The full Motoko and Lean verification has its [own instructions](../../governor/ensemble120/README.md#reproduce-the-results).

## Failures and limitations

The runner rejects changes to pinned content before loading the replay code. Hashes detect drift when compared with an independently retained manifest. They do not defend against changing the manifest and the inputs together. A pass means an expected result was reproduced, including known model mistakes. Several tasks replay stored features or predictions. Only the native target reruns the original small training schedule. Neither command trains the large decoder or replaces the live reviewer.
