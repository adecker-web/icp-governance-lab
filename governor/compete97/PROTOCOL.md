# Phase 97 · Competing GuestOS releases

This is a development study. We inspected the two remaining false alarms, the timing of later requests and arrivals and earlier examples of both versions deploying. The rules below reflect that knowledge. Freeze them before fitting and publish predictions before grading. Never train on the 25 development outcomes. No identifier, label-specific override or date exception enters inference.

## Two clocks

Keep the first 05:00 UTC check at least 48 hours after filing (T), the 47 registry keys and the end of the 21st noon-to-noon window. Keep all earlier records and issue forecasts. For the delay day use Phase 93 conditional timing. Report the 525 daily windows and delayed decisions on the original timeline. Ties at 50% predict deployment.

At T, a competing path requires all of the following.

* The subject is a base release with a known predecessor. A named variant in the previous 56 days shares this predecessor, predates the subject and is installed on at least one tracked key immediately before T.
* A named variant filed from one day before the subject through strictly before T names the subject version as its parent. Its normalized Phase 92 label matches the installed variant. Use only the first filing of each version. No future descendant or inferred Git ancestry may qualify.
* Both variants have distinct version hashes and a readable Phase 96 description. Keep an audit of both links and installed counts. A competing path triggers review. It cannot by itself establish replacement.

At U = T + 48 hours score a **separate** forecast conditional on no observed arrival of the subject before U. Keep the deadline fixed. Require a tracked transition into the matching child after its filing and strictly before U to confirm competitor activity. Freeze the set of eligible children at T. Any explicit request to deploy the subject before U blocks revision. An arrival for the subject ends the follow-up. Never write later evidence into the T score. Report all subjects still waiting, the eligible bases and the confirmed paths separately. A confirmed competitor can coexist with a later base rollout.

## Estimators

Use the original 52 training cases. Exclude unusable wording, unknown predecessor or incomplete source and any subject deployment request by T. Within each usable variant wording class give each normalized label one vote equal to its mean rollout rate, floored in basis points. Give each base version one vote. Estimate the class rate as floor((sum of votes + 5000)/(votes + 1)). At T average that rate and the final Phase 96 probability, rounding down. Keep Phase 96 on insufficient evidence, zero close support, fewer than three votes, a competing path or a change of side. Treat the equal blend as a calibration hypothesis. The underlying evidence overlaps. As a stress test only, halve the Phase 96 probability for a qualified competing path. Report false negatives in earlier chronological cases.

Fit a separate rate by the same formula to training bases still waiting without a request at U. Require at least three. Reduce a positive T forecast only if the estimate and every single-example omission are below 50%, evidence is sufficient and the competing path is confirmed. Compare with carrying T forward and with using the same waiting-time rule on every eligible base regardless of competitor. Never treat missing evidence as a negative outcome. Report the effect of omitting each training variant label, including performance on held-out families, and of replaying the earlier chronological folds using only closed outcomes.

## Decision criteria

Compare September and October–December separately. Require complete daily coverage, both delayed outcome classes, no increase in false alarms or misses, lower delay Brier loss and no worse five-bin calibration gap or overall, active or inactive daily loss against Phase 96. Report calibration against Phase 95 too. Require both remaining false alarms to be resolved without extra misses for an early correction claim. A later correction gives no early credit.

Require both outcome classes among waiting bases, at least three distinct confirmed competing labels, a strict Brier improvement over carrying T and over the waiting-time control on waiting bases and no extra misses before attributing predictive value to competition. Report sparse and unsupported groups. No score authorizes automatic promotion.

Use the existing first 20 eligible distinct filings from 2027-01-02 05:00 UTC. Commit conditional forecasts bound to the Phase 96 publication before the first forecast and first arrival. Rebuild evidence from timestamped filings and registry history. Require complete on-time publication, source checks and all 420 mature daily windows. No substitutions or backfills. An absent extension cannot block earlier forecasts. Preserve the frozen decoder, 90-day trial, weekly forecasts, voting and execution permissions.
