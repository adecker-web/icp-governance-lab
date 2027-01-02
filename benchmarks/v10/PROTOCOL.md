# Phase 129 · Can a reader match a specific change?

## Decision before training

The previous reader guessed a program from the note and used that guess to prioritize reviews. On Phase 128's same-target test the reader overturned 30 correct word rankings and repaired four errors. These known examples informed the new task. Reuse them as a regression test only. No production training, votes, changes to the ongoing trial, ledger, hourly verifier or existing forecasts.

Train a matching model on pairs of descriptions and evidence. Freeze the generator and training algorithm on GitHub before computing challenge scores. Include every prespecified model even if results worsen. Compare simple word overlap, a trained text matcher and the same matcher with a learned contribution from the frozen Gen 2 language model. The latter uses a representation of each side, independently encoded without IDs, labels or program hints. Train both versions on exactly the same positives and mismatched examples with a joint ranking and classification loss. Test byte-for-byte agreement between native C++, Wasm and JavaScript replay. Never use the test set to select weights, fit vocabularies or choose a winner after inspection.

## Primary external evidence

Use the first 3,600 first-parent commits ending at DFINITY/ic `a6ee4ba03e550b6aed63906ee095395bf2d998fc`. Omit the oldest boundary, whose comparison parent is unavailable. Positions 2,001–3,599 counting the tip as 1 form the earlier training split. Positions 1–2,000 form the later test split. Only path counts by directory and approximate availability were inspected to choose this sample, not performance. Include a change when its Rust paths touch exactly one of nns, sns, nervous_system, registry, node_rewards and ledger_suite. Remove prefix labels, identifiers, outside links and issue numbers from subject excerpts. Compare with words from changed Rust paths inside that area, excluding the area name and generic file words. Reject empty or very short descriptions and empty evidence. Deduplicate normalized descriptions and identical evidence vocabularies, keeping earlier examples. Record every exclusion. Commit subjects and changed files come from upstream. Their pairing is external ground truth. The challenge generator and negatives are ours. No blind third-party review, semantic proof, model-pretraining exclusion or real incident detection is claimed.

For each held-out change, choose the next different description in its own area, wrapping in chronological order. Omit singleton areas and report them. Main metric is swaps recovered when inspecting the highest-scoring quarter of all descriptions, rounded down. Also report paired wins, losses and ties, false alerts, the range under every tie ordering, and retrieval of the true description from the entire same-area pool. A label-free input digest breaks exact ties. Show paired differences and disagreements by area. A demonstrated language contribution requires more swaps than both alternatives on the external test under all tie orders, no loss of paired wins minus losses and no drop in top-one retrieval against either. Even a pass qualifies for further independent testing only.

## NNS regression

Use the same 86 training examples, 92 earlier test filings, donor rules, queue keys, budget and baseline scores from Phases 127–128. Fit separately from Git. Report the previous role-based reader, word overlap and both new methods on both donor sets. A useful change needs to beat the old reader and at least match word overlap on both fixed queues. The activation extractor may be shared. Do not pool regression and external cases or treat the two donor sets as independent.

## Real historical outcome

Use the complete archived NNS interval #134001–145778. For the six Phase 127 programs consider eligible executed upgrades with the standard release-note projection. At filing time estimate, conditional on execution, whether another different program hash will execute on the same target within 14 days after execution. Include all later install actions when determining that outcome, even those lacking usable notes. Drop incomplete windows, including the last 14 days before the archive cut. Only include earlier resolved examples whose full windows closed strictly before the new filing, excluding its revision. Require five prior outcomes on the same target.

Compare Laplace-smoothed frequencies overall, on that target and on that target with the same low or high word coverage (below or at least one quarter). Use mean squared probability error (Brier score), counts and a timing audit. Historical release cadence is not harm or rollback. Keep this exercise isolated from live predictions. The trained matchers cannot be used as historical forecasters here because their training data include later information.

## Release and independent review

Provide a local commitment and reveal test for independently supplied descriptions and hidden answers. Keep synthetic fixtures separate. Publish inputs, controls, limitations and replay instructions, a new read-only SSGI Lab with certified checks, and an interactive page on the existing dashboard. Require agreement across implementations. Explicitly report missing or inconclusive evidence.
