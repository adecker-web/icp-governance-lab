# Phase 17 study protocol

[Eleven-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learning) · [Rule published before replay](https://github.com/adecker-web/icp-governance-lab/blob/1331a2bc53460a93b802bf0376058e5a987cc16b/governor/learning/DESIGN.md) · [Reproduction](README.md) · [Opening report](reports/opening.md)

## Question and time window

Does a model that learns from earlier verified outcomes improve the probability of a seven-day rollback compared with the fixed [Phase 16 forecast](../council/PROTOCOL.md)? The new observer opened December 30, 2026 at 18:17:42 UTC. It enrolls forecasts until March 30, 2027 at 06:40 UTC and follows outcomes until April 6 at 06:40 UTC. All cutoffs exclude the instant of the cutoff.

Phase 17 is advisory. Its [canister](Learner.mo) keeps a separate journal on SSGI Cloud Engine. The [original trial](../trial/PROTOCOL.md) has its own observer, data and scoring. No learning event changes earlier forecasts, language model weights, compatibility checks, voting behavior or the test generators.

## What the model learns

The [model](Model.mo) keeps the number of distinct verified releases and reversals in three groups. Forecast F is the Phase 12 probability and J is the final Phase 16 probability. Use the first matching condition.

| Group | Condition |
|---|---|
| Repeatable difference | The standard checks or the peer-reviewed tests raised J above F. |
| Existing warning | J is at least 4% and the first condition does not apply. |
| Routine | All other eligible stages. |

The earlier [Phase 16 exploratory calculation](../council/learning.mjs) used a prior weight of 20. Phase 17 gives that weight to the current stage's risk and counts one observation per earlier release in the same group. Given J in basis points, n prior releases and y reversals, the raw forecast is

```text
round((20 × J + 10000 × y) / (20 + n))
```

Round half up. Bound movement to 100 basis points in either direction and keep risk between 1 and 9999 basis points. A repeatable difference retains a floor of 400 basis points. With no prior evidence K equals J. No parameter changes during the experiment.

## Forecast and update sequence

1. The learner reads Phase 16 forecasts every 20 seconds while enrolled. It verifies the corresponding Phase 12 stage and the NNS filing. It requires an open, undecided, unexecuted proposal and a matching source probability. It skips examples, expired stages and records without a usable probability.
2. At the first observed forecast for a candidate version, the model freezes its training pool at that stage's filing time. Every later stage for the same release can use only previously sealed outcomes strictly before that time. The model always excludes the candidate version itself. For each stage, the public record identifies its risk group, training IDs, reversal count, probability and timestamp.
3. The learner checks follow-up eligibility on a rotating schedule. The forecast must have been sealed before the deadline, enrollment close and decision. Successful execution must agree across the NNS, Phase 9 and Phase 10 observers, including proposal identity, timing and version information. The original phase observers provide the ordered version pair and deployment fraction.
4. A positive outcome requires another successful update to the **same ordered pair** at a smaller deployment fraction after execution and within seven days. The learner checks the decrease against the NNS execution record. A negative outcome means no such decrease was observed during complete follow-up. A failed action is excluded. Both outcomes wait for the full window.
5. The Phase 9 feed must cover the end of the window, include the original execution and have no backlog, unresolved newer proposals or known loss of coverage affecting that window. The first verified update accepted for a version consumes that release's only training slot. The model can use the update only after its receipt is stored. Delivery delays can therefore defer learning.
6. The learner reads existing canisters directly. There is no public method to upload a label, change a model, submit a proposal or cast a vote. The separate replay and estimate queries cannot change persistent state.

## Verification and comparison

The opening record, forecasts and updates each have a sequence number, a reference to the previous statement digest and an IC data certificate. The [client](api.mjs) checks module hashes, receipt signatures and timestamps. The [scorer](score.mjs) verifies ordering and independently reconstructs the training set, probability and recorded outcome. It checks the observer data against the corresponding Phase 9 and Phase 10 execution records. A receipt attests to what the observer recorded and when. The completeness of negative outcomes still depends on the monitored feeds.

The learning journal and the comparison have distinct eligibility checks. A training update needs a verified execution and full observation window. The comparison additionally requires all ten earlier forecasts and an eligible K receipt. The latest required evidence must precede the decision, filing deadline, enrollment close and first relevant incident signal. A late or unmatched row cannot enter a method's score. Every method uses the same scored rows.

The [reports](reports/) cover 13 cumulative periods and a final follow-up. Report the mean squared probability error (Brier score), warnings at or above 4%, correct warnings, misses, false alarms, separate incidents and lead time when available. Show changes relative to J. A lower Brier score can result from better probability estimates even if the warning decisions are identical.

## Historical reconstruction and limitations

The [replay](history.mjs) takes the original 58 matched stages and joins them to [execution times](times.json) extracted from the public [Phase 9 frame](../predict/frame.csv). It verifies each pair, fraction and outcome. Predictions run in filing order. Completed events become available only after execution plus seven days. The replay assumes no extra reporting delay and cannot reconstruct every service's availability at historical filing time.

The scoring tests change each outcome in turn and require forecasts from earlier stages and the same release to remain unchanged. The on-chain replay uses isolated arrays, and the live observer starts with zero training outcomes. The 58 stages span only 13 releases and a single reversal incident. Correlated stages are not independent trials. The historical exercise cannot establish live effectiveness, causation or earlier detection.
