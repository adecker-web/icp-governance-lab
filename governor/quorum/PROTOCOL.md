# Phase 20 · How the seven-reviewer comparison works

[Rules registered before replay](https://github.com/adecker-web/icp-governance-lab/blob/1368ae61a99a5aa5b9027432989a0eed558ef533/governor/quorum/DESIGN.md) · [Reviewer roster](README.md) · [Phase 19](../veto/PROTOCOL.md) · [Study clock](../trial/PROTOCOL.md) · [Reports](reports/)

## Question and sample

On the same proposed increases in the rollout share of an elected Standard Engine version, does a panel avoid reversals missed by automated checks or Phase 19 AI? How often does it hold a rollout for which no reversal is observed? How often could changing the reserve change the decision?

The observer opened on December 30, 2026 at 19:21:43 UTC. It accepts only newly filed proposals from opening to March 30, 2027 at 06:40 UTC, exclusive. It shares the existing 14 reporting cutoffs and the follow-up deadline of April 6 at 06:40 UTC. It has its own journal and no write access to the earlier studies. Historical reconstruction never enters the live sample.

## Evidence and draw

1. Read the Phase 19 record and reconcile its proposal ID, election ID, filing time, deadline, old and new revisions, starting share and requested share with prior observations. Check the registry version and collect the Phase 12 probes, Phase 13–16 tests and Phase 18 risk inputs. A mismatch or absent source can prevent commitment. The report shows incomplete cases separately.
2. Check that the proposal is open. Use one IC randomness response for the draw. The first byte modulo eight identifies the zero-based reserve. The other seven candidates evaluate the same frozen inputs. The observer makes no further external call between receiving a valid draw and recording the panel. It never consults the ballot totals or the votes of other reviewers.
3. Bind each vote to its position, reviewer, shared action, policy identifier, evidence and unreleased draw. The [record format](Record.mo) binds both Git revisions and the registry version. The observer certifies a journal entry containing the seven commitments. While voting is open, the query omits the draw and actual panel. Public rules and inputs can still be used to calculate every possible panel.
4. After observing the NNS decision, publish the draw and assessments in a linked receipt. The [client](score.mjs) verifies the receipt chain, source records, seven commitments, exact action, decision time and independently recomputed recommendation. Pending commitments remain visible. The router does not issue a second draw to resolve disagreement.

The receipt attests to the router's record. It does not establish external operator identities, individual signatures, separate reproducible release builds or an independently witnessed random draw. The revisions identify the requested change. Independent verification of the deployed release remains a prerequisite for a future binding decision.

## Decisions

The [eight candidates](README.md#reviewers) form four algorithm families. Registry, rollback, learner and probe warnings use 4% thresholds. Forecast spread uses two percentage points across registry, rollback and learner. Other features are a rollout increase of at least 25 points, a zero starting share and control risk of at least 2.75%. These features drive the classifiers. None of their synthetic labels estimates the probability of a real loss.

| Rule | Result |
|---|---|
| Missing required test, failed test, regression, repeatable difference or control risk of at least 4% | Hold, even with seven approvals |
| Seven distinct candidates across at least four families, at most two per family, five or more approvals covering three or more families and all required checks clear | Experimental Proceed |
| Insufficient support or invalid panel | Experimental Hold |
| Safety checks clear but operator independence, ownership, hosting or attestations fail verification | Independent Defer |
| All requirements verified, including seven different operators and at most two seats per owner and host | Independent rule follows the panel |
| Experimental Proceed followed by an NNS rejection | Simulated Veto |

All seats share SSGI as operator, owner and host. The independent rule can only hold or defer. The public `assess` query is a hypothetical calculator. Its arguments cannot register a reviewer or alter a recorded decision. The stakeholder veto uses the actual NNS result as a proxy. It has no separate electorate and can only block an approval.

## Scoring and audit

A matched live panel needs all twelve earlier forecasts in time, complete matched evidence, a commitment certified before the NNS decision and applicable deadlines, and a confirmed reveal by the reporting cutoff. Late or insufficient records have no matched credit. The live display separates observed stages, commitments, pending reveals, matches and scored outcomes. An execution failure following approval is reported separately. A rejected proposal has no observed rollout outcome.

Use the [existing follow-up rule](../simulation/PROTOCOL.md) for completed executions. A share decrease for the same version pair within seven days counts as a reversal. Count the affected stages and the distinct incidents separately. Several stages may share one event. A hold without observed reversal represents a possible delay. It cannot show how a different intervention would have played out.

Compare automated checks, Phase 19 AI, the panel and the panel plus simulated veto. Report disagreements, split votes, changes under any of the eight possible rotations and blocked approvals. Waiting time runs from the commitment certificate to the NNS decision. The instruction measure covers the local calculations and commitments only. It omits upstream inference, hosting and other operational costs.

For the 58 historical stages, omit the zero-based candidate indexed by proposal ID modulo eight. Run all eight rotations for sensitivity. The opening report assigns no historical timing or instruction cost. Dashboard previews do not change the chosen rotation, the recorded outcomes or the CSV. The [archive verifier](archive.mjs) replays the saved observations and checks each publication against its manifest.
