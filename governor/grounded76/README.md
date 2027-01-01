# Phase 76 · From proposal title to code

[Explore the 81 cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?grounded76) · [Protocol](PROTOCOL.md) · [Frozen design](SCORING.md) · [Results](results.json) · [Lab canister](https://dashboard.internetcomputer.org/canister/4uk2p-aaaaa-aaaeo-qaa5a-cai)

**The new reviewer identified 49 of 81 unfamiliar title families correctly. Keyword rules got 50 and Phase 75 got 46.** The registered target was a strict lead over every deterministic comparison and Phase 75. The reviewer missed that target and requested more evidence on all 81 primary cases. Keep the new model advisory. The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) still runs the original reviewer.

## What we learned

Rust evidence helped on this sample. With the same title data and no Rust evidence, the combined method got 45 right. Adding Rust fixed five labels and lost one. Removing Gen 2 features cost one correct answer. Removing the additional feedback improved the score by two. The new data has yet to demonstrate a gain on new wording. The combined reader beat fixed evidence rules by one and the raw learned ranking by five. These small differences do not establish statistical significance.

| Primary comparison | Correct | Accuracy | Phase 76 wins | Losses | Ties |
| --- | ---: | ---: | ---: | ---: | ---: |
| Combined reviewer | 49 | 60.5% | — | — | — |
| Learned ranking alone | 44 | 54.3% | 6 | 1 | 74 |
| Without Rust evidence | 45 | 55.6% | 5 | 1 | 75 |
| Without new feedback | 51 | 63.0% | 2 | 4 | 75 |
| Without Gen 2 features | 48 | 59.3% | 1 | 0 | 80 |
| Phase 75 | 46 | 56.8% | 10 | 7 | 64 |
| Most common development operation | 2 | 2.5% | 49 | 2 | 30 |
| Exact lookup | 0 | 0.0% | 49 | 0 | 32 |
| Nearest words | 29 | 35.8% | 29 | 9 | 43 |
| Keyword rules | 50 | 61.7% | 8 | 9 | 64 |
| Naive Bayes | 39 | 48.1% | 22 | 12 | 47 |
| Rust evidence alone | 20 | 24.7% | 31 | 2 | 48 |
| Fixed evidence rules | 48 | 59.3% | 2 | 1 | 78 |

A win means only the combined reviewer was correct in that pair. Ties include two wrong answers. The majority rule selects the most frequent operation among 217 development examples. Exact lookup abstains on unfamiliar titles. All requests and missing answers stay in the denominator. The correct operation appeared in the first three choices 60 times and in the nine candidates 76 times. The fixed catalog included every primary target.

## What a code match can tell us

The [pinned index](index.json) ties 65 Rust dispatch arms and 71 selected parameter references to 79 operation names. A handler or field overlapped the prediction on 27 primary titles, including 11 with field matches. Only 13 of those 27 predictions were correct. A source line establishes where a symbol appears. An actual change requires inspecting the submitted arguments and the affected state.

- [Proposal 134692](https://dashboard.internetcomputer.org/proposal/134692) concerned removing node operators. The reviewer linked the title to [node_operators_to_remove](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/registry/canister/src/mutations/do_remove_node_operators.rs#L103) and corrected the Phase 75 firewall prediction.
- [Proposal 134423](https://dashboard.internetcomputer.org/proposal/134423) concerned the limit on retained proposals. The words “max” and “per” also occurred in [max_ingress_bytes_per_message](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/registry/canister/src/mutations/do_update_subnet.rs#L272). That weak overlap led the reviewer toward subnet configuration. The version without Rust evidence correctly chose network economics.
- [Proposal 136702](https://dashboard.internetcomputer.org/proposal/136702) concerned minimum dissolve delay. The trained ranking identified network economics. Phase 75 and keyword rules called it a motion. The NNS confirmed the recorded operation directly.
- Both unfamiliar canister settings cases involved controller changes. The reviewer missed both despite the improvement on the older settings examples.

## How the sample changes the result

| Sample | Records | Phase 76 | Phase 75 | Keywords | Fixed evidence | Requests | Misses without request |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| New family representatives | 81 | 49 | 46 | 50 | 48 | 81 | 0 |
| Distinct unfamiliar titles | 337 | 231 | 230 | 227 | 230 | 295 | 1 |
| New titles related to development | 146 | 140 | 139 | 134 | 140 | 104 | 1 |
| Distinct titles in new families | 191 | 91 | 91 | 93 | 90 | 191 | 0 |
| Operations absent from training in the primary group | 5 | 2 | 3 | 0 | 1 | 5 | 0 |
| Familiar titles | 3,967 | 3,953 | 3,950 | 3,942 | 3,953 | 399 | 14 |
| Later copies of unfamiliar titles | 159 | 116 | 105 | 27 | 116 | 82 | 8 |
| All public records | 4,463 | 4,300 | 4,285 | 4,196 | 4,299 | 776 | 23 |

These groups overlap. Only the first row decides the result. Counting familiar and repeated wording yields 96.3% overall accuracy, largely because 3,967 records already had familiar titles. Only 191 distinct titles belonged to families disconnected from all earlier examples. Their earliest representatives supplied the 81 primary cases. Four normalized titles and one primary family had conflicting recorded operations. The [breakdown](diagnosis.json) preserves the counts.

An exploratory split helps explain the outcome. The test contained 50 motions and 31 other operations. Keyword rules recognized 43 motions and seven other operations. Phase 76 recognized 34 motions and 15 other operations. Phase 75 recognized 36 motions and ten other operations. Even always predicting Motion would get 50 here. That observation is retrospective. It is separate from the predeclared majority control.

## Evidence requests and safety

Phase 75 requested evidence for 78 of 81 unfamiliar families. Phase 76 kept those requests and added three. All 32 wrong predictions and all 49 correct predictions triggered requests. There was no evidence of useful selectivity on this group. Across all 4,463 public proposals, 23 incorrect labels triggered no additional request. Thirteen historical NNS upgrades were labeled InstallCode, nine authorization changes were labeled subnet configuration changes and a firewall addition was labeled an update. No classification executed any action.

The [Lean proofs](Gate.lean) cover the abstract evidence check. The [Motoko gate](Guard.mo) compares a supplied reference to the pinned operation, revision, path, Git blob, line range and symbol. This tests reference integrity. A valid link can still be irrelevant. The independent checks always remain necessary.

The [JavaScript audit](audit.mjs) and [Motoko test](../tests/Gate76.mo) each checked all 59,049 ten-signal vectors crossed with eight combinations of earlier request, valid reference and uncertainty. Of 472,392 cases, only the complete all-clear combination could proceed. All 464,200 holds stayed in force. The [audit](safety.json) also covered 1,360 altered references and 30 malformed cases. The live program matched 864 decision checks and 680 source checks. The earlier Phase 74 replay preserved all 225 holds with zero unsafe approvals in 864 complete simulations.

## Training and source audit

The [registration](https://github.com/adecker-web/icp-governance-lab/commit/3bf3e2ca2f3144a4b4bdbab9d9e163ba93e55982) preceded the [model and scoring freeze](https://github.com/adecker-web/icp-governance-lab/commit/3d5363cdac0f40085c91f820c7c9ed582d5c4718). Only then did the downloader retrieve the evaluation window. It mechanically separated titles and answers. The Lab verified the decoder outputs across seven departments. The new [canister](Learner.mo) trained an averaged ranking layer on initialization with no edits to the frozen Gen 2 decoder. It exposes only query methods. All 105 training exercise rankings and all 380 distinct test title rankings matched the local implementation. The [checkpoint](opening.json) binds the program, model and index. The [public prediction commit](https://github.com/adecker-web/icp-governance-lab/commit/b7aada132a16a3279dc880d0adf37f5e2f559b1a) preceded opening the answer file for scoring.

The 118 training titles from the previous phase and 99 directly confirmed feedback examples formed 99 wording families. We kept one exercise per family and operation, preferring verified errors. Of 81 earlier mistakes, 22 became distinct error exercises. All 99 verified examples were available for retrieval, while each fitting exercise excluded its whole family from neighbors. The initial variant with only the original reference examples corrected 73 of those 81 mistakes in [development replay](feedback.json), including the missed node provider in proposal 144508. Fixed rules corrected 74. This replay informed the design and cannot measure generalization.

The [historical archive](https://ic-api.internetcomputer.org/api/v3/proposals?limit=1) covered every ID from 133001 through 139000. The downloader excluded 1,537 neuron-management records. The [direct NNS check](validation.json) returned two of 81 primary records, proposals 136702 and 138999. Both ID, title and operation checks matched. The remaining 79 were unavailable and rely on archive data. The Rust revision postdates the evaluation records. This study tests recognition of unfamiliar language and cannot demonstrate forecasting or the merits of a governance vote.

## Reproduction

Follow the [Phase 75 setup](../retrieval75/README.md) with Node 24, Motoko 2.3.1, Lean 4.19.0 and the decoder dependencies. Run these commands in the governor directory. The full check needs the archive, GitHub and the Lab. It does not deploy anything.

```sh
bash grounded76/verify.sh
# Optional independent availability check against the current NNS
node grounded76/nns.mjs
```

With the prior decoder outputs, test titles, separated key and Phase 76 encodings in the build directory, use `bash grounded76/verify.sh --cached` to repeat the model build, live queries and grading. For saved evidence only, run the following after installing the JavaScript dependencies.

```sh
node tests/grounded76.mjs
node tests/grounded76-ui.mjs
```

Next, test a separate motion classifier before naming an executable action. Use fresh families and evaluate which parameters the title actually supports. Compare with an always-motion control and measure wrong decisions kept at a fixed rate of requests. Preserve the present test as a replay.
