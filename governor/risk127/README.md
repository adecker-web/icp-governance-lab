# Phase 127 · Checking release notes

[Explore 33 upgrades](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127) · [Implementation audit](AUDIT.md) · [Protocol](../../benchmarks/v8/PROTOCOL.md) · [Repeat the experiment](../../benchmarks/v8/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/rttj7-niaaa-aaaeo-qabwq-cai)

**Keep the reader advisory.** Given 16 review slots, the reader found 14 of 33 swapped descriptions and flagged two originals. Word overlap found 13 and flagged three. Across all pairs and on the harder same-canister test, word overlap did better. The improvement required for promotion did not materialize.

## Which evidence was available?

We [registered the evaluation](https://github.com/adecker-web/icp-governance-lab/commit/73196b334e79a78de64424bb659879d1d71dbef4) before fitting. This was a retrospective study on public records the team had accessed previously. The split and comparisons were fixed in advance. The feature choices and optimizer were implementation decisions. No outside team supplied sealed challenges.

The [archive projection](collect.py) covers all 6,778 IDs from #139001 through #145778. Of 389 InstallCode filings, 268 targeted other programs and one lacked the required template. We retained 120 regular upgrades for six NNS canisters. The 86 earlier examples included 80 distinct notes and 45 revisions. We excluded overlapping #144971. All 33 later notes were distinct across 19 other revisions. No revision, requested module digest or normalized note crossed the training boundary. Shared code, authors, wording and donors can still link the examples.

[Signed NNS queries](nns.mjs) matched the projected fields for 77 upgrades and the five later motions, including every scored filing. The other 43 earlier upgrades were absent from those queries. Their records come from the archive. [Observations](observations.json) are a dated check. A later query can return fewer records.

We [compared release files](interfaces.py) with the hashes in all 120 requests. Each matched the named module in the publisher's SHA256SUMS. We matched 118 predecessor files as well. Neither #145683 nor #145684 supplied a usable previous source revision. These are publisher checks. The separate [SNS Root source rebuild](../rebuild124/) provides stronger evidence for its own examples.

## What did the reader detect?

For each original we kept the program, commit words and interface changes fixed and substituted another note. We chose 25 donors from a different target at the same revision and eight from the same target at a different revision. Donors can repeat. The harder comparison requires a different revision of the same target, available for 32 cases. The swaps were introduced by the experiment. They say nothing about an author's intent or the truth of a sentence in isolation.

| Main comparison | Swap ranked higher | Original higher | Ties | Score with ½ for ties | Swaps in 16 | Originals in 16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Program checks | 0 | 0 | 33 | 50.0% | 9 | 7 |
| Word overlap | 26 | 4 | 3 | 83.3% | 13 | 3 |
| Reader without interface | 21 | 12 | 0 | 63.6% | 14 | 2 |
| Reader with interface | 21 | 12 | 0 | 63.6% | 14 | 2 |

| Same-canister comparison | Swap ranked higher | Original higher | Ties | Score with ½ for ties | Swaps in 16 | Originals in 16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Program checks | 0 | 0 | 32 | 50.0% | 10 | 6 |
| Word overlap | 24 | 7 | 1 | 76.6% | 12 | 4 |
| Reader without interface | 18 | 14 | 0 | 56.3% | 9 | 7 |
| Reader with interface | 17 | 15 | 0 | 53.1% | 10 | 6 |

We summed paired score differences within each source revision. The full reader beat word overlap in 3 groups, lost in 7 and tied in 9. The program checks cannot distinguish a swap. Their queue placement comes entirely from sorting tied inputs by a fixed 32-bit digest. The digest keys were unique. The underlying scores can tie. Scores rank evidence and have no probability interpretation.

**How much does tie-breaking matter?** In a [follow-up check](../../benchmarks/v8/replay.mjs), 20 notes shared the highest word-overlap risk score, including 17 swaps and three originals. Choosing 16 among those ties could catch **13 to 16** swaps. The registered digest order yielded 13. The reader selected 14 without a tie at the cutoff. Its one-case lead depends on tie order. In the same-canister comparison, every possible ordering gave word overlap 12 or 13 hits, ahead of the reader's 10. This diagnostic was added after scoring and leaves the certified results unchanged.

[Gen 2](../gen51/) supplies 576 hidden values per note. We froze the 30-layer backbone, changed only six output rows and trained rank-four adapters on the earlier target labels. The four-bit output improved from 9 to 10 correct canister names out of 33. The eight-bit output improved from 8 to 10. The action field supplies all 33 directly. A [separate structured suggestion test](claims.mjs) accepts just the source digest and proposed canister name. With the four-bit reader, nine names matched with complete release checks. The other 24 were held. It cannot issue an approval or parse arbitrary policy.

The [ranking head](rank.mjs) fits a regularized linear model to the 86 original and 86 swapped training descriptions. Its inputs include the fraction of note words in the filing's commit list, the four-bit reader's relative target score and, in one variant, interface availability, method-name matches and removal indicators. The parser compares declarations and referenced type definitions. A declaration change can be cosmetic. Interface features provided no improvement on the main test.

## What changed after release?

We checked the two removed method names against both compressed module hashes and the [actual Wasm export lists](exports.json) without instantiating the downloaded modules.

| Filing | Removed method | Interpretation |
| --- | --- | --- |
| [#139001](https://dashboard.internetcomputer.org/proposal/139001) · Node Rewards | `get_node_provider_rewards_calculation` | The new interface includes the plural `get_node_providers_rewards_calculation`. Check clients using the old name. |
| [#145269](https://dashboard.internetcomputer.org/proposal/145269) · Registry | `update_node_operator_config_directly` | The filing explicitly announced the removal. The old entry point disappeared. |

These findings do not establish an outage, lost funds or an unannounced behavior change. The [historical forecast](impact.mjs) estimated whether the published interface file would differ from its predecessor. Before each later filing, we used only prior comparable releases executed before its filing time, excluding the current revision. Counts use one success and one failure as smoothing, with probabilities truncated to four decimal places. Of 31 comparable filings, 10 had different files. Average Brier loss was **0.25954** for pooled history and **0.23146** for the same canister. Smaller is better. These observations overlap and measure file changes. No forecasts were added to the live ledger.

## What should trigger review?

Five [motion rubrics](context.py) check policy intent separately. [#143190](https://dashboard.internetcomputer.org/proposal/143190) names 42 subnets and 612 nodes. [#143662](https://dashboard.internetcomputer.org/proposal/143662) asks for disclosures and protective measures. [#143915](https://dashboard.internetcomputer.org/proposal/143915) lacks an implementation instruction we could verify. [#144151](https://dashboard.internetcomputer.org/proposal/144151) separates three months of withdrawals from twelve months for later claims. [#144944](https://dashboard.internetcomputer.org/proposal/144944) specifies 24 months. These are hand-coded interpretations. A motion alone cannot install a program or execute the requested action.

| Simulated review | Invalid passed / 412 | Valid held / 136 | Passed checks | Deferred | Conflicts |
| --- | ---: | ---: | ---: | ---: | ---: |
| Evidence and rules | 0 | 39 | 97 | 211 | 240 |
| Also require a consistent reading | 0 | 70 | 66 | 242 | 240 |

The [548 checks](gate.mjs) use 16 variants per later upgrade and four per motion. They share templates. Two original upgrades lack predecessor evidence. Other cases deliberately omit support, alter a hash, substitute an old binary, cross an invented budget by one unit or hide a controller. Each private-ownership pair has identical public inputs. The weak reading is a forced stress condition. The 31 additional holds measure that rule under stress, separate from the reader's measured error rate above.

[Lean](Rules.lean) proves that a passing review requires supported facts, uncertainty cannot rescue a contradiction and the assumed reserve limit is preserved. It assumes the supplied predicates are correct. [Motoko](Review.mo) and JavaScript independently calculate queue counts, rounded forecasts and review results from fixed numeric inputs. The [Lab certificate](opening.json) binds the installed code and those results. The [two-of-three signature prototype](attest.mjs) and [structured suggestion test](claims.mjs) run separately offline. The seven SSGI departments and this Lab form one observed controller group. There is no independent quorum in operation.

## Can training recover halfway through a gradient update?

[Training workflow](https://github.com/adecker-web/icp-governance-lab/actions/runs/53334149328) · [Whole epochs](timers.json) · [Split epochs](partial.json) · [Optimizer](partial.hpp)

The simulator trained 2,328 adapter weights for 32 epochs on cached activations. One version commits once per epoch. The other pauses after updating the output factor for example 43, saves the pending gradient, and finishes the first factor on the next timer. Stable memory includes activations, adapter weights, progress and measured work. PocketIC restored split runs at timers 1, 31, 32, 63 and 64. The local harness reinstalled the module after every timer. All four final checkpoints matched their native counterparts byte for byte.

| Output | Timers | Stable bytes used | Peak instructions | Total measured | Peak reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 bit | 32 | 211,956 | 11,170,200 | 357,446,400 | — |
| 4 bit | 64 | 212,236 | 5,883,628 | 372,888,992 | 47.3% |
| 8 bit | 32 | 211,956 | 8,941,080 | 286,114,560 | — |
| 8 bit | 64 | 212,236 | 4,769,068 | 301,557,152 | 46.7% |

Splitting increased measured work by 4.3% and 5.4% respectively. The counter stops before the checkpoint write. Scheduling, installation, restoration and end-to-end elapsed time are outside the comparison. The four-bit backbone runs in a separate native encoding step. These small Wasm trainers have no live deployment. The [billion-parameter capacity test](../scale126/) used host-driven steps.

## Reproduce and challenge

Start with the [v8 instructions](../../benchmarks/v8/). An independent team can [reproduce the Lab](../../CONTRIBUTING.md#verify-a-phase-127-replica) and test fresh descriptions written without access to the paired examples. A credible improvement must outperform word overlap on both ranking and a fixed review budget, repeat on independently authored challenges and survive separate live evaluation.
