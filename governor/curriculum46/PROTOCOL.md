# Phase 46 · Can a learner choose better governance questions?

The [SSGI proposal](../../MISSION.md) requires independent review before release. This simulated exercise combines panel eligibility and the Phase 45 payment check for one proposed batch. The proposed review rule and the batch requirement are research assumptions. A decision has no effect on ICP, a reviewer’s compensation, or the 90-day observer.

## Freeze the exercise before training

- Each synthetic panel has seven seats. Require evidence, all mandatory checks, at most two seats per provider and per common owner, at least four model families, and at least five approvals from at least three families. Test both the panel alone and a stricter combined decision requiring every requested payment to succeed.
- Enumerate 17,836 feasible count profiles with [design.py](design.py). A profile contains two binary flags, seats outside the largest provider and owner groups, total families, votes in favor and families in favor. Each profile also defines a candidate rule requiring at least those seven values. The learner knows this monotone form and the features. Only the thresholds are unknown. One candidate per feasible lower bound avoids counting duplicate policies.
- Hold out 128 whole profiles from all lesson pools. Use 64 high-support panels, 40 with wider vote and concentration ranges and 24 missing one prerequisite. Materialize a fresh roster and 9–12 simulated claims for each. Test fixture SHA-256 is `bc4f0c06e79c0cd68de339cc72bb9bcbfa9ddf5b22d04138ac25e746373135d5`. These are synthetic challenges, with no claim about real-world prevalence.
- Keep the Phase 45 recursive classifier frozen. Match all votes again against the live SSGI Training Lab. Use its own evolving book to predict each step. Joint approval requires all model predictions to pay and the panel prediction to pass. Report payment and panel performance separately.

## Three equal question budgets

Start each learner with the full candidate class. Predict by strict majority of remaining rules, with ties held. For each of 24 rounds, generate a fresh seven-seat question without seeing its answer. Allow up to two changed counts relative to a unanimous, fully diverse panel in rounds 1–6, four in 7–12, and any combination in 13–24. Exclude previously asked profiles within the learner.

1. **Adaptive**. Seek a nearly even split of remaining rules. Group absolute vote imbalances by tenths of the total. Within the best group prefer the smallest total change from the latest incorrect prediction, then better balance and deterministic tie breaking. Regenerate a concrete panel. Remember the new profile only when the majority was wrong.
2. **Split only**. Seek the closest split, with no memory of previous mistakes beyond eliminating contradicted rules.
3. **Random disagreement**. Select a reproducible pseudorandom question among profiles that distinguish surviving rules.

All methods score the eligible profiles, query once per round, and receive only the verified binary answer. If no distinguishing question is allowed, ask a fresh confirmation question. A Lean check must pass before a learner eliminates a single candidate. Abort on inconsistency, an empty set, a duplicate within an arm, or failed verification. The loop runs in bounded batches and cannot change live policy.

## Evaluation

Save snapshots at 0, 6, 12, 18 and 24 questions. Publish the predictions, selection logs, training proofs and source before computing holdout results. The primary endpoint is correct panel judgments at 24 questions, with incorrect approvals and incorrect holds separate. Report the first unique rule if found, the whole trajectory and combined outcomes. In addition check all 17,836 profiles after sealing. This exhaustive check includes training examples. Try to prove any unique adaptive rule against the policy and combine it with the previous score theorem. Report uncertainty when more than one rule survives. No holdout feedback, cherry-picking or threshold edits. All results concern one deterministic curriculum per method, not a statistical comparison across seeds.
