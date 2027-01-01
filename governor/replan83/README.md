# Phase 83 · When should a draft change?

[Try the planner](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?replan83) · [Training Lab](https://dashboard.internetcomputer.org/canister/xwysa-miaaa-aaaeo-qabaq-cai) · [Registration](https://github.com/adecker-web/icp-governance-lab/commit/847d6c171b15a8577446c810381ad49ba2f5e55a) · [Frozen code](https://github.com/adecker-web/icp-governance-lab/commit/59cbd2cd2b6f1d2b0b0d7215da8c09be8a15fc2d) · [Predictions before outcomes](https://github.com/adecker-web/icp-governance-lab/commit/71a5464f5b691f9a2787ade1c463052248b208a1) · [Scores](report.json)

The advisory governor forecasts the next registry change, compares one-step and staged plans and drafts a replacement when an intervening edit leaves work unfinished. **It met the registered decision criteria in simulation. The advantage of the trained language features remains uncertain.** The original reviewer, voting permissions, 90-day trial and forecast ledger are unchanged.

## The new test

The [generator](generate.mjs) used the public code commit to create 1,024 previously unseen synthetic cases. We [published](lock.json) two sets of decisions for each case before using the resulting commit as the seed for the timing and competing edits. The two review intervals share the same event. These are 2,048 evaluations of 1,024 cases. They are not independent observations of live proposals. The generator and its timing distributions were known in advance.

| Policy | Staged plans | Scheduled interruptions | Mean cost |
|---|---:|---:|---:|
| Adaptive | 1,155 | 264 | 11,815.4 |
| Phase 82 | 1,500 | 413 | 12,964.0 |
| Fewest stages | 958 | 245 | 11,941.2 |
| Action frequencies alone | 1,146 | 267 | 11,834.2 |
| Initial head without later feedback | 1,126 | 263 | 11,830.3 |

All five methods covered every case. The adaptive policy cut scheduled interruptions by 149 (36.1%) versus Phase 82. The average cost fell by 8.9% versus Phase 82 and 1.1% versus the shortest valid plan. **The shortest plan still had 19 fewer scheduled interruptions.** At 50,000 points per interruption it also had the lower cost. The choices cross at about 33,565 points. Scores are illustrative preferences, with no currency or measured damage attached.

The ordinary half had 81 scheduled interruptions versus 133 under Phase 82. The higher-pressure half had 183 versus 280. The [supplementary comparison](paired.json) averages the two intervals within each case. Against Phase 82 the adaptive method cost less on 117 cases, tied on 771 and cost more on 136. Avoiding a few expensive stops drove the mean. The estimated paired difference against action frequencies was −18.8 points with an approximate 95% range of −62.4 to +24.8. Against the original head it was −14.9 with a range of −42.8 to +13.0. These descriptive normal approximations rely on independent case draws and apply only to the fixed generator.

## Forecast quality and feedback

Smaller Brier error is better. The target is any further change to the same field within the stated time after a matched write. It can occur even if a one-step draft has already finished.

| Sample | Hours | Adaptive | Action only | Initial head | Always zero |
|---|---:|---:|---:|---:|---:|
| Primary history | 1 | 0.014573 | 0.014213 | 0.014573 | 0.012346 |
| Primary history | 6 | 0.025323 | 0.026379 | 0.025323 | 0.039095 |
| Familiar history | 1 | 0.026996 | 0.029039 | 0.029147 | 0.033333 |
| Familiar history | 6 | 0.030133 | 0.033154 | 0.032401 | 0.057143 |
| Synthetic | 1 | 0.071782 | 0.071484 | 0.094434 | 0.083984 |
| Synthetic | 6 | 0.142094 | 0.140627 | 0.141676 | 0.259766 |

The simple action-rate forecast beat the trained forecast at both synthetic horizons. The later feedback improved both horizons on familiar history, but only the one-hour result on the synthetic sample. The registered success conditions concern planning. They do not establish that the language model predicts better.

## What the six changes do

1. **Prediction.** The [Gen 2 encoder](encode.mjs) maps ten canonical operation descriptions to 128 signed features. A typed operation selects its description. This limits exposure to misleading titles and also discards nuance. The [Lab](Learn.mo) trains two linear outputs per action family at installation. Each output starts at 50%. Use integer basis points, clamp to the unit interval and enforce a six-hour estimate at least as high as the one-hour estimate. The underlying Transformer weights stay frozen.
2. **Planning.** Keep the [Phase 82 candidate set and local checks](../drafts82/). Compare peak share plus the Phase 82 cost per extra review plus a risk charge. For planning use the smaller of 100% and the forecast multiplied by the number of gaps. This is an exposure proxy, not a measured duration distribution. For scoring replace the risk charge with 20,000 points for a scheduled interruption. Test 5,000 and 50,000 with decisions fixed. For a stale request, wait for new evidence. Preserve earlier holds and deferrals. No valid draft confers approval.
3. **Replanning.** [Reconstruct the prefix](Policy.mo) from the selected plan and supplied write versions. Require a newer observation, an unchanged ID dictionary, a changed field, age at most 120 seconds, no competing pending work and affirmative health, capacity, dependency and independent review checks. Stop for a reversal or loss of completed work. The supplied versions and external checks are simulation inputs. No service attests to real completion of a hypothetical stage.
4. **Counterfactuals.** Of the 264 scheduled interruptions, 100 competing operations failed local preconditions on the partial state. Of the other 164, the planner returned 39 replacement drafts, stopped twice for lost work and 123 times for release or target conflicts. Requiring the original predecessor would block all 264 competing attempts. Waiting would postpone all 264. Only the first competing event is modeled. A delayed or blocked event is not evidence of damage.
5. **Learning from errors.** The [training archive](training.json) releases outcomes only after a complete week. Checkpoints cover 1,507, 1,932 and 2,204 examples. An online normalized least-mean-squares update uses the prediction error divided by the lesser of 32 and the previous group count plus two. [JavaScript](head.mjs) updates all weights directly. Motoko accumulates equivalent updates using inner products. No synthetic outcomes enter training. Prospective observations do not retrain the deployed model automatically.
6. **Verification.** [Lean](Rules.lean) proves abstract properties of holds, evidence age, completed work, residual progress and minimum score. The [separate checker](check.mjs) rebuilds eligible choices, verifies the selected minimum and verifies final fields. The deployed Lab [matched](validation.json) 4,139 planning inputs, 167 recovery calls and 63 controls. These checks share definitions of eligible edits and do not prove correctness of the whole network or operational safety.

## Previously studied proposals

Of 487 primary cases, one rollback stayed under review. At both intervals the new policy split six of 486 eligible requests and had no scheduled interruptions. Phase 82 split 55, with five stops at one hour and 17 at six. On the 210 familiar cases, scheduled stops fell from seven to three at one hour and from twelve to two at six. A one-day delay preserved all 28 primary overshoot stops and separate review for the explicit rollback. [Source coverage and limitations](../adaptive81/).

For [145274](https://dashboard.internetcomputer.org/proposal/145274), the simulated first stage expands a subnet from 16 to 18 nodes. A later edit adds six, bringing the total to 24. The revised draft adds only the remaining two to reach 26. It preserves the six intervening additions. This is a counterfactual sequence.

## Prospective log and reproduction

A [separate canister](Lab.mo) reads the Phase 81 snapshot every 90 seconds until the same cutoff, checks public NNS status again and stores at most 256 first forecasts. It skips stale, incomplete, unsupported or conflicting inputs. A missed poll or empty sample cannot earn credit. Later scoring must verify issue time strictly before the actual decision, execution, a matched write and complete follow-up. The [opening receipt](opening.json) has no eligible live forecasts. It certifies the module and log. Query replies are checked independently by recomputation. Only the three [query methods](replan83.did) are exposed.

From the governor directory with the [Phase 77 toolchain](../transitions77/README.md), run the offline tests, paired analysis and UI tests. The input rebuild also needs the Phase 78 registry cache, Gen 2 decoder and network access for the Lab.

```sh
bash replan83/verify.sh --offline
node replan83/audit.mjs
cmp replan83/paired.json build/83/paired.json
node tests/replan83-ui.mjs
bash replan83/verify.sh --inputs
```

The locked generator and outcome seeds are the two commit IDs linked above. The historical replay checks, controls, prospective log and synthetic evaluation have separate denominators.
