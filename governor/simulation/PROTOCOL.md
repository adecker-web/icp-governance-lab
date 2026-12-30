# Phase 18 study protocol

[Twelve-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation) · [Rules published before replay](https://github.com/adecker-web/icp-governance-lab/blob/1a4e28a89a6ef55a414480d67dc8ca69a6ed75ac/governor/simulation/DESIGN.md) · [Opening report](reports/opening.md) · [Source](Simulator.mo)

## Two separate questions

Can we compare rollout plans before an NNS decision? Does combining three forecasts improve prediction of a reversal within seven days? Only the second question has an observable outcome for scoring. The simulator has no authority to vote, make proposals or deploy releases. Its decisions stay in a separate journal. The original [90-day experiment](../trial/PROTOCOL.md) and all earlier methods retain their own rules and data.

The SSGI Cloud Engine observer opened December 30, 2026 at 18:34:50 UTC. Enrollment ends March 30, 2027 at 06:40 UTC. Follow-up ends April 6 at 06:40 UTC. The 14 original reporting cutoffs still apply. Cutoffs are exclusive.

## Evidence before the decision

Every ten seconds the observer looks for new, sealed forecasts from the [Phase 17 learner](../learning/PROTOCOL.md). It ignores the opening entry, labels, prior filings and duplicates. For an open forward rollout it matches proposal, filing, deadline, version pair, target, election and registry evidence against Phases 10 and 11. A change to a new pair requires the preceding rollout to be entirely on the new starting version. The simulator checks the proposal is still open, then records its inputs, outputs, timestamp and a link to the preceding receipt. The canister exposes only queries.

The public client pins the modules, verifies the IC certificates and chain, reconstructs the three inputs and recomputes every path, probability and decision. Live scoring also requires the complete earlier audit. All twelve forecasts must precede the deadline, NNS decision, first applicable incident signal and enrollment close. A missing receipt, late forecast, incomplete follow-up or unmatched stage receives no score. Journal counters show gaps and skipped or late records separately. A certificate establishes that a statement existed at the certified time. It cannot establish completeness by itself.

## Probability of reversal

D uses registry evidence and a language model, E is the rollback predictor and K learns from earlier outcomes. They share evidence. L is their equally weighted mean in basis points, rounded to the nearest integer. If the repeated checks raise J above F, set a floor of 400 basis points and exclude immediate advancement. The alert threshold is 4%. Compare Brier scores on identical stages and count distinct incidents separately. A lower mean squared probability error is better. A preferred action and a warning have different meanings.

## Seven-day simulation

Let the proposed increase be d basis points and the initial increase be z. Advance takes z = d. Stage takes z = floor(d / 2) and adds the rest after a clear check. A stage of zero size is excluded. Hold defers the whole increase for 168 hours. For each forecast p, enumerate all branches exactly. The defaults are an early detection rate r of 75%, a false signal rate of 2% and an exposure cost w of 24 times the delay cost. These values express priorities and assumptions. They are not measured network rates.

| Branch | Probability | Advance or stage | Hold |
|---|---|---|---|
| Problem found at hour 24 | p × r | 24z exposure | 0 exposure |
| Problem found at hour 72 | p × (1 − r) | 24z + 48d exposure | 0 exposure |
| Clear | (1 − p) × 0.98 | 24(d − z) delay | 168d delay |
| False signal | (1 − p) × 0.02 | 48(d − z) delay | 168d delay |

Exposure and delay refer only to the increase. Detection returns the share to its starting level. The table uses basis-point hours. Divide by 10,000 for equivalent hours across the full fleet. The implementation keeps exact integer numerators with a common denominator of 10 billion after probability weighting. For each forecast, compute w times expected exposure plus expected delay. Subtract its best allowed cost from each allowed action's cost. Choose the action with the smallest maximum excess across the three forecasts. Ties favor less immediate exposure.

Repeat for w in 8, 24, 72 and r in 25%, 50%, 75%. A stage is sensitive if the nine answers differ. Dashboard controls affect only the display. They cannot change any record or the CSV defaults.

## Limits of the evidence

The replay uses the last successful split before each filing and chronological forecasts from the previous arms. The on-chain replay embeds only the 58 sets of inputs. The historical labels were already known to the wider project. The replay is exploratory and earns no live credit. Two reversed stages belong to a single incident. No alternative rollout was executed by this study. Reversal is a proxy for a problem, and detection, exposure and delay under other policies are hypothetical. A policy could itself change detection and risk. A simulation cannot show that an incident would have been prevented.
