# Phase 44 · Which payments can safely follow one another?

## Question and limits

The SSGI Training Lab will synthesize and test exact conditions for retaining the ability to pay a second claim after a first request. The source of truth is the unchanged Phase 43 Lean transition after a verified staking exit. This experiment has no execution authority. Proofs apply to the model, including its natural numbers and global list of ticket IDs. The lab assumes authenticated recipients, amounts and a safe book. It cannot establish the safety of deployed code, the identity of operators or the value of ICP.

## Search space fixed before training

- Expand eight named first requests and six second claims. Principal, old maturity, nICP, cICP, provider fees and AI review fees can pay. New voting rewards and an attempt to increase the limit are blocked first requests. Provider and AI review fees share one invoice operation. Collapse the 48 labels to 35 unique ordered pairs before splitting.
- Each amount is positive. The second ticket could settle on the original book. A payable first ticket could also settle there. Blocked first requests have no such premise.
- Start with the hypothesis that the second payment remains possible unconditionally. Enumerate conjunctions of distinct IDs, combined amounts fitting the second claim's resource, and, for invoices, combined charges fitting the spending cap. Require equivalence in both directions. A condition that blocks a valid payment also fails.
- Generate counterexamples in small books. Eliminate hypotheses contradicted by a witness. Use Lean to refute incorrect conditions with concrete data and to prove the exact surviving rule for arbitrary safe books. Require a nonvacuous positive example for every pair. No placeholder proofs. Leave a goal unresolved if checks fail and block publication of unverified results.
- Compare the direct formal test, counterexample-guided repair starting with the unconditional guess, and repair guided by a trained ranker. Retain all failures. Scoring an unproved conjecture as a success is prohibited.

## Separate training and evaluation

Use the frozen SSGI SmolLM2-135M-Instruct decoder with three new linear outputs for the candidate conditions. Learn from the outcomes of the 23 training pairs only. Freeze scores for the 12 held-out pairs before searching their outcomes. Use ridge factor 0.025, the existing 576 features and integer replay. Report correct first guesses, too weak and too restrictive errors, and attempts until the first verified result. Compare with the most common training mask and a fixed search order. Count logical proposals examined, not wall-clock acceleration. This is an internal test with recurring operation types and human-designed grammar.

The codes W, M, N, C, I, V, H denote withdrawal, maturity conversion, nICP, cICP, invoice, voting reward, and higher limit. The held-out ordered pairs are WN, MM, MI, NW, NC, CC, CI, IM, VN, VW, HC, HI. Synonyms have the same split. Recheck the 48 role descriptions against the seven live SSGI departments separately. Advisory votes cannot validate a proof.

Keep the original experiment and the DFINITY bounded checks intact. Publish the search, generated Lean declarations, counterexamples, fitted parameters, scores and dashboard. The system generates statements and proof scripts within this grammar. It is not a general-purpose autonomous mathematician.
