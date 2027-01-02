# Governance benchmarks · v9

[Registered protocol](PROTOCOL.md) · [Findings and limits](../../governor/impact128/) · [Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact128)

## Reproduce the fixed result

Run from the repository root with Node 24 and Python 3.12. No network or credentials are needed for these commands.

~~~sh
node benchmarks/v9/replay.mjs
(cd governor && python3 impact128/audit.py)
~~~

The first command checks digests, all six source links, cached reader scores, exclusions, both donor choices, rankings, all tie bounds, grouped differences, placement, arithmetic and the expected certificate payload. The second uses individual days and monthly payees to independently check both payment bounds. To include all nine benchmark versions use `make bench`. The [offline build](../../Dockerfile) also runs the native tests.

## Rebuild and verify the Lab

Follow the dependency steps in [Lean and Wasm](../../.github/workflows/icp-impact128.yml) for Lean 4.19.0, Motoko 2.3.1 and the SDK. Run these commands from `governor/`.

~~~sh
bash impact128/verify.sh
bash impact128/verify.sh --lab
~~~

The first run checks the saved proof, rebuilds the query module and compares every byte, including a second Motoko run under WASI. It checks 96 calls in a local IC host and exercises the dashboard. The second adds a live certificate comparison and 25 read-only queries. The [manifest](../../governor/impact128/manifest.json) identifies the checkpoint, Wasm and input lock. To check a separately deployed copy of that module, run `node impact128/peer.mjs CANISTER_ID`. Control groups do not identify ultimate ownership.

The [results](../../governor/impact128/results.json) begin with the main and same-target rows, word overlap first. Each row gives pairs, wins, losses, ties, swaps in the queue, originals in the queue, and minimum and maximum possible swaps. Three payment rows give direction, affected settlements per provider, provider-days, and lower and upper changes in e8s. The next row gives SNS proposals, rejections, earlier and later executions, visible hashes and distinguishable choices. [The final context](../../governor/impact128/run.mjs) records queue cuts, revision comparisons and source totals.

## Refresh public evidence

Use an isolated environment with curl, Rust, Python, GCC 14, Node 24 and Zig 0.14.1. [The source workflow](../../.github/workflows/icp-source128.yml) rebuilds the upstream tests and checks the frozen reader against Wasm. No deployed canister performs training or downloads programs.

~~~sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
python3 impact128/upstream.py --fresh --verify
CXX=g++-14 bash risk127/fit.sh
node impact128/score.mjs --wasm
bash impact128/verify.sh --live
~~~

Use a fresh working directory for an independent archive download. The live option requests public NNS filings, publisher manifests and modules, SNS records, daily rewards and ledger mints. It stores intermediate data under the ignored build directory. Never publish the raw payee cache. A missing historical record or change in current placement can prevent an exact match. Preserve both observations and investigate any difference. The frozen offline comparison remains reproducible.

To regenerate Gen 2 activations, first follow [v8](../v8/) to obtain the locked base model and NumPy. Then run from `governor/`.

~~~sh
OMP_NUM_THREADS=4 CXX=g++-14 python3 impact128/encode.py
cmp build/128/features.json impact128/features.json
~~~
