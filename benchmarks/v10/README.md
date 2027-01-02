# Governance benchmarks · v10

[Protocol](PROTOCOL.md) · [Evidence and limits](../../governor/reader129/) · [Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reader129)

## Replay offline

Run these commands from the repository root on Node 24 and Python 3.12.

~~~sh
node benchmarks/v10/replay.mjs
(cd governor && python3 reader129/audit.py && node tests/reader129-challenge.mjs)
~~~

The first command checks the locked data, refits both models in JavaScript, checks the candidate lists, reproduces the scores and repeats the historical estimates with later executions hidden. Python separately checks all 11 queues, extreme tie orderings, retrieval totals and 173 outcomes. The local challenge tests exercise the submission procedure. Run `make bench` for all ten editions or `make bench-native` to include the original native trainer and demo Wasm.

## Refit and verify

Use Linux x86-64, GCC 14, Zig 0.14.1, Node 24, Python 3.12, curl and Git with partial clone support. Follow the pinned downloads in [training CI](../../.github/workflows/icp-reader129.yml) and [Lab CI](../../.github/workflows/icp-lab129.yml), including the forecast and receipt dependencies, Lean 4.19.0 and Motoko 2.3.1. Run from `governor/`.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
python3 reader129/repository.py --fresh --verify
CXX=g++-14 bash reader129/kernel.sh
node reader129/train.mjs --verify
bash reader129/verify.sh
bash reader129/verify.sh --lab
~~~

Git fetches 3,600 commits without file bodies or checkout. We read only subjects and names of changed files. The oldest comparison is omitted. `reader129/train.mjs` refits both sets of weights in three runtimes. The Lab verification rebuilds the module, compares the manifest and fixed records, validates the saved certificate, runs 96 local queries and exercises the UI. The `--lab` option also checks the live certificate and 25 queries. Use `node reader129/peer.mjs CANISTER_ID` to compare a separately deployed replica of the same module. No replica independence follows from a different ID.

To rebuild the activation cache, restore the specialist prerequisites described in [v8](../v8/), including NumPy 2.3.5 and OpenMP.

~~~sh
python3 specialist/pack.py
OMP_NUM_THREADS=4 CXX=g++-14 python3 reader129/encode.py
cmp build/129/states0.json reader129/states0.json
cmp build/129/states1.json reader129/states1.json
~~~

A clean `bash reader129/verify.sh --live` also checks public Git metadata, NNS archive rows, directly available proposals and shared controllers. Use a new checkout to force new archive pages. A proposal can become unavailable. Keep such differences visible. The settled offline inputs are immutable.

## Independent challenge procedure

Use the frozen Git matcher with public data only. This procedure checks consistency across files. It cannot establish independence, authorship or timestamps. A separate author and public dated receipts are required for a genuinely blind trial.

1. The author prepares a JSON array of 4 to 256 distinct objects with exactly `note` and `words`. Use lowercase letters and spaces, 5 to 184 characters for each note. Supply 1 to 60 unique, sorted lowercase words of 3 to 48 letters each. Keep scope, label order, exclusions and a publication deadline fixed. Do not include names, account information or instructions to run code.
2. Keep a separate private JSON object containing `salt`, a random 32-byte value written as 64 lowercase hexadecimal characters, and `labels` in the same order. Use 1 for a mismatch and 0 for an authentic pair. Include both. Each participant uses the same pinned repository revision and identical task bytes.
3. The author runs the first command, timestamps the resulting commitment independently, then provides only the tasks and commitment. The reviewer runs the second command after building the encoder above. Publish the resulting prediction receipt and its seal before receiving any answers. The author can then reveal the private sheet. Anyone with the files can run the third command using the previously published seal.

~~~sh
node reader129/challenge.mjs commit /path/tasks.json /private/answers.json
node reader129/challenge.mjs predict /path/tasks.json COMMITMENT > /path/predictions.json
node reader129/challenge.mjs reveal /path/tasks.json /private/answers.json /path/predictions.json SEAL
~~~

The CLI does not send, post or sign anything. Use a fresh salt and keep the private sheet outside version control. The result reports the highest-scoring quarter in baseline, trained text and hybrid order. Ties in this procedure use a digest of the public task. The retrospective comparison retains its frozen tie keys. Separate reviewers should disclose common control, earlier access and conflicts.

## Reading the saved calculation

The [results](../../governor/reader129/results.json) have eleven ranked rows in `summary`. They cover Git (three methods), main NNS (four) and same-canister NNS (four). Each reports pairs, wins, losses, ties, selected swaps, selected originals and minimum and maximum selected swaps over all tie orders. The next three rows give first-choice counts and sums of truncated reciprocal ranks in millionths. Row 15 gives historical cases, observed events and three sums of squared errors in units of 10⁻⁸. The final rows give the two advancement checks and the queue boundaries, exclusions and cutoff. The [manifest](../../governor/reader129/manifest.json) binds the input lock, certified statement and module bytes.
