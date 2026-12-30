# Phase 15 · Evaluation design

The output adapter learns three decisions from 216 synthetic lessons. The first identifies the final two state-changing operations before an upgrade. The second orders computation, inter-canister calls and memory activity. The third chooses intensity. The decoder and Phase 14 outputs stay frozen.

Both Phase 15 orders prepare all three fields, run one stress operation, upgrade at step five, complete the remaining two stress operations and repeat Record and Timer. The fixed control uses Store → Timer → Record and Compute → Call → Touch. The AI can change both permutations. Size is matched within each phase. Phase 14 retains its original generator and its own fixed comparator.

1. Recheck the three known losses and an unchanged app on the same 13 historical inputs. Both Phase 15 orders should cover all three. This checks the guardrail.
2. Use 18 separate briefs, three per ordered pair of distinct state writes. Fit on generated lessons only. A local toy app forgets the last affected field at upgrade only if the last two explicit state operations match the assigned ordered pair. Initial fixture setup is excluded. Compare the four orders on each case and on unchanged copies. Use three identical repetitions per order and require the expected baseline. No fitting or threshold selection uses these scores.
3. Replay the 13 historical version pairs and 58 rollout stages using the unchanged public application. Preserve all eight prior methods. The ninth starts at the Phase 12 probability and adds four percentage points once for a change among the same six checks or in the new generated sequence. Do not carry a Phase 14 sequence flag into this forecast. Require timely receipts for all nine methods.
4. Exclude all synthetic and historical examples from prospective scoring. These synthetic briefs describe dependencies more explicitly than typical release notes. Results on them cannot establish an advantage on previously unknown ICP regressions.
