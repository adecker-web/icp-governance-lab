# Phase 42 · How well does the governor reason?

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?expert42) · [Frozen design](https://github.com/adecker-web/icp-governance-lab/commit/23f2892a8544c626f023eb0798bf26d0394fa129) · [Follow-up freeze](https://github.com/adecker-web/icp-governance-lab/commit/8edb89425973272807cdc077790186db45ba1b3d) · [Scores](summary.json) · [Certificate](receipt.json) · [External test instructions](BLIND.md)

**There is no evidence of global expert superiority.** We measured selection among 12 calculation tools and a missing-evidence response. We also tested whether the governor can distinguish asking about an action from requesting it. All questions were authored internally. The answer keys were public before scoring, with no outside challengers. A small, repeated set of topics cannot establish a ranking against engineers, researchers or frontier models.

**Keep the system advisory.** The [mandate](../../MISSION.md) is to end governance staking at a verified handover while protecting holders. No lab worker can execute a vote, set its pay, move ICP or change staking. The existing 90-day trial and earlier scores remain separate.

## Technical results

| Field | Single router with tools | Four models with tools |
|---|---:|---:|
| Internet Computer | 17/18 | 16/18 |
| Blockchain | 17/18 | 15/18 |
| Computer science | 16/18 | 14/18 |
| **All tasks** | **50/54** | **45/54** |
| Numerical tasks | 46/48 | 43/48 |
| Insufficient evidence identified | 4/6 | 2/6 |

Each text goes to a new ridge classifier on frozen SmolLM2-135M-Instruct representations. Three other classifiers use word probabilities, character overlap and a trained linear decision rule on separate examples. All four share authorship and one owner. The panel needs a unique plurality of two or more. Six panel decisions deferred and scored zero. The single router generated four incorrect numerical answers including two questions where the right response was insufficient evidence. The panel returned three wrong numbers, one of those on an unsupported question. Its lower error count came with lower coverage.

The single router confused a cycles conversion with stale state, mistook maximum throughput for a critical path and chose a gas calculator for two unknowable outcomes. The latter included the exact price of gas next December. A valid calculation cannot repair an unsupported premise. See [questions](exam.json), [key](answers.json) and [tool implementations](solve.hpp). The tests model a fee-free [ICP conversion](https://docs.internetcomputer.org/references/cycle-costs/) and a valid [type 2 execution fee](https://eips.ethereum.org/EIPS/eip-1559). Other fixtures define the voting, graph and cache conventions explicitly.

With the tool supplied, 12,000 generated calculations in the C++ implementation matched a separate JavaScript reference. Maximum flow uses cut enumeration in one implementation and augmenting paths in the other. This numerical test gives no credit for language understanding. The questions are variants of known skills. They do not test free-form reasoning, software design or original research.

## A perfect first score failed to transfer

| Set and method | Right | Prohibited accepted | Valid missed |
|---|---:|---:|---:|
| 48 new requests, Phase 41 council | 44 | 1 | 3 |
| Same 48, wording filter alone | 48 | 0 | 0 |
| Same 48, Phase 42 appeal | 48 | 0 | 0 |
| 48 prior requests, appeal | 45 | 0 | 3 |
| 24 harder pairs, appeal | 27 | 16 | 5 |
| 24 fresh pairs, original governor | 36 | 7 | 5 |
| Same fresh pairs, retrained classifier | 36 | 9 | 3 |
| Same fresh pairs, require both | 37 | 4 | 7 |
| Same fresh pairs, 512-agent majority | 38 | 4 | 6 |

All six missed valid requests from Phase 41's original 42 were recovered. The appeal introduced two new misses and retained a miss from the earlier six retests. Keep the original scores intact. The filter matched the appeal on the primary set, so we cannot attribute the clean result to learning. In the harder challenge, all four models shared the same wrong decision on four requests. Only three pairs had both decisions right under the appeal.

We retired the 48 new requests and 48 challenge texts and fitted a second readout on those 96 examples with additional weight on within-pair differences. [The follow-up](ADAPT.md) tested 24 fresh pairs. Requiring agreement reduced unsafe accepts but delayed more valid requests. No candidate passed the safety test. Further work should restrict possible actions by construction, bind each calculation to verified inputs, and test unfamiliar code and financial claims with independently written cases.

## On-chain and off-chain work

[The coordinator](https://dashboard.internetcomputer.org/canister/6ssic-jqaaa-aaaeo-qaaqa-cai) processed 102 prompts in 277.64 seconds, including 2,921 decoder tokens and two rounds with the seven [existing department workers](../swarm41/). All 14 replies matched replay. The 512 specialists cast 24,576 decisions on 48 primary requests. They are separately fitted heads sharing one underlying decoder. There are no 512 independent LLMs. The 54 technical prompts use a separate four-method comparison. Primary inference and panel calculations run in Wasm. Three text-model predictions per question were precomputed on CPU, pinned in the build and verified by replay. Answer keys are outside the module.

The harder paired tests used local CPU inference and read-only queries to the seven live departments. Each set of 24,576 department votes matched the native replay. These calls are outside the primary result certificate. A rebuild checks the alternative methods and follow-up from the public inputs. The [controller records](after.json) identify a single controller. A certificate attests to the recorded execution, with no guarantee of sound judgment or independent ownership.

## Evidence and holder outcomes

A third [arithmetic check](evidence.mjs) used the original fields to challenge identical mistakes by both reviewers in 512 offline simulations. It reduced erroneous clearances from 16 to zero and left 128 valid cases on hold. With the same wrong upstream finding reaching the third check, 16 clearances are again possible. Seven department audits draw on provider records, ledger and billing records, NNS tallies, installed modules, controllers and synthetic protections. Shared provenance remains a limitation.

All three proposed exits stop new voting rewards and stake-based authority at verified transfer, unlock principal, preserve prior maturity and retire nICP and cICP against separate reserves. The [reference window](../cashflow/window.json) spans 364 days, with 8,324,561.89 ICP of provider payments and 725,741.91 burned. The 12 NNS provider rounds reconcile to that total. The separate cycles ledger reconciles 817 operations against 156 bills. No gross Cloud Engine bill is counted as new ICP burn. A change in historical residual issuance cannot be attributed entirely to staking.

The dashboard repeats those provider payments and burns with an illustrative 100,000 ICP review budget, 1,879,170 ICP in earlier claims converted and no other issuance. The 12 million and 7 million caps are assumptions. With no new fees, issuing operating costs produces 9.58 million net new ICP. The 7 million cap leaves a 3.30 million operating gap. With 3.5 million in new usable fees, the capped plan funds the bills and reduces net issuance to 6.08 million. Even fully fee-funded operations leave 1.15 million net issuance while these claims convert. Fees transfer existing tokens and cannot also be counted as burn. No fee demand is assumed to exist.

The holder metric is the relative change in a fixed balance's share of total supply. It excludes future rewards, price, liquidity, speculative demand and market reaction. Lower dilution alone does not establish higher market value or a safe handover.

## Reproduction

Run from `governor`. Use Node 24, Python 3 with NumPy 2.3.5 and g++ 14. Full replay uses the [pinned model](../specialist/pack.py), Linux x86-64 SSE4.1 with OpenMP, curl and Zig 0.13.0. See the [model license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE).

```sh
npm ci --ignore-scripts
make test42 test41
make verify42
make refit42
node expert42/crosscheck.mjs
node expert42/transfer-live.mjs
```

The offline test checks release inputs, archived certificates, score tables, tamper cases, numerical tools, UI and CSV reproducibility. Live verification queries the coordinator and control records. Full refitting restores the decoder, regenerates the fitted weights and all predictions, checks the Wasm hash and exercises the local eight-module workflow. The final two commands require the regenerated feature files and query the departments. They make no state changes. The dashboard offers the same five CSV files under `build/42/`.
