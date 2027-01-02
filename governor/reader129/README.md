# Phase 129 · Matching notes to changes

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reader129) · [Registered plan](../../benchmarks/v10/PROTOCOL.md) · [Frozen model and scoring code](https://github.com/adecker-web/icp-governance-lab/commit/938bf2b02817d09963860836d7cca0a5fcb2dc50) · [Replay and outside challenge](../../benchmarks/v10/) · [Certified Lab](https://dashboard.internetcomputer.org/canister/r5rex-wyaaa-aaaeo-qabxq-cai)

**The new reader closed the nine-case gap on the harder NNS test.** It found 40 swapped notes in 46 reviews, tying word overlap. On the main test it still trailed word overlap by two. The separate Git comparison gave it the most correct flags under the fixed ordering. That advantage disappeared under some other ways of ordering tied scores. Both registered advancement criteria failed. The reader remains advisory.

## What changed

The previous reader guessed the canister named by a note. When both descriptions concerned the same canister, the guess could be misleading. On the 92 harder Phase 128 examples it reversed 30 correct word rankings and repaired four errors.

We trained a model to compare a description with evidence about a specific change. The [text matcher](match.mjs) learns from 12 inputs including word coverage, uncommon terms, shared roots, character sequences and an intercept. The hybrid adds cosine similarity and 576 learned products of centered representation coordinates. Each side is encoded separately by the frozen 30-layer Gen 2 decoder. We keep the first 184 characters of each side in its prompt, scale each vector to signed eight-bit values and center using training data alone. The language model’s base weights stay fixed.

The [training kernel](kernel.cpp) penalizes both incorrect order within a pair and mistakes on individual labels. It takes 120 full-batch steps per fit. Native C++, Wasm and JavaScript produced identical serialized coefficients across both tasks, 2,404 bytes per domain for the two fitted methods combined. The Wasm trainer was 2,112 bytes locally. [Training CI](https://github.com/adecker-web/icp-governance-lab/actions/runs/53341983131) rechecked the Git source and all weights. Training and activation extraction run off the live canister. The Lab checks fixed scores, review counts, bounds, outcomes and the decision rule.

## Separate test on upstream changes

We used [DFINITY’s first-parent history](https://github.com/dfinity/ic/commit/a6ee4ba03e550b6aed63906ee095395bf2d998fc). First-parent position defines earlier and later. We compared normalized subject excerpts with the words in changed Rust file paths. We never executed upstream code. The actual paths give a verifiable pairing independent of our matcher. We generated alternative pairs by borrowing the next different subject in the same area.

| Retained or excluded | Earlier training segment | Later test segment |
| --- | ---: | ---: |
| Retained | 130 | 87 |
| No relevant Rust paths | 1,379 | 1,771 |
| Multiple selected areas | 48 | 57 |
| Repeated path vocabulary | 36 | 78 |
| Empty path vocabulary | 2 | 7 |
| Short or repeated subject | 4 | 0 |
| Total | 1,599 | 2,000 |

We omitted one oldest boundary commit from the 3,600. Deduplication favors earlier changes. Each held-out area had at least three candidates. Neither the normalization nor the separate test split excludes related code or exposure during base-model pretraining. We saw directory counts before registration. The [algorithm and learned weights](https://github.com/adecker-web/icp-governance-lab/commit/938bf2b02817d09963860836d7cca0a5fcb2dc50) were frozen before challenge scoring.

| Git method | Wins / losses / ties | Swaps in 43 reviews | Originals flagged | Possible swaps across all tie orders | First choice | Mean reciprocal rank |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Word overlap | 41 / 7 / 39 | 23 | 20 | 0–43 | 23 / 87 | 0.4132 |
| Trained text matcher | 53 / 17 / 17 | 28 | 15 | 18–38 | 27 / 87 | 0.4709 |
| Text + language model | 66 / 21 / 0 | 30 | 13 | 30–30 | 28 / 87 | 0.4531 |

A win means the borrowed description received a higher suspicion score. We sort all descriptions before inspecting the highest quarter, rounded down. An input digest orders equal scores. The ranges allow all permutations of ties at the cutoff. The first-choice test asks the method to find the original from the entire area. Pool sizes range from 3 to 38. We also average the reciprocal of the correct rank, truncating individual reciprocals to millionths. The trained text matcher had the best average rank by that measure.

| Area | Changes | Hybrid wins / losses | Better / worse pair ordering than trained text | Hybrid first choices |
| --- | ---: | ---: | ---: | ---: |
| NNS | 17 | 17 / 0 | 7 / 0 | 7 |
| SNS | 13 | 9 / 4 | 4 / 1 | 3 |
| Nervous system | 6 | 3 / 3 | 0 / 2 | 2 |
| Registry | 38 | 27 / 11 | 3 / 5 | 10 |
| Node rewards | 3 | 1 / 2 | 1 / 1 | 1 |
| Ledger suite | 10 | 9 / 1 | 1 / 0 | 5 |

The hybrid improved the pair ordering on 16 changes, worsened it on nine and tied the trained text matcher on 62. A move between a tie and a decisive outcome counts as a change. It won all 17 two-way NNS comparisons but picked only seven originals from that entire pool. This distinction matters when many plausible descriptions exist. Common repositories, repeated authors and small samples limit generalization. No outside reviewer submitted a sealed challenge.

## Regression on known NNS notes

We trained separate weights on the same 86 Phase 127 examples, using 152 original-and-donor training pairs. The Git fit used 130 pairs. The 92 NNS filings below influenced the design. Each of two comparisons uses the same originals and the same 46-place budget as [Phase 128](../impact128/). The main donor rule prefers another canister in the same revision. The harder rule always uses another revision of the same canister.

| Set and method | Wins / losses / ties | Swaps found | Original notes flagged | Possible swaps |
| --- | ---: | ---: | ---: | ---: |
| Main · word overlap | 84 / 6 / 2 | 43 | 3 | 43–44 |
| Main · trained text | 89 / 3 / 0 | 44 | 2 | 44 |
| Main · hybrid | 82 / 10 / 0 | 41 | 5 | 41 |
| Main · previous reader | 67 / 25 / 0 | 39 | 7 | 39 |
| Harder · word overlap | 78 / 10 / 4 | 40 | 6 | 39–40 |
| Harder · trained text | 83 / 9 / 0 | 40 | 6 | 40 |
| Harder · hybrid | 83 / 9 / 0 | 40 | 6 | 40 |
| Harder · previous reader | 55 / 37 / 0 | 31 | 15 | 31 |

Across the 46 revisions, compare the sum of pair wins minus losses. Against the previous reader the hybrid did better on 15 revisions, worse on three and tied on 28 for the main test. On the harder test the counts were 24, one and 21. The hybrid lost the main queue comparison with word overlap, so the regression criterion failed.

## Did another version arrive within 14 days?

Of **173** fully observable cases, **109** had a different module hash executed on the same target within 14 days. A later install can be a planned release. The endpoint says nothing about a regression, rollback, harm or the quality of a vote.

We read all 11,778 archive IDs from #134001 through #145778. Of 228 installs on the six selected canisters, 15 lacked usable notes, seven did not execute, one window was incomplete, and 32 had fewer than five prior closed outcomes for the target. The cutoff was December 28, 2026 at 23:52:05 UTC. All installs remained eligible as later events, including those without usable descriptions. The direct NNS query returned 82 of the 228 and all 82 matched, including 75 of the scored cases. The other 146 rely on the public archive. [Direct comparison](observed-nns.json) is a separate availability check, outside the Lab certificate.

At filing, conditional on eventual execution, we used only prior 14-day windows that had already closed and excluded the current revision. We used one added positive and one added negative per group and truncated probabilities to four decimal places. The [time-order test](../../benchmarks/v10/replay.mjs) recomputes the estimates after hiding subsequent executions.

| History used | Mean squared probability error, lower is better |
| --- | ---: |
| All six programs | 0.23360 |
| Same canister | **0.18504** |
| Same canister and similar word coverage | 0.18957 |

The text split at one quarter coverage did not help. We kept the newly fitted readers out of the historical forecast because training used later information. This exercise added no forecasts to the live ledger.

## Decision and limits

Neither registered criterion passed. The [outside challenge procedure](../../benchmarks/v10/) can bind a private answer sheet before predictions and check for later changes. Its local tests verify the procedure only. The seven departments and this Lab still form one controller group. The next useful evidence is independently selected, newly authored descriptions paired with actual code behavior, especially similar changes on one canister. No change to live voting authority is warranted.
