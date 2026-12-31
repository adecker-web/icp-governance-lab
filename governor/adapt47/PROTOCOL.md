# Phase 47 · Detect a change, recover the rule, verify before use

The task is to detect changes from the [Phase 46 panel rule](../curriculum46/Release.lean), then recover an unknown replacement in a simulator. Changing the rule and authorizing that change are separate. There is no live promotion.

## Predictions to check

- Eight carefully chosen binary panel decisions should distinguish the current target from every alternative in the Phase 46 class. Try to prove that no seven decisions suffice for this target.
- A constructed adaptive tree should reconstruct any of the 17,836 candidate rules in at most 15 binary questions, starting without a known answer. Try to prove the worst-case lower and upper bounds. The decision tree is designed for this domain. Its 91-way subproblem was explored before these targets were recorded.
- Count detection queries and identification queries separately. Report the combined number as well. Compare eight diagnostic questions with eight distinct, uniformly sampled feasible profiles over 256 deterministic draws. Include missed changes and preserve the full distribution. Count each possible target equally. This is a coverage exercise and says nothing about real policy frequencies.
- Enumerate every rule as an independent hidden target, including the unchanged one. Use one clean, stationary yes/no response per question. Recheck the concrete seven-seat panels against Lean. Verify the recovered thresholds against a separately supplied specification before marking a replacement verified. Source accuracy, continuing authority and independence of the signer are external assumptions.
- Test a deliberately out-of-class rule that counts distinct owners among yes voters. Keep a pair of rosters with identical Phase 46 profiles. Check whether the original diagnostic set can miss the change. Require a hold on contradictory observations or a missing, obsolete, unauthorized, weakened or mismatched specification. Replicate the existing payment verification using the seven SSGI Training Lab departments and frozen Phase 45 model.

## Boundaries

Inputs are simulated review panels, never live ballots. The only learned object is the proposed panel rule. The experiment cannot choose its own constitution, approve code, update any policy, make payments or alter the ongoing observer. The numerical guarantees assume deterministic, noise-free responses in the specified class, seven seats, fixed features and binary queries. They do not apply to new fields, arbitrary policies, identity authenticity or an unconstrained language model.
