# Phase 16 study protocol

[Ten-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?council) · [Design recorded before measurement](https://github.com/adecker-web/icp-governance-lab/blob/f1c19775300f39305dd52a91e872bc0d30336bf4/governor/council/DESIGN.md) · [Frozen classifiers and challenge](https://github.com/adecker-web/icp-governance-lab/tree/ed6a47bf95d0ff6eff8bfbda487532708cccaf95/governor/council) · [Reproduction](README.md) · [Opening report](reports/opening.md)

## Questions and scope

Can reciprocal review detect a loss that two independently proposed tests miss at the same cost in test runs? Does the resulting evidence improve the seven-day rollback forecast over Phase 15 on the same rollout stages?

The Phase 16 observer opened December 30, 2026 at 17:55:54 UTC. Enrollment closes March 30, 2027 at 06:40 UTC. Seven-day follow-up ends April 6 at 06:40 UTC. The [original 90-day trial](../trial/PROTOCOL.md) retains its own observer, records and scoring. The new services publish observations only. They have no voting or production upgrade authority.

## Two independent proposals

The [observer](Council.mo) checks the Phase 13 election feed every 21 seconds during enrollment. It verifies each new executed election against the NNS proposal, including the execution time and elected runtime. An election up to seven days before opening can supply the runtime pair for a later rollout. The observer uses the same release descriptions and workload context as Phase 15 and records when the second description relies on a fallback.

The [training set](lessons.json) contains 36 phrases per model across six operation classes. The two models use different examples. A [build step](fit.mjs) produces a separate model for each read-only canister. Neither receives voting information, results or the other proposal when it predicts.

- **Lexical** counts the labeled phrases in each class that contain each matching word. The score adds those counts over the input words, excluding three common words.
- **Trigram** represents words by sets of three-character fragments. Each class takes its best Sørensen–Dice similarity to a labeled phrase, multiplied by 100 and rounded down.

Both use the same [parser](Classifier.mo). A sequencing word splits a description into earlier and later spans. With no sequencing word, the full input supplies the later span. A match in the intended position gets four times the weight of a match in the opposite position. The governors break ties in opposite directions. Rankings are ordinal and have no probability interpretation.

Each model ranks six possible ordered pairs of distinct writes (Store, Timer, Record) and six pairs of stress operations (Compute, Call, Touch). The first description determines the write ranking and the second determines the stress ranking. Both models share the same workload size. Their algorithms, examples, deployments and initial predictions are separate. They share an SSGI controller, grammar, test vocabulary, audit logic and execution environment. Common errors remain possible.

## Reciprocal review

1. The observer starts both calls and saves both complete rankings before requesting either review. Retries use the recorded drafts.
2. Each [governor](Governor.mo) independently ranks the other governor's selected write pair and stress pair from 1 to 6. It suggests its highest-ranked write pair outside both drafts.
3. Different write pairs keep both tests. For identical write pairs, the draft with the better peer ranking for stress order keeps its write pair. Lexical keeps its choice on a tie.
4. The [selection rule](Pact.mo) picks the alternative with the lower sum of both governors' ranks. Lexical's suggestion wins a tie. Only the duplicate write order changes. Both stress orders stay fixed.
5. Each test starts with the remaining write followed by its chosen pair, performs one stress operation and upgrades at step five. The remaining two stress operations, another record update and another timer complete the nine steps. Release text cannot supply code to execute.

## Measurement and verification

The [scheduled runner](../../.github/workflows/icp-council-pairs.yml) checks the queue every 20 minutes during enrollment. GitHub scheduling delays can reduce coverage. A run attempts at most four pending elections and skips requests more than 14 days old. Each [measurement](run.mjs) executes a local [test app](../adaptive/workloads.cpp) on isolated PocketIC instances. Two orders, two pinned runtime versions and three repetitions produce 12 traces per election. Any change requires a second complete, identical measurement before publication.

After each step the trace records the result, stored value, record and timer count. All three baseline runs must match the reference state at every step. All three candidate runs must agree. The [observer](Runtime.mo) validates both orders. Each governor receives the other test's trace without the verdict and independently recomputes the first difference using the shared invariant checks. A mismatch stops certification. Neither reviewer can dismiss a reproducible change.

The [certificate verifier](api.mjs) checks the installed modules and the IC receipt over the election, version pair, model binding, inputs, original rankings, reviews, measurement packet, verdicts and timestamps. A receipt establishes what SSGI recorded and when. The GitHub runner executes outside the canisters. Readers can reproduce those external measurements from the published code and runtime digests.

## Ten-way comparison

[Forecasts A through I](../stateful/PROTOCOL.md) are unchanged. [Forecast J](history.mjs) starts from F, the Phase 12 risk. If any of the six Phase 13 checks at either size or either reviewed sequence changes reproducibly, add four percentage points once. Cap risk at 99.99%. An alert starts at 4%. The dashboard shows separate controls for each final test to help attribute any new warning.

The [scorer](score.mjs) requires a stage filed after opening, an earlier election, matched versions, matching runtime digests, consistent inputs and all ten forecasts. The latest required certificate must precede enrollment close, the stage deadline, the decision and the first relevant incident signal. Missing or late records receive no credit. The seven-day outcome must be eligible under the earlier protocol. Every method uses the same scored stages.

The [reports](reports/) track Brier loss, alerts, misses, false alarms, distinct incidents, lead time and coverage at the 13 original cumulative cutoffs and final follow-up. The [exploratory calibration](learning.mjs) counts at most one mature outcome per release and never changes the trial's models or forecasts.

## Separate benchmarks

- The [historical replay](historical.mjs) runs both reviewed tests across 13 known version pairs. Its 156 traces support reconstruction and timing checks. The outcomes were already known, so the replay earns no live credit.
- The [synthetic challenge](challenge.mjs) uses 24 new briefs across six ordered pairs. In six briefs only the final write is disclosed. A local variant loses a field when its final two writes match the target. All three methods run two orders per brief on an unchanged app and its changed counterpart, three times each on one pinned runtime. This gives 864 traces. The fixed orders end in Timer → Record and Store → Timer. The other methods use the original drafts and reviewed plans respectively.
- The [control checks](controls.mjs) count a case once if either test detects the loss. They also check the unchanged traces and report gains and losses from review. Repeated variants of the same fault are related. With only three writes, the two tests can cover both possible predecessors of a known final write. These benchmarks test coverage under controlled conditions and do not measure live forecasting performance.
