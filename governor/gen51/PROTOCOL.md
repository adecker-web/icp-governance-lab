# Phase 51 · Transfer learning into the governance reviewer

The original SSGI rollout reviewer and the separate 90-day NNS observer continue unchanged. The second generation is an advisory research candidate. It must never vote, queue work in an existing collector, publish a live decision for the original reviewer, spend funds or promote itself.

## Training

Use the existing SmolLM2-135M-Instruct checkpoint, the published SSGI rollout prompt and 648 training packets from Phases 21–23. Use the decoder's predicted fields as causal inputs. Do not condition inference on scoring keys, outcomes or another reviewer's recommendations. Fine-tune the actual final RMS normalization parameters and train a new advisory readout using all seven SSGI Training Lab departments. Test the learned parameters against the original checkpoint and a candidate with the advisory correction disabled. Preserve original versions and record the new weights and the test code publicly before running the fresh evaluation.

## Evaluation

- Reproduce the first-generation reviewer on the 58 historical Standard Engine rollout stages and compare the candidate on identical inputs. Count both reversals as one incident. A hold without a reversal measures friction and does not prove a mistake. Report deferrals. Score no simulated or historical cases as live trials.
- Revisit known failures on the previously published 60-case Phase 23 set. Treat this as a regression test. Report the raw language decisions separately from protective rules.
- Run a new test of 72 records in 24 matched groups, each with a consistent, inconsistent and incomplete version. Use eight responsibilities with different evidence requirements. Score correct actions, unsafe approvals and all-three-correct groups. Show a rule-only comparison for structured information. No new test or historical example may train or select a checkpoint.
- Integration must preserve the ownership and one-false-report protections, payment checks, typed accounting and prior economic and technical review interfaces. Test the impact of the changed checkpoint on Phase 50. Fail closed when evidence is missing or inconsistent. The scheduler and proof rules cannot be altered by the model.
- Do not replace a live model based on these results. Additional evidence would include independent forward observations, fewer unsafe approvals than the active reviewer, no new missed reversals and a review of deferrals by responsibility.

The splits and generator are public and internally authored. They cannot establish general intelligence, independent oversight, economic outcomes or readiness to end staking.
