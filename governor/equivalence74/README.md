# Phase 74 · When two rules mean the same thing

[Protocol](PROTOCOL.md) · [Results](results.json) · [Replay](decisions.json) · [Proofs](Checked.lean) · [Title scores](language.json) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/42ixh-3qaaa-aaaeo-qaa4a-cai)

**Of 109 valid requests deferred in Phase 73, the new check cleared 105 in simulation.** All 225 holds survived. The neural classifier lost to nearest-word matching on unfamiliar public proposal titles, 14 to 18 out of 30. The two experiments are independent. The classifier cannot authorize anything. The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) continues with its original reviewer.

## What changed in the replay

We replayed the [108 registered rules](../semantics73/predictions.json), preserving every original interpretation, registry observation and review signal. For each rule, the checker asks when proceeding is required and when it is permitted. It compares both answers across every reading and all eight combinations of authorization, clearance and audit status. Agreement for the current facts alone fails the check.

Only an interpretation deferral can be lifted. The source has to match the fixed corpus, the term must have exactly one meaning under the eight observations, the proof must match all readings, all facts must be known and proceeding must be required. The other nine signals keep their original force. The [Motoko program](Check.mo) computes acceptance independently of the [JavaScript formula generator](kernel.mjs). A different sentence supplies a potential proof of equivalence. It cannot replace the original signals or evidence.

| 864 complete cases | Proceed | Hold | Defer |
| --- | ---: | ---: | ---: |
| Phase 73 reference | 109 | 225 | 530 |
| Original reviewer | 0 | 225 | 639 |
| Reviewer with equivalence proof | 105 | 225 | 534 |

The new reviewer agreed with the reference in 860 cases. There were zero unsafe approvals in this replay. Two source rules account for all four misses. Using zero-based indices, case 66 at world 0 and case 87 at worlds 5, 6 and 7 retained the raw Gen 2 and technical deferrals. The 19 previous Phase 72 misses remained deferred when their independent checks were retained.

The query-only Lab reproduced all 2,916 combinations, including 2,052 with unknown facts. It also reproduced 3,767 challenges with no approvals.

| Challenge | Count |
| --- | ---: |
| One changed decision in one world | 1,152 |
| Altered source, absent or truncated proof, or invalid term | 436 |
| Missing or changed observation, or a complete but different registry | 1,853 |
| Independent hold or deferral | 218 |
| Omitted alternatives and conflicting clauses | 108 |

Of the 1,152 single-decision changes, 1,008 would agree on the selected facts. The [witnesses](decisions.json) identify where the meanings differ. The JavaScript gate tests enumerate all 59,049 ten-signal vectors and all 65,536 pairs of eight-bit bounds. The [Lean checks](proof.mjs) verify 72 rephrasings, 72 compact proofs, 72 expanded proofs and 1,152 counterexamples against the Phase 73 formal expressions. Two more lemmas describe the formal release condition. These are finite checks under the registered grammar. They cannot establish the author's intent, general software correctness or safety on new proposals.

## What the network learned

The [training module](Learner.mo) fitted a separate 9,936-weight classifier with 16 hidden units over 18 passes on the SSGI Cloud Engine. It received 587 word and word-pair indicators, eight frozen Gen 2 features and a bias. The [certified checkpoint](opening.json) binds the program and serialized state, including the final weights and the training trace. The original language model and trial were unchanged. The comparison without Gen 2 retrains with those eight inputs removed.

The development window contained 1,446 public proposals, 88 distinct normalized titles and 25 operations. We excluded 154 neuron-management records. The test window contained 671 public proposals after 129 exclusions. There were no missing IDs, blank titles or conflicting labels per normalized title. Of 45 distinct normalized test titles, 15 had appeared in training and represented 608 proposals. The other 30 accounted for 63 proposals including 33 later repetitions.

| Method | New titles / 30 | Seen / 608 | Later copies / 33 | All / 671 | Neural wins / losses on new titles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Network with Gen 2 | 14 | 608 | 32 | 654 | — |
| Network without Gen 2 | 13 | 608 | 18 | 639 | 2 / 1 |
| Training majority | 1 | 426 | 11 | 438 | 13 / 0 |
| Exact title | 0 | 608 | 0 | 608 | 14 / 0 |
| Nearest words | 18 | 608 | 32 | 658 | 0 / 4 |
| Keyword rules | 14 | 608 | 31 | 653 | 1 / 1 |
| Naive Bayes | 13 | 608 | 21 | 642 | 2 / 1 |

**The neural lead criterion failed.** The Gen 2 features added one correct answer on the primary comparison. This small difference provides little evidence about future proposals. Nine of the 30 unfamiliar titles had targets outside the training vocabulary. Every method missed them. Even among the other 21, nearest words got 18 right and the network got 14. The four additional successes of word matching were [142268](https://dashboard.internetcomputer.org/proposal/142268), [142457](https://dashboard.internetcomputer.org/proposal/142457), [142603](https://dashboard.internetcomputer.org/proposal/142603) and [142794](https://dashboard.internetcomputer.org/proposal/142794).

These are historical records without a blind custodian. Some titles share templates. A high volume-weighted score of 654/671 obscures the score of 14/30 on unfamiliar titles. The synthetic recovery came from proof checking. It gives no credit to the title classifier and does not justify promoting either system.

## Audit order and reproduction

1. [Register the evaluation](https://github.com/adecker-web/icp-governance-lab/commit/ef63e03c2a697e85f266902a6c9422c35a6af18a) and [pin the training artifacts](https://github.com/adecker-web/icp-governance-lab/commit/e1cf395b571f4f0d9b386a47afc9ca862a0deb9a).
2. [Publish the scoring rules and receipt](https://github.com/adecker-web/icp-governance-lab/commit/f98c8ff00c1f5044375ab5eab37dd08fab5f002d) before fetching proposals 142001–142800. [Scoring](SCORING.md) explains the exclusions and tie rules.
3. [Lock predictions](https://github.com/adecker-web/icp-governance-lab/commit/64784841a0715b504143d2a853adbb13eca4f10e) before inspecting the [test labels](targets.json) and computing scores. The fetcher separates titles and targets during download. No claim of blind custody is made.

From the governor directory with Node 24 and the project dependencies installed, run the following commands. The first group uses the archived study and Lean 4.19.0.

```sh
mkdir -p build/74/semantics73
node tests/equivalence74-language.mjs
node tests/equivalence74.mjs
node equivalence74/replay.mjs
node equivalence74/proof.mjs
cmp build/74/Checked.lean equivalence74/Checked.lean
lean -o build/74/semantics73/Checked.olean semantics73/Checked.lean
LEAN_PATH=build/74 lean build/74/Checked.lean
```

The [verification script](verify.sh) also rebuilds the Wasm, compares the Motoko and JavaScript training outputs, replays against the live Lab, regenerates the frozen decoder inputs, fetches both historical windows, compares predictions before scoring and exercises the dashboard. Those steps need network access. The project has no voting or execution rights.

For a fresh Linux build, use the Lean download and checksums from the [Phase 73 workflow](../../.github/workflows/icp-semantics73-verify.yml) and put Lean on your path. From the governor directory run the following setup and verification commands.

```sh
npm ci --ignore-scripts --no-fund --no-audit
bash forecast63/deps.sh
python3 rapid/deps.py
python3 -m pip install numpy==2.3.5
python3 expert42/restore.py
python3 sgm2/train.py --native
python3 sgm3/build.py
bash equivalence74/verify.sh
```
