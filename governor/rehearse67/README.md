# Phase 67 · Upgrade rehearsals

[Live Lab](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rehearse67) · [Study plan and amendment](PROTOCOL.md) · [All comparisons](pairs.csv) · [IC receipt](opening.json) · [Measured transcripts](archive.json) · [Future scores](reports/scores.csv)

**Can we reproduce a source warning and keep the latest application state through rollback?** The SSGI Training Lab compares both outcomes independently of the advisory reviewer. A read-only, isolated Linux runner executes DFINITY's version-specific PocketIC binaries. The Lab checks the reported results, simulates journal recovery and certifies its record on the Internet Computer. The study never writes to a live application, casts a vote or changes the original 90-day trial.

## Opening results

The [current candidate](https://github.com/dfinity/ic/commit/539df96322afb38c06bcb03f59ebeecb3c682884) and [reference](https://github.com/dfinity/ic/commit/9d7a33f0c51d4e5a6d2cc6832e20944fd85abc24) accepted both applications. The candidate passed the same recovery and Phase 65 calculation checks as the reference. All three opening source observations have separate runtime results certified at **21:55:16 UTC on December 31, 2026**. These are prospective inputs. No future vote or reversal was known from this exercise.

| Workload | November reference | November candidate | Current candidate |
|---|---|---|---|
| Small journal upgrade | Installed | Installed | Installed |
| Journal with 2,048 total exports | Installed | Rejected | Installed |
| Latest state returned to version 1 | 190 of 190 | 190 of 190 | 190 of 190 |
| Checkpoint alone | 128 of 190 | 128 of 190 | 128 of 190 |
| Checkpoint and complete replay | 190 of 190 | 190 of 190 | 190 of 190 |

[5c2c0c5b](https://github.com/dfinity/ic/commit/5c2c0c5bc886df2c297c9340e9586bdfd122c323) accepted the library. [f80a8c35](https://github.com/dfinity/ic/commit/f80a8c35b50d6b155be5ba3a8803f68162d5c52a) rejected it on both repetitions. After rejection, the old application remained in place and completed the writes. That one pair corresponds to stages [144962](https://dashboard.internetcomputer.org/proposal/144962) and [144973](https://dashboard.internetcomputer.org/proposal/144973) reversed by [144987](https://dashboard.internetcomputer.org/proposal/144987). This reproduces the known 2,048-export incompatibility as an executable test. It cannot establish the cause of the reversal. No additional historical pair produced a warning. The [earlier source checks](../preflight66/) already identified this pair.

The corrected run covers 13 historical pairs spanning 58 rollout stages, plus three opening comparisons, on 17 distinct PocketIC builds. Each of 16 pairs ran twice on two runtimes with two application sizes, for **128 application comparisons**. A second independent run matched the entire archive byte for byte. These repeated checks share applications and revisions, so they are not independent estimates of future failure probability.

## Recovery experiment

The [C++ journal](journal.cpp) holds the seven output bytes from each of 190 public [Gen 2 review examples](../gen51/outputs.json) in file order. These are copies of archived outputs. The [production Phase 65 module](../impact65/Impact.mo) is separately rebuilt, checked against its deployed Wasm digest and queried on its public rollout, permanent staking exit and source examples. This exercise leaves the Gen 2 weights unchanged.

1. On the reference, write 128 records into version 1 and save the portable stable memory. Initialize each test application from those same bytes. The small version 2 build exports four symbols. Its library variant exports 2,048 symbols, including three IC endpoints. The remaining symbols include ordinary library functions.
2. Test installation and byte retention. Append the remaining 62 records on whichever version remained available. The runner treats an explicit 2,048-export rejection separately from an infrastructure or unrelated error.
3. Import the latest stable memory into a clean version 1 application on the original runtime. Compare the entire stable image and the queried record sequence. Independently take a real PocketIC snapshot at 128 records, complete the writes, restore the snapshot and replay the tail. Every corrected branch returned all 190 records, in order, through both recovery paths.
4. Remove a write and change a byte in separate controls. The [verifier](kernel.mjs) detected all 32 omissions and all 32 content changes. A record count alone missed the content changes. On the dashboard, try **Checkpoint only**, then **Full replay** and **Alter one byte**. The independent Lab simulation compares actual bytes of the selected prefix with the public reference.

The [first experiment](https://github.com/adecker-web/icp-governance-lab/actions/runs/53043658368) reused a recovery destination. In every first return the reference read 128 records, making the remaining comparisons ambiguous. We withheld all 16 pairs. The [initial measurements](initial.json) and [amendment](PROTOCOL.md) are public. The [corrected run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53043995942) used separate clean destinations and also measured the overwrite diagnostic independently. The diagnostic returned 190 records immediately in all 128 cases. This isolates the comparison from earlier branches. The cause of the original order dependence remains unresolved. The [repeat](https://github.com/adecker-web/icp-governance-lab/actions/runs/53044412724) verified the archived measurements.

## Evidence and timing

The [runner](execute.mjs) obtains the exact x86-64 Linux build for each revision and checks its compressed SHA-256 digest. The [pins](pins.json) cover all opening binaries. Each transcript has two runs, two runtime arms per run, then two deliberately different controls. Each arm records a Phase 65 result digest and small and library branches. Journal observations index the transcript's `seen` table of record counts and ordered byte digests.

Each branch records the initial state, installation result, remaining version, preserved state, acknowledged count, latest state, returned state, restored checkpoint, replay count, replayed state, state before restoration, full-image equality, immediate and delayed in-place reads and in-place image equality. The final three observations are diagnostics. [JavaScript](kernel.mjs) recomputes the expected digests. [Motoko](Rules.mo) independently applies the verdict rules to the 36 checks. Disagreeing repetitions, failed reference controls and missing results receive no advance credit. The [Lean proofs](Recovery.lean) cover 10 statements about list order, missing or changed content, counts and time. Their assumptions do not establish correctness of the implementations or the behavior of a production subnet.

The [queue](../../.github/workflows/icp-rehearse67-pairs.yml) looks for newly certified Phase 66 revisions about every 20 minutes through the existing trial window. It prioritizes release candidates, checks the source and published binary digest, and runs at most one new pair per invocation. A separate publisher validates the transcript and appends the public [index](feed.txt) and result. A missing binary, busy queue, failed run or unavailable source can delay coverage. No substitute build is allowed.

[Lab canister](Rehearse.mo) `5faeq-yiaaa-aaaeo-qaayq-cai` checks this fixed index about every ten minutes. It requires the existing prefix, rejects duplicate targets and checks all grades. It preserves IC certificates over its growing journal. The browser verifies module identity, journal content, prefixes, timestamps and the exact earlier Phase 66 revision. The IC certificate establishes what the Lab recorded and when. Runner execution and the upstream releases remain independently reproducible external evidence. The native binaries run on Linux, outside the canister. External queries can fail. A failed check never counts as an application pass. The journal admits at most 192 runtime pairs.

The [scorecard](ledger.mjs) requires the test certificate to be strictly earlier than filing. Elections require the full target revision. Rollouts additionally require the exact starting revision. Phase 65 supplies the seven-day outcome and its exclusions for January 1 at 00:00 UTC through March 30, 2027 at 06:40 UTC, exclusive. Coverage may fall as the reference ages. The [publisher](../../.github/workflows/icp-rehearse67-reports.yml) archives the actual observation time at each eligible trial checkpoint. Prior snapshots remain available. The [review integration](run.mjs) adds evidence only after matching the existing review. Neither live evidence nor historical results alter the recommendation.

## Reproduction

Run from `governor/` with Node 24. The first test checks archived evidence. The following commands read the public Lab. Use a dashboard evidence download in place of `build/67/latest.json` to verify an exported snapshot offline.

```sh
npm ci --ignore-scripts
make -f rehearse67/Makefile test67
node rehearse67/receipt.mjs live
node rehearse67/receipt.mjs verify build/67/latest.json
node rehearse67/receipt.mjs lab
```

For a full build, use the [verification toolchain](../../.github/workflows/icp-rehearse67-verify.yml) with Lean 4.19.0, Zig 0.14.1 and Motoko 2.3.1. The [native replay](../../.github/workflows/icp-rehearse67-replay.yml) needs Linux x86-64 and local sockets. It downloads DFINITY binaries and compares the entire transcript archive. Run the optional browser test with Playwright installed.

```sh
bash forecast63/deps.sh
make -f rehearse67/Makefile verify67
node rehearse67/replay.mjs
node gen51/fixtures.mjs
node tests/rehearse67-live.mjs
python3 tests/rehearse67-live.py --online
```
