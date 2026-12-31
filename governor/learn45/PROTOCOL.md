# Phase 45 · Does learning from failed proofs transfer to longer payment sequences?

The goal remains a verifiable end to ICP governance staking. This experiment runs alongside the prospective observer. It has no authority to settle tickets, change governance or issue tokens.

## Freeze before fitting

1. Recheck the Phase 44 Lean results against the unchanged Phase 43 ledger. Start from the 35 positive examples and 133 refutation witnesses, removing identical books with identical tickets. Both outcomes of a refutation matter. A bad condition can deny a payable claim or allow an impossible one.
2. Use the deterministic schedules in cases.py. Three rounds each contain 48 new histories of length 3, 4 and 5 respectively. Each round includes reserved actions, conflicting IDs, attempted redemptions, old maturity, withdrawals and invoices. In each round make predictions with the incoming model before checking any new targets.
3. Reserve two groups of 48 histories with six and eight actions. They use different amounts, combinations, orderings and three held-out descriptions per operation. No held-out outcome, prefix label or counterexample enters training or checkpoint selection. The final checkpoint is round 3, even if an earlier one performs better. Publish the checkpoint fingerprints and all held-out predictions before scoring them.
4. At every step predict one of five reasons. In priority order these are a used ticket ID, a reserved action, insufficient funds, insufficient service budget, or payment. Only the model's predicted payments update its own shadow state. A bad payment prediction may overdraw that shadow. No true intermediate state resets a prediction during evaluation.
5. Generate Lean proofs of each reference trace from the actual ledger and refutations of wrong training proposals. A failed check stops the update. Use the first error only for targeted correction, since later steps may depend on an earlier prediction error. The correct prefix provides the state for that example. Check all held-out traces after sealing predictions.

## Learning and comparisons

Use a frozen SmolLM2 decoder on 48 descriptions, six per operation. The seven live SSGI Training Lab departments supply 512 binary features for each. Recompute every vote locally. Use the structured ticket kind, ID reuse and comparisons with each ledger balance and the remaining budget, including kind-by-comparison features. Supply no combined settlement rule or reference label as an input. The learned component is a five-output integer classifier, not a base-model weight update.

Use six deterministic multiclass margin passes on the cumulative verified examples at initialization and in each round. Start each round from the preceding weights. The recursive arm adds a contrastive correction pass on the accumulated verified first errors after each normal pass. Promote the proved reason and penalize the specific rejected reason. Keep earlier mistakes in replay. The proof-only arm receives the same verified histories without targeted corrections. Also run the recursive arm without the 512 language-derived features. Count extra training work separately. The comparison cannot isolate extra compute from targeting.

The primary endpoint is exact agreement on every reason in an entire held-out history before verification. Report all checkpoints, per-step agreement, false payments and false holds, including regressions. Compare initial, proof-only, recursive and structured-only learners. Report the direct formal check separately. A proof that rejects a prediction cannot turn it into a correct model prediction.

These are synthetic exercises with authenticated positive ticket amounts and initially safe natural-number books. They measure transfer to longer histories in a known ledger. They do not measure broad AI capability, economic outcomes, deployed code correctness or governance readiness.
