# Implementation audit · January 2, 2027

[Phase 127 results](README.md) · [Protocol](../../benchmarks/v8/PROTOCOL.md) · [Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127) · [Independent reproduction](../../CONTRIBUTING.md)

The deployed [Lab](https://dashboard.internetcomputer.org/canister/rttj7-niaaa-aaaeo-qabwq-cai) exposes five read-only application queries. The research trainers, counterfactual tests and signature experiment run separately. Nothing here authorizes voting, transfers, changes to the trial, or a change of controller.

## Training

| Recommendation | Verified implementation | Remaining limit |
| --- | --- | --- |
| Work across messages | [Phase 126](../scale126/) completed two updates with 1,026,480,000 parameters over 79 simulator calls. [Phase 127](timer.cpp) uses the global timer for 32 epochs of actual adapter training. | The larger capacity test still has a host driver and a 4 GiB heap setting. The prior 555,263,128 count was for one particular single-call test. |
| Save activations and gradients | [Split training](partial.hpp) stores features, partly updated weights, progress and the pending gradient in stable memory. [PocketIC](https://github.com/adecker-web/icp-governance-lab/actions/runs/53334149328) restored after five upgrades per precision. | Simulator only. Peak measured instructions fell 46.7–47.3%. Total measured work rose 4.3–5.4% before checkpoint writes. |
| Four and eight bits with LoRA | [Encoder](encode.py), [optimizer](../scale126/fit.cpp) and [native versus Wasm checks](train.mjs) cover two rank-four output adapters. | Only six token rows change precision. The 30-layer base is frozen and its activations are computed separately. Full-model on-chain training remains open. |
| SIMD | [C++ build](fit.sh) uses `-msimd128`. [Earlier scalar comparisons](../watch125/TRAINING.md) measured a 43.7% instruction reduction for an int8 SIMD fixture against scalar float. | That fixture changed precision too. A general two- to fourfold speedup has not been demonstrated. |

## Proposal review and safety

| Recommendation | Verified implementation | Remaining limit |
| --- | --- | --- |
| Separate language from decisions | The [reader](rank.mjs) prioritizes notes to inspect. An [offline JSON check](claims.mjs) accepts only a source digest and canister name. [Rules](gate.mjs) handle exact comparisons. [Lean](Rules.lean) checks the pass and reserve conditions. | Nine of 33 suggestions matched with complete evidence. The other 24 were held. The motion checks use [five hand-coded rubrics](context.py). There is no general verified parser or proof of all policy logic. |
| Close the eight unsafe approvals | [Phase 69](../challenge69/) and the [Phase 125 veto](../watch125/caution.mjs) stopped all eight on the original 124 cases. [v8](../../benchmarks/v8/replay.mjs) asserts each previous error stays deferred by the veto. | Four valid ownership counterparts were also held. The historical fix learned from known errors. It cannot establish safety on new filings. |
| Defer on low confidence or missing evidence | [v8](../../benchmarks/v8/replay.mjs) checks all 111 missing-evidence predictions separately and tests both reader states. The [new stress cases](gate.mjs) cover missing files, unsupported terms and ambiguous ownership. | The 111 remain unresolved. A forced uncertainty flag held 31 more valid cases in simulation. No calibrated production threshold was established. |
| Compare text with code changes | [Interface parser](interfaces.py) checks 118 declaration sets and referenced types. [Training](rank.mjs) uses change features with text. [Wasm checks](exports.mjs) confirmed both removals. [Earlier source builds](../rebuild124/) check reproducibility separately. | No main-test gain from the interface features. A release manifest and service declarations cannot prove full program behavior. Source-level AST comparisons and independent rebuilds for the entire cohort remain open. |
| Look for impact beyond votes | [Historical replay](impact.mjs) scored 31 interface changes or nonchanges. The simulator checks reserve shortfall and cycle-rate excess at exact integer boundaries. | Two predecessor revisions were missing. The cost scenarios use invented limits. No validated predictor of harm, treasury loss or anomalous cycle use is available. |
| Expand the evaluation | [v8](../../benchmarks/v8/) adds 120 upgrade records, 33 main note pairs, 32 same-canister pairs, five motions and 548 simulated checks. The earlier [v7](../../benchmarks/v7/) preserves 384 cases. | The subsets overlap. Repeated synthetic templates and correlated source revisions do not constitute independent releases. Outside challenges and prospective evidence are missing. |

## Independence and reproducibility

| Recommendation | Verified implementation | Remaining limit |
| --- | --- | --- |
| Identify common control | [Live controller check](peer.mjs) found one group across all seven departments and the new Lab. The [graph test](gate.mjs) follows multiple upstream paths and defers on missing or circular ownership. | Different keys alone cannot establish independent beneficial owners. |
| Require multiple reviewers | [Offline prototype](attest.mjs) verifies two distinct Ed25519 attestations from three listed keys over the same release and round. [Tests](../tests/risk127-attest.mjs) reject duplicated keys, changed releases, wrong rounds and shared roots. | Three temporary test keys in one process simulate this. No threshold key, multi-party on-chain controller or independent custody was established. Live custody stays unchanged. |
| Short introduction, findings and history | [README](../../README.md) has the current result, review diagram, findings table, chart, build example and quickstart. [History](../../CHANGELOG.md) and the dashboard link all 127 phases. [Continuity check](../../tools/history.py) verifies navigation. | The original reviewer, rules, Gen 2 and combined reviewer use the same 124 examples in the [chart](../watch125/benchmark.svg). The old vote prediction task is separate. |
| Reproduce with one command | [Make](../../Makefile) runs v1–v8. [Docker](../../Dockerfile) pins base image digests and Zig. [CI](../../.github/workflows/icp-container121.yml) reruns the container offline. | Historical tasks retain different targets. No single score combines them. Package patches can change. CI tests Linux x86-64. |
| Expose results and invite review | The [front page](../../README.md) links test badges and measured Wasm results. [Training CI](../../.github/workflows/icp-timer127.yml) reports native and Wasm sizes and instruction counts. [Contributor guide](../../CONTRIBUTING.md) covers independent runs and counterexamples. | Badges refer to their workflows. No independent operator signed this release. |

## What would change the decision?

Test on independently authored notes with a new set of source revisions. Require better paired ranking and more real discrepancies at the same review budget than word overlap. Collect direct, dated evidence of downstream effects. Keep the live reviewer fixed until those checks and a separate prospective evaluation support a change.
