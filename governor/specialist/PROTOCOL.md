# Phase 5 · Prospective paired comparison

The SSGI experiment asks whether a small instruction-tuned language model with an ICP-specific adapter adds useful coverage relative to Phase 4. It has no voting authority. The two collectors have separate timers and neither can instruct or update the other. Both deployments are operated by SSGI.

## Enrollment

The Phase 5 window starts when the live collector is first installed after the identity reservation. Its public status records the start. Both filing and completion of inference must fall in that window, which ends at the original Phase 4 cutoff, **March 30, 2027 at 06:40 UTC**. Keep the original weekly boundaries and April 6 settlement check. Week one has less exposure for the specialist. No retroactive enrollment. Three example IDs (145778, 145769 and 144944) are outside the trial. They demonstrate inference only.

Join by public proposal ID and verify filing timestamps. Only include cases where both observers saw an open proposal and each finished before its known initial deadline and the official decision when known. Measure review time at completion of inference. Omitted, one-sided, late, unverifiable and pending cases stay visible and separate. A tie is late. Current outcomes and voting power come from Phase 4's direct NNS observations and are joined after the specialist has recorded its output. Neither the original recommendation nor current tallies, outcomes or proposer are model inputs.

## Measures

- Compare both policies' directional coverage and abstentions on the same timely proposals.
- Count identical recommendations including shared abstentions separately from directional agreement. Show where only one took a position or the two took opposite positions.
- Compare NNS agreement head to head **only on cases both called directionally and the NNS decided**. Include the always-support rate for those same cases. Report each policy's own decided sample separately.
- Track governance motions separately, preserve UTC cutoffs and distinguish adoption from execution. A zero denominator has no percentage. Previously pending decisions may change cumulative results. Original weekly snapshots stay fixed.

## Model and decision limits

Use HuggingFaceTB SmolLM2-135M-Instruct revision 12fd25f77366fa6b3b4b768ec3050bf629380bac with deterministic four-bit weights and the frozen SSGI output adapter. Fit on 85 authored examples using a fixed rubric. The 13 synthetic checks share the evidence templates. They test implementation, with no claim to estimate decision quality. A fresh validation set and external reviewers are needed for that.

The model decodes constrained tokens for risk, evidence check and stance. Preserve these tokens even when a safeguard forces abstention. A positive recommendation requires an exact single-subnet continuation, an executed release election, three distinct earlier peer executions at least two hours before filing and no observed earlier failed execution of that version. Execution does not establish two hours of healthy operation. A negative recommendation requires a concrete title or fingerprint conflict. A low stance margin, missing evidence or any other case leads to abstention. A motion about staking cannot change voting rights through this experiment.

The specialist may miss fast proposals. The first 100 text tokens and a short evidence packet cannot replace a full source or security review. Changing a policy or model requires a new version. Agreement with a vote does not prove public benefit or justify removing staking.
