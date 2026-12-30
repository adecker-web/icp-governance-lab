# Phase 22 | Candidate evaluation

The active SSGI reviewer remains version 1. Version 2 is a research candidate. Keep production free of additional model copies, training jobs, timers, keys, proposal writes and additional reviewers. Run the comparison outside the production engine. No study or model has an NNS ballot.

## Before comparing the outputs

1. Freeze the same four-bit SmolLM2 decoder and three output vocabularies. Fit only the output adapter on the original 216 synthetic examples plus 288 additional examples. The augmentation addresses failure patterns observed in version 1. Historical labels, individual proposal identifiers, NNS tallies and reviewer votes are excluded from training and inference.
2. Keep the existing mandatory safety checks identical in both versions. Report the model's raw choice and its safeguarded decision separately. Do not relax a hold on a measured failure or regression warning to improve the score.
3. Retest on the 72 original synthetic cases and 58 historical stages, labeled as development data. Also score 48 newly written synthetic examples with distinct excerpts. These have the same evidence grammar as training. There is no claim of independent authorship or validation on novel failure types.
4. Compare the same two evidence strings for each model. Evaluate exact action agreement, unsafe approvals, unnecessary holds and deferrals. Treat the historical two reversed stages as a single incident. A hold without a subsequent reversal is a proxy for friction. It does not prove a hold was incorrect.
5. External model runs receive only the synthetic texts and measurements, in a fixed order, without answers. Give the same instructions to all external models. Report incomplete or unavailable runs separately. A web model name without a version is an unversioned service result. No paid provider is required to run the SSGI comparison.
6. For forward replay use verified Phase 21 inputs. Score only rows matched and mature under the original seven-day rule, and show waiting cases separately. Version 2 replay can occur after a decision and is excluded from prospective claims. Keep startup checks, retrospective results and prospective evidence separate.
7. Do not promote automatically. Check for new unsafe approvals, missed reversals, deferrals and unexplained holds. An apparent gain on a small, related sample cannot establish production readiness.

## Design change after the pilot

The first expanded adapter improved the earlier synthetic score but added two historical holds and tied on the 48 new cases. In several cases a guessed boundary or execution check appeared alongside a hold despite green measurements. In training, the action saw the correct risk and check tokens. During inference, it saw the model's guesses. The second fit reads the same decoder representation immediately before those guesses for its action head. It keeps the pilot's risk and check coefficients, the training set, the ridge penalty and every hard stop. Retain the first result under pilot/. Treat all three sets inspected so far as development data.

Evaluate both v1 and the revised v2 on a separate 36-case set with new texts and less regular fleet sizes. Freeze all weights and policy rules before that run. Include missing information described only in prose, untrusted instructions and warning paraphrases. Publish every failure. Do not choose a replacement based on these cases.

## Additional exploratory model

The blind comparison above is complete. The alternate action head performed worse on both the historical and synthetic tests. Keep that ablation and its failed result. It is excluded from promotion. The ablation worker also failed the local multi-step Wasm replay and was replaced on the same isolated lab address before connecting any source.

Test a third candidate in the lab. Restore the pilot's decoder path. Include five supervised features as additional inputs to the action layer alongside the decoder state. Those features describe a tighter limit, a test difference, failed executions, missing information and language signaling an open problem. Scale each feature by 2 before fitting. Keep the 504 training rows, penalty, token vocabulary and hard checks fixed. The feature vocabulary reflects errors we have already seen. All prior test sets, including the 36 cases, are now retrospective for this combined model. Evaluate the fixed candidate also on a final independent set of texts authored after the build. No new promotion decision or change to the active reviewer will result from these tests.

## Stop and storage limits

The lab scans the public Phase 21 receipt journal at most once per ten minutes. The model consumes only the excerpt and the technical measurements. A live record requires the matching baseline input and two verified certificates. Inference is serial and limited to 256 rollout records plus one opening and three test records. New work stops on January 20, 2027 at 20:00 UTC. An outstanding proof can finish for one more hour. The timers then expire. A stopped timer does not free retained state, cancel a subscription or add credit. The live baseline and original study have their own end dates. The two lab components are part of one experimental model, with no control over production.

The frontier benchmark is optional. The public question file contains synthetic input only. No key, customer record, live proposal or engine metric is sent by the software. Identify the actual service, version if shown, date and any missing run. Score raw actions and actions with the same hard checks separately. Exclude incomplete sets.
