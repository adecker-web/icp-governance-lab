# Phase 122 · Same title, different actions

[Compare the filings](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?blind122) · [Benchmark](../../benchmarks/v3/) · [Results](results.json) · [Certificate](opening.json) · [Independent reproduction](../../CONTRIBUTING.md#verify-a-phase-122-replica)

**Keep the revised rules as the research reference.** On the second set of 893 filings they identified 811 actions correctly, deferred 82 and made zero incorrect assertions. Adding learned memory lost 32 correct answers and introduced one wrong answer. The reader remains advisory. This experiment did not train the base Transformer, change the trial or vote.

## Two counterexamples anyone can check

| Identical proposal title | First filing | Second filing |
| --- | --- | --- |
| Register Known Neuron: Motoko News | [#137001](https://dashboard.internetcomputer.org/proposal/137001) recorded a motion. The NNS adopted it. | [#137083](https://dashboard.internetcomputer.org/proposal/137083) proposed the registration itself. The NNS rejected it. |
| Proposal to modify firewall rules | [#134921](https://dashboard.internetcomputer.org/proposal/134921) used UpdateFirewallRules. | [#138846](https://dashboard.internetcomputer.org/proposal/138846) used AddFirewallRules. |

One title-only function has to return the same answer for both members of each pair. It therefore misses at least two of these four actions if deferral counts as a miss. Across 3,036 source records, 2,356 distinct raw titles gave two such conflicting groups. Normalizing IDs, numbers and punctuation produced 353 word patterns, four conflicts and at least five misses. These are lower bounds on this fixed collection. They put no limit on a reviewer with richer evidence.

The [archived statuses](outcomes.json) are supplementary context checked after scoring. The tests use the filed action or function as the reference. No status, tally, proposer, timestamp or outcome enters prediction. The [evidence check](evidence.mjs) requires the right filing ID, entire title, action and function from the pinned archive. It rejected 10,332 missing or changed source variants. That check uses the same record as the answer key. It cannot count as independent predictive accuracy.

## What we learned

| First window · 829 filings | Correct | Wrong | Deferred | Correct on new wording (288) |
| --- | ---: | ---: | ---: | ---: |
| Title rules | 737 | 1 | 91 | 200 |
| Initial reader | 713 | 9 | 107 | 206 |
| Corrected reader | 713 | 9 | 107 | 206 |
| Rules with learned fallback | 750 | 10 | 69 | 209 |

The reader used 847 training titles. It scored unique words and adjacent pairs with integer Dice similarity. The first 217 development records supplied 44 missed cases and 36 additional labeled examples after removing duplicates. The final 250 selected a minimum score of 75 and a 40-point lead over the next action for the fallback. Both thresholds came from development. The [first protocol](../../benchmarks/v3/PROTOCOL.md) required more correct answers without adding errors. The fallback added 13 matches and nine wrong HostOS guesses. It failed. The initial and corrected readers tied.

| Second window · 893 filings | Correct | Wrong | Deferred | Correct on new wording (116) |
| --- | ---: | ---: | ---: | ---: |
| Original title rules | 739 | 0 | 154 | 40 |
| Original rules with first fallback | 756 | 10 | 127 | 40 |
| Revised rules | 811 | 0 | 82 | 37 |
| Revised rules with learned memory | 779 | 1 | 113 | 37 |

The [revision](revision.mjs) separates GuestOS from HostOS and defers the known-neuron pattern. It also handles common subnet changes. The learned addition can reuse an earlier template only if all earlier examples agree. Conflicts force deferral. The one false assertion was #138846. Its exact title had previously described a different firewall action. Improving the total did not improve the unfamiliar subset. Revised rules gave up three correct readings on that subset. Of the 82 revised-rule deferrals, 55 were motions.

The windows contain different proposals, so compare methods within each window. Repeated templates make the individual filings correlated. The [second protocol](../../benchmarks/v3/REPLICATION.md) preserves the original result. The 385 old Phase 121 cases now replay exactly after nine supervised synonym repairs. They are training examples. The 420 additional malformed inputs still defer. No comparison here transfers the old 96.4% field-check score to this action-identification task.

## Reproduce and challenge

From the repository root, `make bench` replays the three editions without network access. For the full build on Linux x86-64, install Node 24, Python 3.12, Lean 4.19.0, curl and tar. Run from `governor/`.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
bash forecast63/deps.sh
python3 rapid/deps.py
bash blind122/verify.sh
~~~

The [workflow](../../.github/workflows/icp-blind122.yml) pins the Lean archive. The default check works offline after setup. Append `--lab` for live queries to `riwv2-xqaaa-aaaeo-qabua-cai` or `--live` to also refetch all four public windows, check the two pairs and inspect controller overlap. The [peer check](peer.mjs) supports an independently deployed copy. At release this Lab and the seven SSGI departments shared one controller group. No independent reviewer is claimed.

The [JavaScript reader](reader.mjs) computes title patterns and nearest scores offline. [Motoko](Review.mo) selects the fallback thresholds, applies the competing decision rules to encoded inputs and grades them only after inference. [Python](audit.py) independently recomputes novelty, memory membership, collision bounds and all 32 score rows from the public predictions. It does not train a second reader. [Lean](Rules.lean) checks eleven properties of the abstract selection, agreement and identical-title arguments. The proofs assume the input encoding is correct. [The certificate](api.mjs) binds the Lab module and its experimental record. It does not attest to the Dashboard archive or the quality of a governance decision.

To interpret [results.json](results.json), each score row gives title group, method, total, correct, wrong and deferred. Per-filing rows contain ID, novel pattern flag, novel literal flag, four predictions, reference and final suggestion matching the reference. Zero means defer and −1 marks an unseen reference class. The class lists are in the two prediction files. A field match never grants voting power.

The next challenge is to verify changed parameters and their consequences against an independent source. Priority cases include unfamiliar motions, conflicting intent, unavailable payloads and third-party replication.
