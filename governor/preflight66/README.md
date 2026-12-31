# Phase 66 · Before the vote

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?preflight66) · [Study plan](PROTOCOL.md) · [Opening evidence](opening.json) · [Source records](reports/records.csv) · [Rollout coverage](reports/coverage.csv) · [Scores](reports/scores.csv) · [Historical cases](replay.csv)

**Can the Lab spot an incompatible change before a governance proposal arrives?** Phase 66 starts with six execution limits in [the IC embedder configuration](https://github.com/dfinity/ic/blob/539df96322afb38c06bcb03f59ebeecb3c682884/rs/config/src/embedders.rs). It records evidence even when a release never reaches a vote. A source change, a release candidate and a release tag can all refer to the same configuration. Three records therefore need not represent three independent events.

The SSGI Training Lab [observer](Preflight.mo) at `5cbce-vqaaa-aaaeo-qaaya-cai` opened on December 31, 2026 at 21:20:47 UTC. The Internet Computer certified the first three records together at 21:21:29 UTC. The records produced 42 numeric boundary checks and no reference conflicts. Two records, including [candidate 539df96322](https://github.com/dfinity/ic/commit/539df96322afb38c06bcb03f59ebeecb3c682884), explicitly limit total exports to 6,000. The 2,048-export reference fits. The third record has no matching declaration. This is an opening observation. Prospective accuracy remains unknown.

## How the checks work

1. A timer samples recent [configuration changes](https://github.com/dfinity/ic/commits/master/rs/config/src/embedders.rs), candidate branches and release tags about every 15 minutes. The [reader](Source.mo) resolves a full commit, reads that exact file and records its digest. Only fixed public sources are allowed. No upstream software runs.
2. The frozen [Gen 2 decoder](../gen51/) supplies 576 features per prompt to [order the six tests](prepare.py). Every test runs. This phase adds an advisory module and leaves the trained weights unchanged. The reference is [9d7a33f0c5](https://github.com/dfinity/ic/commit/9d7a33f0c51d4e5a6d2cc6832e20944fd85abc24), the most recent completed Standard Engine rollout in the design sample.
3. [Motoko](Checks.mo) and [JavaScript](kernel.mjs) independently calculate whether counts one below, at and one above each declared cap fit. The expected rejection just above the cap is a control. A reference conflict occurs if a previously permitted reference count exceeds the new cap, or if the first explicit total-export limit excludes 2,048 exports. A missing declaration leaves the behavior unknown. Two known limits with a reduction permit a second check. The smallest count newly excluded is the lower limit plus one. Lean verifies [12 mathematical statements](Bounds.lean) under the numeric and timing assumptions. The build compares 232 pairs of executable test results.
4. The [Lab module inventory](packages.json) adds three independent metadata counts for each of 16 SSGI binaries. These comparisons cover exported methods, total exports and method name bytes. They never execute a binary. A reference conflict can occur even when every measured Lab binary fits.
5. The observer appends the settings, checks and time to its public journal and obtains an IC certificate for the growing record. The [reader](api.mjs) verifies the deployed module, recomputes all results and checks certified prefixes. The [review integration](run.mjs) attaches evidence to an open Phase 65 match only when revisions, starting state, candidate settings and timing agree. The original reviewer, trial, authority and both forecast ledgers remain unchanged. There are no ballot or deployment methods.

| Setting | Reference count |
|---|---:|
| Globals | 1,000 |
| Functions | 50,000 |
| Custom sections | 16 |
| Exported functions | 1,000 |
| All exported symbols | 2,048 |
| Exported method name bytes | 20,000 |

## A historical opportunity

The [November 16 change](https://github.com/dfinity/ic/commit/5b2745a5a668fd76873a16662e4007eb170df735) has a Git timestamp **99 hours, 30 minutes and 25 seconds** before the filing of [election 144946](https://dashboard.internetcomputer.org/proposal/144946). The two revisions have byte-identical embedder configuration files. [Election 144948](https://dashboard.internetcomputer.org/proposal/144948) retained the 1,100-export limit in a different file revision. The [linked evidence](example.json) distinguishes the three commits. A Git timestamp cannot establish when the Lab could first have seen the file. Phase 66 had no observer then. No advance warning is credited.

Rollouts [144962](https://dashboard.internetcomputer.org/proposal/144962) and [144973](https://dashboard.internetcomputer.org/proposal/144973) reached decisions in 210 and 220 seconds. [144987](https://dashboard.internetcomputer.org/proposal/144987) reversed both stages. In the [replay](replay.json), 846 arithmetic checks across 58 stages and 13 release revisions flagged both stages with zero false alarms. This was one known incident that informed the existing reference check. The replay includes repeated settings. No historical pair supplied a reduction between two known positive caps. This evidence establishes neither the cause of the reversal nor a predictive advantage.

## Measuring advance coverage

Enrollment runs from January 1, 2027 at 00:00 UTC through March 30 at 06:40 UTC, excluding the end. The [scorecard](ledger.mjs) counts the earliest IC certificate for the full target revision only if it predates filing by at least one whole timestamp second. Matching file contents alone earn no credit. A separately queried [NNS election](election.mjs) can establish earlier coverage for a release. Election records never supply a reversal label. Unresolved targets remain unverified.

The rollout comparison uses the [Phase 65 criteria and seven-day follow-up](../impact65/watch.mjs). An exact early revision match measures timing. A comparable check also needs the same starting version. A paired score additionally requires an independently recorded proposal-time check and complete outcomes. The denominator includes uncovered eligible stages. The dashboard breaks out uncovered reversals, paired misses, false alarms and distinct incidents. A reversal need not have been caused by the measured limit. As the network moves on, the frozen starting version can sharply reduce comparison coverage.

The live dashboard refreshes once a minute while visible. Use **Save evidence** to download the exact checked records for offline review. [Public checkpoints](reports/) follow the [existing trial request](../../.github/workflows/icp-preflight66-reports.yml) and preserve actual observation times. A missed checkpoint is never backdated. The live view may be newer. An IC receipt authenticates recorded data and time. GitHub availability, the completeness of observations, the contents of subsequent public queries and delivery to a reader are separate questions.

The observer starts from the newest visible matching entry per feed. It walks recent entries from the last name seen. The first page can omit changes, and names can move between polls or be reused. Read failures and lost anchors are reported. The source parser recognizes a narrow set of literal defaults and treats missing optional declarations as unknown. The journal stops admitting entries at 480 records or once stored receipt bytes reach 1.3 million. These checks do not establish actual runtime behavior, compatibility with arbitrary applications or release safety.

## Reproduce the measurements

Run from `governor/` with Node 24. The first test uses saved public records. The remaining commands query public services. Substitute a dashboard evidence download for `build/66/latest.json` to verify it locally.

```sh
npm ci --ignore-scripts
make -f preflight66/Makefile test66
node preflight66/receipt.mjs live
node preflight66/receipt.mjs verify build/66/latest.json
node preflight66/receipt.mjs lab
node preflight66/history.mjs --online
```

The [verification workflow](../../.github/workflows/icp-preflight66-verify.yml) pins Lean 4.19.0, NumPy 2.3.5 and Zig 0.14.1. The optional integration tests exercise the 190 public cases across seven departments and the live dashboard with Playwright. To reread every binary export table after rebuilding all 16 Lab modules, run `node preflight66/packages.mjs --all`. The default build checks the inventory against all manifests and reads the binaries present.

```sh
bash forecast63/deps.sh
make -f preflight66/Makefile verify66
node gen51/fixtures.mjs
node tests/preflight66-live.mjs
python3 tests/preflight66-live.py --online
```
