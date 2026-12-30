# Phase 21 · Single-reviewer protocol

[Registered design](https://github.com/adecker-web/icp-governance-lab/blob/cbe6df3d43436da8127e20fe55ba9ffa0922d86b/governor/sgm/DESIGN.md) · [Amended warning rule](DESIGN.md) · [Model card](README.md) · [Study clock](../trial/PROTOCOL.md)

## Enrollment and independence

The reviewer opened December 30, 2026 at 19:54:12 UTC. Enrollment applies to new proposals filed from that time until March 30, 2027 at 06:40 UTC, exclusive. Follow-up ends April 6 at 06:40 UTC. Reports use the original 14 cutoffs. No earlier case is backfilled. This is a separate comparison alongside the trial. The observer cannot modify the earlier journals.

The model makes its own decision. SSGI controls the review and inference canisters and supplies the evidence collectors. Shared observations can introduce correlated errors or delay coverage. The simulation cannot count as an external operator or an additional vote in Phase 20. No panel approval is required for the reviewer to produce a record. A panel result is required for inclusion in the matched comparison.

## Evidence and scoring

1. Read the certified Phase 11 source packet for an elected release. Use its revisions, election ID, selected change excerpt, earlier subnet activity, six compatibility limits and source digests. The observer reads a restricted set of fields. The model does not see upstream risk scores, recommendations, NNS tallies, the final outcome or future evidence.
2. Read the Standard Engine registry record directly. Require a compatible increase. Match the Phase 12 probe results to the proposal and both sources. Read differential, adaptive, stateful and peer test measurements for the corresponding election and revisions. An unavailable or mismatched required measurement cannot produce an approval.
3. Check the open NNS proposal including filing, target and revisions. Reserve its ID before requesting inference. A failed or interrupted inference has no fallback approval. Check registry state and the proposal again after inference. A closed vote, state change or invalid packet cannot enter the journal as an active recommendation. Inspect the coverage counters for exceptions.
4. Convert the release line and compact evidence to the fixed prompt. The release text is limited to 100 tokens and the context to 52. The decoder chooses one of six risk areas, one of six checks and one of three actions. These are predictions from one model. A suggested check does not certify that the check ran.
5. Hold on a newly tighter active source limit, a new total export limit, an earlier subnet execution failure, a measured test difference, or the disclosed unresolved-regression warning. Otherwise defer on missing tests. Otherwise retain the model action. A safety rule cannot promote a hold or deferral to Proceed. An absent source packet can prevent review altogether. Count unreviewed cases separately from model deferrals.
6. Certify each recommendation with its input, source digests, timing, cost, registry version, policy and previous record. The public verifier checks the deployed modules, IC certificates and journal links. An IC certificate authenticates the canister’s statement at a given time. It cannot establish the accuracy of the underlying report, independent software builds or separate ownership. Use local replay to check the model output.

## Matched results

The reviewer displays certified forward decisions before a panel comparison is available. Live performance requires a matching Phase 20 proposal, version pair, filing, rollout shares, test results, a confirmed NNS decision and a timely Phase 21 certificate. Exclude unmatched or late observations. The scoring client joins through the earlier study journals after inference. It counts a rejection as having no observed rollout outcome and reports execution failures separately.

For executed cases, require the same completed seven-day window as the [previous comparison](../quorum/PROTOCOL.md). Count a decrease in the same version pair as a reversal and group stages sharing one incident. Report approvals followed by reversal, holds with no reversal, deferrals and cases where the model and enforced action differ. A hypothetical delay is not evidence of a prevented failure.

The historical and synthetic comparisons are exploratory. The 58 earlier stages informed development of the preceding studies. The model was fitted on synthetic examples only. The amendment followed review of the 72 held-out cases and is disclosed separately. The raw model, original safeguards and amended policy are all available for comparison.
