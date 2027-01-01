# Phase 100 · What should the governor learn next?

[Main results](README.md) · [Supplement plan](POSTTRAIN.md) · [Policy results](posttrain.json) · [Sensitivity](sensitivity.json) · [Timing diagnostic](diagnostic.json) · [Optimization benchmark](steps.json)

**Prioritize verified evidence about related releases when the forecasts disagree.** The strongest offline policy cut historical probability loss but brought back two false alarms at 12 hours. No experimental policy met all requirements. These experiments use known outcomes. The live Lab and the public comparison use only the [registered Phase 100 policy](PROTOCOL.md).

## Where more evidence could change the answer

At the 12-hour check, nine of the 23 releases had already deployed. Among the 14 still waiting, the four estimates agreed on which side of 50% to choose in ten cases. Those ten decisions happened to be correct here. In the other four cases, the estimates straddled 50%.

| Proposal | Range across experts | Phase 100 | Context and disagreement, squared loss | Context and disagreement, binary reward | Outcome |
| --- | ---: | ---: | ---: | ---: | --- |
| [144740](https://dashboard.internetcomputer.org/proposal/144740) | 46.07–61.00% | 51.29% | 58.10% | 60.21% | Deployed |
| [144832](https://dashboard.internetcomputer.org/proposal/144832) | 43.66–54.85% | 48.19% | 51.20% | 53.25% | Inactive |
| [144946](https://dashboard.internetcomputer.org/proposal/144946) | 32.72–53.35% | 39.36% | 46.83% | 50.84% | Inactive |
| [144948](https://dashboard.internetcomputer.org/proposal/144948) | 34.90–57.88% | 42.16% | 53.97% | 56.93% | Deployed |

Phase 100's first forecast overestimated proposals 144832 and 144946. Both dropped below 50% by hour 12. Proposal 144948 also fell below 50%, then deployed after 26.84 hours. Its filing names the version in 144946 as its base. The [filing archive](../forecast87/notes.json) records this relationship. A related version can be deployed alongside its base or instead of it.

The [Lean certificate](Agreement.lean) proves that if all four inputs lie on the same side of a threshold, any nonnegative weighted mean with positive total weight stays on that side after truncation to integer basis points. This is a statement about the unprojected mixture. It cannot guarantee the four estimates are correct. It identifies where reweighting can change a decision.

**Proposed next test.** When predictions disagree, reconstruct the parent, sibling and successor versions known at that instant. Retrieve the filed change, its feature flags and the latest eligible subnet state. Ask separately whether the versions can coexist, whether one supersedes another and whether the record is incomplete. Check every answer against time-stamped evidence. Score the ten agreement cases too. Require accuracy, coverage and bounded extra loss on new families before changing a live forecast. Withhold related versions together during testing.

## Training with verified rewards

The [design](https://github.com/adecker-web/icp-governance-lab/commit/250e4091b337a26b8f06ff74c254957cc62e41e4) fixed five comparisons before training. The [trainer](posttrain.py) regenerates all 129 training examples from 42 earlier releases, checking feature boundaries and labels against the registry replay. Each target has four candidate forecasts. We can evaluate all four rewards exactly, so the trainer computes the expected reward gradient directly. Context consists of elapsed time, release type and whether a related release was absent, waiting or observed. Filtering keeps only checks where estimates straddle 50%. That leaves 12 deadline checks from six releases and 19 next-day checks from 12 releases.

| Policy | Deadline Brier | Next-day Brier | False alarms at 12 h | Misses at 12 h |
| --- | ---: | ---: | ---: | ---: |
| Equal weights | 0.056953 | 0.108002 | 0 | 1 |
| Registered Phase 100 | 0.056960 | 0.107816 | 0 | 1 |
| All checks | 0.057311 | 0.108045 | 0 | 1 |
| Disagreements only | 0.058006 | 0.108091 | 0 | 2 |
| Context, all checks | 0.057292 | 0.108124 | 0 | 1 |
| Context, disagreements, squared loss | 0.052332 | 0.106312 | 1 | 0 |
| Context, disagreements, binary reward | **0.051716** | **0.105288** | 2 | 0 |

The probability scores cover all 94 checks weighted equally by release. The two right columns use only the 14 releases still waiting at 12 hours. Every policy preserved the first deadline probability. All five are experimental forecast selectors. None trains or replaces the language decoder.

The contextual split policy using squared loss reduced deadline and next-day Brier loss by 8.13% and 1.40% relative to Phase 100. Using binary rewards produced reductions of 9.21% and 2.35%. Both policies improved both scores in both historical periods. Both failed the 12-hour decision test. Filtering alone made the aggregate scores worse. An [independent implementation](../tests/bounded100-posttrain.mjs) checked all ten fitted policies and 470 probability pairs using pairwise reward differences.

In a [post-hoc sensitivity check](sensitivity.py) we removed one release's contribution to the contextual split policy with squared loss at a time. Eight of 14 refits beat both references on both targets in both periods. The underlying earlier forecasts stayed fixed. Removing the loss terms does not erase the release from other experts' historical data. Choosing the most favorable deletion would bias the comparison.

## Two other offline checks

- **How quickly could evidence accumulate?** The [96-hour design](diagnostic.mjs) asks only about next-day probability loss. It groups simultaneous starts, skips new starts during an open group and bounds the sum of gains without assuming independence within a group. It used 21 of 23 releases in 12 groups. The illustrative evidence score reached 1.135, well below 20. This asks a different question from the registered combined test. Neither study justifies promotion.
- **Does a larger step help a convex fit?** The [benchmark](steps.py) fits four signed corrections to the simple average with a quadratic penalty. An exact rational solve sets the target. The maximum absolute Hessian row sum supplies a smoothness bound L. Moving from 1/L to 1.5/L to 1.75/L took 933, 619 and 530 gradient steps for the deadline and 1,179, 783 and 670 for the next day. All reached the same coefficient tolerance of 0.00000001. The largest step needed about 43% fewer iterations. This measures iterations only. Signed weights can produce invalid probabilities, so the benchmark does not issue forecasts. The [1.75/L result](https://arxiv.org/abs/2509.08954) concerns the shape of optimization curves for smooth convex objectives. It provides no general language-model learning rate.

## Which training research fits this system?

| Method | Practical decision |
| --- | --- |
| [Filtering](https://arxiv.org/abs/2504.11343), [group-relative rewards](https://arxiv.org/abs/2402.03300) and [reasoning abstractions](https://arxiv.org/abs/2510.02263) | Test a small selector first, as above. A compact description of verified evidence helped only in combination with filtering. A full language-model implementation requires a separate experiment. |
| [Proof checking](https://arxiv.org/abs/2504.21801) and [conditional memory](https://arxiv.org/abs/2601.07372) | Use Lean for explicit invariants and a versioned evidence index for source facts. The Engram paper studies learned lookup embeddings. A searchable archive serves a different purpose. Verify the evidence and assumptions independently of each proof. |
| [Evolution strategies](https://arxiv.org/abs/2509.24372) | Useful for discrete objectives with no derivative. The four-expert problem already permits exact evaluation. A search method can still exploit errors in a reward. |
| [Adaptive drafting](https://hanlab.mit.edu/projects/tlt), [sparse attention](https://subq.ai/introducing-subq), [hybrid networks](https://arxiv.org/abs/2412.06464), [looped layers](https://github.com/huggingface/blog/blob/main/inkling2mini.md) and [8-bit optimizers](https://arxiv.org/abs/2110.02861) | Revisit after measuring a bottleneck in token generation, context length or training memory. The current Lab works on small numeric inputs. GPU or architecture benchmarks cannot predict this service's speed. |
| [Muon](https://arxiv.org/abs/2502.16982), [AutoP](https://arxiv.org/abs/2612.46437) and [optimizer consistency](https://arxiv.org/abs/2605.06654) | For a future decoder experiment, document the original optimizer, measure forgetting on archived tasks and test transfer at the intended scale. No full-model tuning was necessary here. |
| [Matrix multiplication exponent](https://github.com/openai/math/tree/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026) | The preprint concerns asymptotic arithmetic complexity. It supplies no measured speedup for these tiny fits. |

Previous project evidence points the same way. [Phase 52](../reasoning52/) found no change in winning actions after reinforcement on its primary test. In [Phase 75](../retrieval75/) simple keyword rules beat the learned retrieval model. Both [Phase 88](../select88/) decoder updates increased forecast error. These comparisons argue for keeping transparent controls and measuring the incremental benefit of each new component.
