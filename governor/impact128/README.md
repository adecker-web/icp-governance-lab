# Phase 128 · Code changes and payments

[Explore the cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact128) · [Registered plan](../../benchmarks/v9/PROTOCOL.md) · [Reproduce the results](../../benchmarks/v9/) · [Certified Lab](https://dashboard.internetcomputer.org/canister/r2qcd-3aaaa-aaaeo-qabxa-cai) · [Training audit](../risk127/AUDIT.md)

Six upgrades changed the program while keeping the same published service definition. A reviewer who only inspected method signatures would miss both the provider change and a new subnet selection rule. We checked the affected membership and behavior directly. This retrospective analysis leaves the live reviewer and 90-day trial in place.

## A count of 18 hid a replacement

[Proposal #143260](https://dashboard.internetcomputer.org/proposal/143260) listed 18 providers for a temporary 50% reduction. [#143512](https://dashboard.internetcomputer.org/proposal/143512) removed one and added one. The new list took effect at 18:52:14 UTC on August 13, 2026. The first affected payout followed at 12:39:02 UTC on August 14, a gap of 64,008 seconds.

**All 615 observed transfers matched.** We used the [Phase 116 join](../effects116/collect.mjs) to compare 183 fresh daily calculations from June 14 to December 13, six governance payee lists and distinct ledger mint blocks. The observed total was 3,426,858.84299304 ICP. Twelve provider-days outside monthly payee lists stayed out of the estimate. Of 14,133 paid provider-days, 2,601 were reduced, including 1,095 covered by multiple windows. The smallest multiplier applied once.

**What if the old list had stayed?** Keep all other windows, work, performance, membership at settlement and conversion rates fixed. Across August 1 through October 31 the change touches two providers on 92 days each. Their combined difference conceals the size of the individual effects.

| Earlier list minus observed | Lower bound in ICP | Upper bound in ICP |
| --- | ---: | ---: |
| Provider removed by the correction | −18,344.23933052 | −18,344.23933052 |
| Provider added by the correction | +19,172.53058135 | +19,172.53499507 |
| Net | +828.29125083 | +828.29566455 |

| Settlement | Observed mints | Net change in ICP at lower bound | Upper bound |
| --- | ---: | ---: | ---: |
| July | 104 | 0 | 0 |
| August | 103 | +121.98095000 | +121.98160000 |
| September | 102 | +281.49450000 | +281.49600000 |
| October | 101 | +255.91910083 | +255.92046455 |
| November | 102 | +168.89670000 | +168.89760000 |
| December | 103 | 0 | 0 |

Each daily value is truncated after applying the performance and reduction factors. For a reduced value y, the unreduced integer value is either 2y or 2y + 1. For an unreduced y, halving gives floor(y/2). Sum the daily values for each payee, multiply by 100,000,000 and divide by the larger of the monthly quote and the exchange floor, rounding down once. All bounds were below the cap. [Python](audit.py) recomputes from individual affected days, [JavaScript](model.mjs) and [Motoko](Review.mo) use grouped totals and odd-day counts. [Lean](Rules.lean) proves the integer identities and review guard for supplied facts.

The interval covers rounding only. It cannot quantify changes to future performance, membership or market rates. It is a hypothetical difference. The replay found no evidence of mispayment. [Payment inputs](payments.json) include public block heights and the relevant day values, with no payment address or provider name. A public block may still be linkable.

## What the code tests establish

[Six execution records](releases.json) matched the NNS and [release check](releases.mjs), including Node Rewards [#142858](https://dashboard.internetcomputer.org/proposal/142858), #143260, #143512, [#144309](https://dashboard.internetcomputer.org/proposal/144309), [#144953](https://dashboard.internetcomputer.org/proposal/144953) and SNS-Wasm [#143578](https://dashboard.internetcomputer.org/proposal/143578). We matched the compressed programs, embedded revisions, manifests, service files and exported method names on both sides of each upgrade. The proposed programs were never executed. Matching publisher bytes cannot prove a reproducible source build.

We extracted the actual functions and 20 existing tests from [pinned DFINITY files](pins.json). The [harness](fixture.rs) substitutes a calendar, principal equality, a minimal deployment roster, and exact fixed-point arithmetic for the exercised values. These are isolated functions. Full canister state, build dependencies, upgrades and consensus are outside the test.

| Test family | Updated behavior | Earlier behavior restored |
| --- | ---: | ---: |
| Reward rules | 17 of 17 | 15 of 17 |
| Subnet selection | 3 of 3 | 2 of 3 |

[Restoring the old second list and subnet selector](upstream.py) left the count test green. The exact cohort test, consecutive-misses test and rotation test failed. [Test names and results](upstream.json) · [GitHub run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53338302591). The public upstream tests were written outside SSGI. They were known during development. No blind external adjudication is claimed.

## What deployment records cannot tell us

Of ten SNS creation filings in #139001–145778, five were rejected. Two executed before #143578 and three after. The [roster](sns.json) linked all five by proposal ID. The 25 current component routes pointed to the same subnet. We could read 21 current module hashes. Three hashes were unavailable for #140268 and one for #143605. A missing hash alone cannot establish an outage.

The configured list had one subnet. Both choosing the first subnet and rotating by deployment index give that same answer. Historical configuration and list order at launch are unknown. No observed deployment distinguishes the rules or establishes improved load distribution. The dashboard can illustrate what multiple subnets would change.

## Should the reader set review priority?

No. The [frozen reader](score.mjs) used existing four-bit LoRA weights and the original 86 training pairs to recover the published scoring head without interface features. No older challenge example affected fitting. The preceding 5,000 IDs contained 331 install actions. We excluded 224 other targets, one other mode and 13 incompatible templates. We removed one normalized note overlap from 93 eligible cases. The 92 remaining filings cover 46 revisions and 90 distinct prompts. This is a backward transfer test. An excerpt inspired by a real filing is not a newly labeled future outcome.

For each original, pair it with a different real note. Prefer a different target in the same revision, then a different revision of the same target, then the next distinct note. Nineteen main donors shared the target. The stricter test always uses a different revision of the same target. Both sets reuse the same originals. All swaps were generated locally.

| Test and method | Swap ranked higher / lower / tied | Swaps found in 46 reviews | Original notes flagged | Swaps under all tie orders |
| --- | ---: | ---: | ---: | ---: |
| Main, word overlap | 84 / 6 / 2 | 43 | 3 | 43–44 |
| Main, reader | 67 / 25 / 0 | 39 | 7 | 39 |
| Same target, word overlap | 78 / 10 / 4 | 40 | 6 | 39–40 |
| Same target, reader | 55 / 37 / 0 | 31 | 15 | 31 |

Sort all 184 descriptions by descending suspicion, then an input-derived key. For each revision, sum wins minus losses and compare methods. The reader did better on 1 revision, worse on 15 and tied on 30 in the main set. The stricter figures were 2, 23 and 21. These shared sources and synthetic swaps limit generalization.

The [Lab](Lab.mo) exposes five read-only queries. Its [certificate](opening.json) covers the fixed calculations. The Lab and seven existing departments share one controller group. They count as one operator for this check. The next useful test is a sealed set of new behavior claims and later observations supplied by a separate reviewer, including cases where both rules fit the evidence.
