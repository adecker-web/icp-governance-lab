# Governance benchmarks · v6

[Registered question](PROTOCOL.md) · [Methods and results](../../governor/watch125/) · [Adapter comparison](../../governor/watch125/TRAINING.md) · [Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?watch125)

Run `make bench` from the repository root with Python 3.12 and Node 24. For this edition alone, run

~~~sh
node benchmarks/v6/replay.mjs
python3 -I -B benchmarks/v6/build.py
python3 -I -B benchmarks/v6/post.py
~~~

These commands are offline. They check the locked evidence, recompute the score tables, exercise build selection and simulate publication with no credentials. They do not compile DFINITY source or verify the freshness of the feed. The synthetic safety replay and adapter test were added after the initial source protocol. They carry no prospective credit.

## Reproduce the measurements

- Inspect the [historical workflow](../../.github/workflows/icp-replay125.yml) and [repeat results](../../governor/watch125/builds.json). To rebuild, use an isolated Linux x86-64 runner for each revision, with the stated dependencies, a clean checkout of the exact DFINITY commit and no credentials. From the checkout root run `python3 -I /path/to/governor/watch125/build.py REVISION ROLES` with one pair from the workflow matrix. Compare the file fields in the emitted JSON. Build times and job IDs will differ.
- The [PocketIC workflow](../../.github/workflows/icp-kernels125.yml) pins the simulator and Zig and exercises eight configurations. After restoring those tools and the locked npm dependencies, run `bash watch125/kernels.sh --verify` in `governor/`. Use `--host` for a local correctness check without the simulator or instruction measurements. The C++ module is a test fixture for local development only.
- For the [Lab workflow](../../.github/workflows/icp-watch125-verify.yml), restore Lean 4.19, Motoko 2.3.1 and dependencies as shown there. From `governor/`, run `bash watch125/verify.sh`. Append `--lab` to compare with the live Lab or `--live` to re-fetch NNS actions, prior modules, the current open list and controller evidence. None of these commands publishes a report or sends a vote.

## Read the fixed Lab tables

The [interface](../../governor/watch125/watch125.did) exposes five application queries. The [results](../../governor/watch125/results.json) are also available without a canister connection.

| Query | Meaning |
| --- | --- |
| `checkpoint()` | Certified digest of the serialized replay, including the input seal |
| `scores()` | First row counts the records and checks, next seven give the safety table, last row gives opening head, open count and revisions |
| `reviews(0)` | Filing ID, role, verdict, available seconds, build seconds, assumed overhead, successful hourly offsets |
| `reviews(1)` | Case index, expected decision, original, rules, raw Gen 2, combined, Phase 69 with and without alert, Phase 125 veto, reason |
| `reviews(2)` | Filing ID, verdict, transition or control step, duplicate role hash, observed transition, added, removed, mentioned and service digest changed |
| `reviews(3)` | Filing ID, change index and verdict for 200 altered inputs |
| `example(k,i)` | One row of a table, empty for an invalid index |
| `compare(w,b,h,t)` | Number of fitting offsets and whether offset t fits for window w, build b and overhead h, all in seconds |

File verdicts use 1 for match, 0 for unavailable and −1 for conflict. Method counts are −1 for the rejected control. Decisions use 0 for proceed, 1 for hold and 2 for defer. The first summary row counts new targets, matches, full-hour coverage, total filings including controls, conflicts, role collisions, observed transitions, additions by filing, changed service descriptions, altered inputs and erroneous matches. Each reviewer row counts correct decisions, unsafe approvals, missed valid requests and deferrals.
