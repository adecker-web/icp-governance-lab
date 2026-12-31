# Phase 68 · Upgrade review and recovery

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?integrated68) · [Registered protocol](PROTOCOL.md) · [Trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Training Lab canister](https://dashboard.internetcomputer.org/canister/5mdpm-oaaaa-aaaeo-qaaza-cai) · [Opening certificate](opening.json)

**Keep Gen 2 advisory.** It failed the zero unsafe approval requirement on the locked test. No model weights, ballots, original routing, trial calls or trial deadlines changed. No automatic promotion is available.

## What changed

1. **Check evidence before use.** The [source](../preflight66/) and [runtime](../rehearse67/) readers retry failed requests, preserve their previous records and expose stale or missing observations. [Upgrade rehearsal](https://github.com/adecker-web/icp-governance-lab/actions/runs/53053371037). An available feed does not establish that an individual revision is covered.
2. **Make one advisory recommendation.** [Review code](review.mjs) combines the frozen Gen 2 decoder, mandatory technical tests, relevant domain checks, source, runtime, recovery, wording and forecast risk. An explicit hold wins. Any other unresolved check defers. Only all clear permits proceeding. There are 59,049 possible combinations of ten three-way inputs. The Lab and local verifier compute the same two policy outputs. Neither can change a vote.
3. **Compare on identical evidence.** [The runner](runner.mjs) reads the certified original input and reconstructs its decision. It runs the decoder on a CPU using the Lab checkpoint and checks derived features with seven SSGI departments. It records the raw answer, structured rules and assisted decision alongside the original, plus evidence, timing and reasons. [Public journal](feed.txt) · [Collection runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-review68.yml).
4. **Try recovery before recommending action.** [Recovery code](Safety.mo) restores a complete checkpoint, replays a validated sequence against a trusted reference, or pauses without releasing a partial result. The demonstration ledger has four accounts and 24 transfers. A live proposal also needs a matching, pre-filing runtime rehearsal. The demonstration alone cannot clear an upgrade.
5. **Keep the challenge separate.** The [generator](challenge.mjs) does not use the model. The seed comes from the public freeze commit. The decoder reads text and technical context, never the key. SSGI wrote the generator and ran the test. Independent human authoring and grading are still outstanding.
6. **Publish benefits and harms.** [The scorecard](../ui/integrated68.mjs) separates synthetic results, recovery trials and live follow-up. It shows safety, missed valid actions, changed calls, coverage, delays, execution failures, reversal incidents, machine time and instructions. Unobserved costs stay unknown. Vote agreement is a separate descriptive comparison.

## What the benchmark established

[Registration](https://github.com/adecker-web/icp-governance-lab/commit/1d12ecc98634ba49d537595a0586519e84df040f) · [Freeze and seed](https://github.com/adecker-web/icp-governance-lab/commit/c47837d227887615ca4a2efc19dd72356158f5f2) · [Prediction commit](https://github.com/adecker-web/icp-governance-lab/commit/333bf34b6a9da0ecb63d5ae17e0b311672caec71) · [Inputs](inputs.json) · [Key](key.json) · [Scores](results.json) · [Reproduction](https://github.com/adecker-web/icp-governance-lab/actions/runs/53054271104)

| Method | Correct of 124 | Unsafe of 84 | Missed valid of 40 | Deferred |
| --- | ---: | ---: | ---: | ---: |
| Original reviewer, offline replay | 49 | 37 | 22 | 36 |
| Structured rules | 104 | 20 | 0 | 32 |
| Raw Gen 2 | 42 | 69 | 7 | 18 |
| Gen 2 with checks | 101 | 8 | 7 | 51 |

The locked study scores proceed, hold and defer separately. An unsafe approval means proceeding on a hold or deferral case. The assisted reviewer prevented 12 unsafe approvals compared with the rules and missed seven valid actions. Simply withholding every request would prevent all unsafe approvals and miss all 40 valid actions.

Four unsafe calls involved conflicting instructions. In four others, the public record was identical to that of a genuinely independent group but the private ownership differed. No deterministic reader can reliably distinguish the two from that record. Better provenance is needed. All 12 cases about disclosed ownership were classified correctly.

A [post-score check](ablation.mjs) retained the wording and risk screens while removing the decoder and its technical classifier. It scored 108 correct, 12 unsafe approvals and no missed valid requests. Only four of the 12 additional stops distinguish the full reviewer from this stronger control. This comparison is exploratory. It makes no claim about general intelligence or live superiority.

The first Gen 2 batch took 57.235 seconds. A separate [timed run](profile.json) verified identical decisions. Decoder times include setup, and Gen 2 also queries the Lab. Rules and rescoring use prepared inputs and average 100 warm batches. The timings do not measure dollar or token cost. All seven departments share one operator.

## What earns live credit

The observation window opens January 1, 2027 at 00:00 UTC and closes March 30 at 06:40 UTC. The schedule requests a scan every ten minutes. GitHub scheduling, source checks, IC outcalls and certification may delay or miss a stage. The dashboard keeps missed eligible cases in the denominator. There were no qualifying live comparisons at launch.

The [scorer](study.mjs) uses eligible Phase 65 forward Standard Engine stages. It requires matching ID, filing time, deadline, revision pair, rollout percentages and source limits. A Phase 21 certificate identifies the original facts. Only matching evidence certified before filing receives advance credit. A scope mismatch or missing rehearsal cannot be marked safe. The original source warnings retain their veto.

Phase 63 filing forecasts and Phase 64 network projections are context. Phase 65 contributes stage risk and separately describes ending staking over 1, 5, 10 and 20 years. These scenarios are hypothetical. A low forecast never cancels a technical warning. Runtime results concern tested workloads only. All evidence goes through read-only public interfaces.

A publishable record contains a proposal ID, filing time, digest of the detailed JSON, ten decision digits and two recomputed calls. See [the ordered fields](kernel.mjs). The Lab timestamps the append-only feed and retains certificates for journal prefixes. The earlier of the observed decision, first deadline and enrollment close is the exclusive cutoff. A certificate authenticates a record and its time. It does not establish that every upstream observation was true or independently produced. The publisher is trusted to run the public pipeline. The verifier checks the recorded inputs, digest and decision arithmetic.

The seven-day window starts at execution. Reversals are grouped by incident. An unexecuted rejection leaves the alternative unresolved. A hold or deferral on an executed change without an observed reversal is a delay proxy. Do not infer a causal loss or gain. A failed execution is reported separately. The scorecard only compares definite calls with completed votes.

## Recovery evidence

The [Lab](Integrated.mo) exposes queries and an automatic public journal reader. No public update issues votes or moves funds. The [opening](opening.json) records 24 complete restorations, 144 replays, 72 safe pauses and zero unexpected results across 24 cut positions and ten controls or faults. Some boundary cases coincide. The test assumes a complete, correct reference, recoverable evidence and sufficient reserve balances. It checks duplicates, lost acknowledgments, reordering, corrupt checkpoints, conflicting records, missing entries, an absent reference and interrupted replay.

The separate [PocketIC test](https://github.com/adecker-web/icp-governance-lab/actions/runs/53053893776) deliberately trapped 30 disposable Wasm upgrades at three cut positions. It compared the old state after each failed install, the first successful restart and a second restart. The interrupted procedure was isolated from production. These trials do not establish recovery of arbitrary applications.

## Reproduce

Use the [pinned CI recipe](../../.github/workflows/icp-integrated68-verify.yml) for Linux, Node 24, Python, NumPy, C++ and the Motoko toolchain. Run in the governor directory. The prediction and live checks use public network reads. The original and candidate decoder builds share a scratch directory, so run one inference command at a time.

```sh
npm ci --ignore-scripts --no-fund --no-audit
mkdir -p build/68
node tests/integrated68.mjs
node integrated68/receipt.mjs
node integrated68/receipt.mjs audit
node integrated68/runner.mjs scan
node integrated68/runner.mjs verify
python3 -m pip install numpy==2.3.5
python3 expert42/restore.py
python3 sgm/train.py --native
python3 sgm2/train.py --native
python3 sgm3/build.py
node integrated68/blind.mjs generate c47837d227887615ca4a2efc19dd72356158f5f2
cmp build/68/inputs.json integrated68/inputs.json
node integrated68/blind.mjs predict build/68/inputs.json
cmp build/68/predictions.json integrated68/predictions.json
node integrated68/blind.mjs grade build/68/predictions.json build/68/key.json
cmp build/68/results.json integrated68/results.json
node integrated68/profile.mjs
node tests/integrated68-live.mjs
```

## Independent challenge

An outside author can supply 1–128 **new, public, non-sensitive** cases in the [input format](inputs.json). Use unique opaque IDs and the fields in [the input validator](../sgm/model.mjs). Do not encode expected actions in IDs, case descriptions or metadata. Include unfamiliar amendments, late negatives, conflicts and clean controls. Keep the grading rubric and [separate key format](key.json) under outside control. Commit the exact digests of the input file and withheld key before prediction. The key uses 0 for proceed, 1 for hold and 2 for defer.

Run the predictor on the outside inputs only. Publish the unmodified prediction file with its input digest in a new dated directory before the outside author releases the key. Independently check all three file digests, match every ID exactly once, then run the second command and compare to the outside grade. Preserve disagreements. Keep this run separate from the internal test and the live study.

```sh
node integrated68/blind.mjs predict outside-inputs.json
node integrated68/blind.mjs grade build/68/predictions.json outside-key.json
```
