# Phase 130 · Can disagreements improve a fixed review queue?

## Why run this test?

In the familiar harder NNS comparison, word matching and the language reader each found 40 of the simulated swaps. They shared 27 successes and each found 13 the other missed. Their union exceeds the allowed 46 reviews. Choosing the right records from that union requires evidence available before seeing the labels.

Keep the Phase 129 word rule, trained text matcher and text plus frozen-language-model reader. Give each the same review limit. Keep every record all three flag, pass over records none flag and let a trained resolver order the remaining disagreements. Also compare a transparent vote-count rule with mean percentile rank as a secondary key. No label, source identity, queue neighbor, donor mapping, paired alternative, or outcome is a model input. The resolver only sees one presented note and one change at a time, the three scores and comparisons against training examples. The queue uses rankings and a fixed, input-derived tie key.

## Earlier training and later test

Use first-parent positions 12,600 through 3,600 of upstream DFINITY/ic at a6ee4ba03e550b6aed63906ee095395bf2d998fc. Use the six areas and Rust path and subject projection in Phase 129. Drop all matches to the 217 Phase 129 Git examples by normalized subject or exact path vocabulary, then keep the earliest occurrence of each within the new sample. The upstream positions precede Phase 129’s Git sample. The split within this study goes forward. We inspected counts before registration. No claim of exclusion from language-model pretraining or independent blind review.

Train on positions 12,600 through 8,101 (205 retained). Test once on positions 8,100 through 3,600 (362 retained). The 28 node-rewards changes have no training examples from their area. Report them separately, using global training references when same-area references are scarce. Borrow the next different subject in the same area with wraparound, as in Phase 129. This gives 724 descriptions and 181 reviews. Preserve two known NNS panels at 46 reviews and the prior Git panel at 43 as regression tests, using the exact saved individual scores and keys. Do not pool corpora or count the two NNS panels as independent.

## Train without answer leakage

Make five folds of training data grouped by revision. For each fold refit both Phase 129 models using only the other folds. Construct positive and mismatched training examples entirely inside the held-out fold. Only the other folds supply centering, document frequencies and reference comparisons. Learn to rank these out-of-fold examples with a compact regularized linear model using both pair order and individual labels. Refit the base models on the full training split. Train separately for the three domains. Lock source, feature rules and learned parameters on GitHub before computing the new test rankings. Check JavaScript, C++ and Wasm training independently. Leave weights fixed after scoring.

## Success and failure

Primary endpoint is correct flags in the 181-place queue. Report false alerts, disagreement counts, gains and losses relative to each reviewer, how many positives are available inside the allowed pool, and per-area outcomes. The ideal selection uses hidden labels and is only an upper bound. Repeat the queue with 128 deterministic, label-free alternate orderings for tied scores. Rerun every nomination, including the unanimous set, for each ordering. This samples possible orders and does not prove an exhaustive bound.

As a sensitivity check, replace one description in ten, rounded down, in 24 deterministic selections of 36 distinct changes. Each change now has just one description. Inspect 36 of 362. Reuse the same swap donors, models and evidence. Report pooled hits with the range by selection. These selections overlap. Their prevalence is illustrative.

Require strictly more correct flags than every individual and the simple vote rule in the primary run, no loss to any of them across the sampled tie orders or pooled lower-prevalence runs, and at least the best single-reviewer yield on both NNS regression panels. Otherwise keep the result experimental. Even a pass would require independent new evidence before any production decision. Preserve all failures, publication receipts and replay instructions. Keep the public Lab read-only and leave the hourly verifier, production reviewer, 90-day trial, existing forecasts, ledger, voting and existing controllers unchanged.
