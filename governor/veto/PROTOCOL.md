# Phase 19 study protocol

[Four-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?veto) · [Preregistered rules](https://github.com/adecker-web/icp-governance-lab/blob/bc311b8a6d74ed606c6d81ecab2b04eb00dc6c58/governor/veto/DESIGN.md) · [Opening replay](reports/opening.md) · [Observer](Veto.mo)

## Study question

When the automated checks and AI approve a rollout, how often would a stakeholder veto block that approval? How long would the system wait? On proposals that actually executed, which systems approved a stage that was subsequently reversed? We publish agreement with the NNS separately from outcomes. An NNS decision is a record of how stakeholders voted. It cannot establish the technical correctness of a release.

This implementation tests increases in the deployed share of a Standard Engine version already elected by the NNS. The same version pair, target and evidence apply to all experimental systems. The study has no vote, wallet, proposal submission or deployment authority. It does not cover every GuestOS subnet upgrade, implement a change to staking or establish how independent operators would vote.

## Enrollment and timing

The [SSGI Cloud Engine observer](https://dashboard.internetcomputer.org/canister/u2jf5-iyaaa-aaack-qaavq-cai) opened on December 30, 2026 at 19:01:42 UTC. The original [90-day trial](../trial/PROTOCOL.md) began at 06:40 UTC that day and retains its original participants, scoring and schedule. Phase 19 accepts no filings from before its own opening. Enrollment closes March 30, 2027 at 06:40 UTC. Follow-up closes April 6 at 06:40 UTC. The 13 weekly or partial weekly reports and settlement use exclusive cutoffs. Late executions may lack a full follow-up period.

Every ten seconds the new service looks for a sealed [Phase 18](../simulation/PROTOCOL.md) recommendation. It matches the proposal, filing, deadline, election, version pair and requested share against the [Phase 11](../rollback/PROTOCOL.md) record. It checks for the evidence receipts and an eligible increase. It calculates the automated calls and the three possible states of the simulated veto. It then verifies that the NNS proposal is still open before committing the recommendation. No ballot totals enter that calculation. The service records a maximum of 1,024 recommendations plus the opening receipt.

The journal links each statement to its predecessor. The public verifier checks the deployed modules on a live read, verifies IC certificates, independently reconstructs the two inputs and recomputes every branch. A live comparison requires the preceding twelve forecasts and the Phase 19 certificate. All must be available before the earliest applicable deadline, observed decision, incident signal and enrollment close. Same-second ties at those boundaries are excluded. Missing or late evidence cannot produce a hold. The dashboard reports gaps, late or skipped records, delayed scans and missing evidence. Earlier observers limit coverage. Certificates show what was recorded and when. They cannot prove that the observers saw every proposal.

## Decision rules

| System | What happens on the submitted increase |
|---|---|
| A · Stake-weighted NNS | Record actual adoption or rejection. Keep execution failure separate from rejection. |
| B · Automated checks | Hold if the Phase 11 control reaches 400 basis points of reversal risk. Otherwise proceed. This uses the registry-based estimate, deterministic compatibility checks and earlier subnet failures. The calculation omits the LLM adjustment. |
| C · Checks plus AI | Preserve B's holds. Require all of the following to proceed — a full advance in Phase 18, at least two of its three forecasts favoring a full advance, combined risk below 400 basis points and no repeated-test warning. A smaller suggested step counts as a hold on the requested action. |
| D · AI plus simulated stakeholder veto | Keep every C hold. After C approval, wait for the NNS. Adoption releases approval and rejection blocks it. A missing or unconfirmed result cannot release an approval. |

System B has no language-model input in its decision rule. For fair comparison B still uses the same matched sample and common certification time as C. This design does not measure how much sooner a standalone rules engine could issue a result. The three perspectives for C and D are registry evidence with language review, the rollback predictor and the learner. All are SSGI-operated and share evidence. There is no independent operator quorum in this study.

## Measurement

1. The dashboard and report generator join each committed plan to observations from Phases 9 and 10. Both records must identify the same action and agree on the decision time and adoption or rejection. Phase 9 must already have observed that decision within the reporting window. Counts of approvals, stops, disagreements, additional AI holds and vetoes use settled comparisons. Pending approvals are shown separately.
2. Veto waiting time is the interval in seconds from the joint certificate to the decision on each settled C approval. This measures a hypothetical wait for stakeholders. It excludes pending records, time before the certificate and later execution delay. The report shows the number of waits behind the mean. It does not establish that any fix was urgent.
3. Each new certificate includes the IC instruction counter difference around the local policy function. This covers the incremental decision calculation only. It excludes the prior models, storage, collection, certification, network and hosting. No total monetary cost is inferred.
4. A miss is approval of an executed increase followed within seven days by an executed decrease for the same version pair. Several stages can share a reversing proposal, so distinct incidents are counted separately. A hold without reversal is a possible unnecessary delay. Both require confirmed execution and the full Phase 18 observation window. A request to reverse alone does not qualify. Rejection and failed execution have no seven-day rollout label.
5. D uses the actual NNS result as a proxy. There was no separate stakeholder veto ballot. As a consequence D and C necessarily agree on executed stages. This study can measure differences in decisions and wait times. It cannot identify an incident prevented by rejection or a safe release that a veto would have delayed. A separate, precommitted stakeholder signal would be necessary to test those claims on real executed cases.

## Replay and preview

The frozen frame contains 58 executed increases across 13 releases. All were adopted. The historical incident was already known to the project. The canister embeds only the inputs and IDs, and the client joins the historical outcomes afterwards. There are no live timing or instruction measurements for the replay. The interactive preview substitutes a hypothetical response only in the browser. It never enters a receipt, metric, report or CSV.
