# Phase 7 · Forecasting Standard Engine rollout conflicts

The observer opened on December 30, 2026 at **13:41:18 UTC**. Enrollment ends on March 30, 2027 at 06:40 UTC. Follow-up ends on April 6 at 06:40 UTC. The original [policy study](../trial/PROTOCOL.md), [specialist study](../specialist/PROTOCOL.md) and [decision-quality study](../impact/PROTOCOL.md) retain their original methods and deadlines.

## What is being tested?

Given an open NNS proposal to change the default Standard Engine releases, does the requested transition conflict with the current registry state? Does adding a specialized language model provide information beyond a simple source-derived rule? Each arm issues a separate forecast. Only the NNS can adopt or reject the proposal. A warning is a reason to inspect the transition.

We saw the two historical failures before designing this experiment. Every historical result and synthetic test is excluded. Report prospective results from this version separately from any subsequent changes. Do not tune using prospective outcomes or relabel a model error as a rule success.

## Collect before the decision

1. The SSGI observer polls the public NNS every 15 seconds while enrollment is open. Timers express a target. Consensus, traffic and queueing may delay an observation. Read up to 16 records per page, continue from the older cursor on bursts, exclude the manage-neuron topic, omit large fields, and stop at 6,000 trial records. Report scan gaps over 45 seconds, failed work, late sightings, missing Phase 4 IDs and backlog. The NNS can remove old proposals. The observed set can be incomplete.
2. For each newly observed open Standard Engine action, query the registry directly. Decode its inline protobuf record, preserve the registry key version and time, and decode the typed NNS action payload. Store the old and new 40-character versions, progress in basis points and the original deadline. Interior progress remains interior when rounded. The registry is also sampled every two minutes. Observed concurrent proposals, incomplete evidence, missing deadlines and inconclusive state do not produce a directional score. Undetected races and changes after capture remain possible.
3. The deterministic check mirrors the transition logic in the [pinned Rust implementation](https://github.com/dfinity/ic/blob/268b728a18514a7b532c329559dfe8287ec89664/rs/registry/canister/src/mutations/do_update_standard_engine_replica_version.rs). An unchanged version pair permits progress in either direction. A different pair requires a settled fleet and a starting release matching that settled version. Identical old and new IDs conflict. Out-of-range or unreadable progress is withheld. The simulator omits version election, per-engine overrides and all other installation and health checks. It cannot guarantee execution.
4. The second canister receives the bounded title and normalized release relationships only. Letters encode equality of full version IDs. The prompt excludes the rule verdict, ballots, tallies, voting power and later outcomes. The raw C++ decoder outputs risk, check and stance. Report conflict only for risk 0, check 5, stance 1 and margin at least 20. Report compatible for risk 0, check 0, stance 0 and the same threshold. Other combinations abstain. The margin is an internal score, not a probability. Apply the same evidence eligibility to both arms. Show the raw output separately.
5. Broader proposals are counted for coverage. Explicit install-code digest conflicts use the existing [bounded check](../specialist/Checks.mo) as context only. The two original governors continue their wider reviews. They do not see these forecasts.

## What the proof establishes

Each eligible case has two separate commitments. The observer sets its certified data to the SHA-256 of the exact UTF-8 [statement](Journal.mo) for the rule, then separately for the model. It requests a public query of its own data certificate and saves the returned CBOR. The untrusted transport cannot establish a timestamp. Readers verify the certificate against the SDK mainnet root, the expected canister, the exact commitment and the certified IC time. Normal certificate freshness is disabled only to inspect archived signatures. A certificate earlier than the corresponding forecast or implausibly in the future fails verification. Current module hashes are checked independently when connecting.

The certificate binds the committed fields and demonstrates their presence on the IC by that time. It does not certify the correctness of the inputs, the true first moment of inference, the historical module running at that moment, that all possible forecasts were published, or the mutable NNS disposition. Controllers can upgrade software. Both canisters share an operator and infrastructure. Anyone can check the original proposals and the archived receipts independently.

For each arm require open first sighting, valid evidence, and both issue and certificate times strictly earlier than the original deadline and the NNS decision. Ties fail. Missing or invalid receipts, closed-first cases and late predictions receive no timely credit. A pending proposal stays pending. The three replay certificates attest only to replays in December 2026.

## Score observed outcomes

- Show each timely arm and the paired subset. Distinguish compatibility, conflict and abstention. Display Phase 4 and Phase 5 calls as context. A governance recommendation and an execution forecast have different meanings.
- Count a flagged failed action as a hit and a flagged executed action as a false alarm for this operational comparison. Retain unflagged failures, abstentions and the total observed failures, including cases lacking a valid forecast. Rejected proposals have no observed execution. Adoption alone establishes no execution outcome. A failure can have unrelated causes. Inspect each failure reason before attributing it to the predicted mechanism.
- Preserve the existing 13 weekly cutoffs and final follow-up. Each snapshot is cumulative through its cutoff. Use official decision and execution timestamps when available at publication. Publication-time source checks and network readings are clearly separated from prediction evidence. Review late arrivals in the next snapshot. Never replace a historical snapshot.
- Related rollout steps are correlated. No claim of general superiority, causal benefit or safety follows from a handful of examples. Neither model can decide whether staking should end. Participation, capture, security and accountability would need independent evidence.

## Economic sensitivity

The observer samples the most recent NNS reward event and ledger supply hourly. Divide either the available allocation or distributed maturity by the reported number of rounds. Multiply by 365 and by a chosen reduction of 0%, 25%, 50% or 100%. The percentage shown is the difference relative to observed ledger supply. Withhold projections if the round count is missing. This is a constant-rate illustration. It does not estimate minted ICP, economic savings, prices, participation responses or the consequences of changing voting rights.
