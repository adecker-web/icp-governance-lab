# Governance benchmarks · v8

[Evaluation protocol](PROTOCOL.md) · [Findings](../../governor/risk127/) · [Audit](../../governor/risk127/AUDIT.md) · [Explore examples](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127)

## Replay without network access

From the root with Node 24, run `node benchmarks/v8/replay.mjs`. The test checks locked input digests, all 2,880 frozen and adapted logits, separation of revisions and normalized notes, donor choices, ranking, tie handling, review limits, time ordering, the 548 checks, earlier vetoes and the expected checkpoint. It refits the small linear ranking heads. It uses cached Gen 2 states and adapter weights. `make bench` replays all eight editions and `make bench-native` adds the original native trainer and demo Wasm tests.

## Refit in isolation

From `governor/` on Linux x86-64, use Node 24, GCC 14 and Zig 0.14.1. The [timer workflow](../../.github/workflows/icp-timer127.yml) pins the compiler wheel and the PocketIC 16.0.0 release digest. Its runner can install the simulator at `build/127/pocket-ic`.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
CXX=g++-14 bash risk127/fit.sh
node risk127/score.mjs --wasm
node risk127/timer-test.mjs
node risk127/timer-test.mjs --split
node risk127/timer.mjs --verify
node risk127/timer.mjs --split --verify
~~~

The two local harness tests restore after every timer. The last two commands use the actual simulator. Compare `timers.json` and `partial.json` with the [saved measurements](../../governor/risk127/partial.json). The [initial run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53333671317) covers whole epochs. The [second run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53334149328) also tests recovery halfway through an update.

To regenerate cached activations, add Python 3.12, NumPy 2.3.5, curl and OpenMP. Run the following from `governor/`. The upstream files are checked by digest before use.

~~~sh
python3 specialist/pack.py
OMP_NUM_THREADS=4 CXX=g++-14 python3 risk127/encode.py
cmp build/127/features.json risk127/features.json
~~~

## Verify the deployed Lab

Use the toolchain in the [Lean and Wasm workflow](../../.github/workflows/icp-risk127.yml), including Lean 4.19.0 and Motoko 2.3.1. From `governor/` after dependency setup, `bash risk127/verify.sh` rebuilds the query module, checks the saved certificate and exercises the offline tests. Add `--lab` for 25 live queries or `--live` to re-fetch public records and check controller overlap too. Use a clean build directory for a fresh publisher read. NNS retention and archive pages can change, so a changed observation requires review. The course of the trial does not depend on these tests.

The [certified result](../../governor/risk127/results.json) contains four main and four same-target rows in `summary`. Each gives the number of pairs, wins, losses, ties, swaps selected and originals selected. The following rows give forecast totals in squared ten-thousandths, case counts, rules only, the reader veto and cohort diagnostics. `files` and `extra` contain proposal IDs, target, revision group, same-target flag, two tie keys and four pairs of integer risk scores. `paths` contains timestamps, change labels, earlier counts and two probabilities. `tests` contains proposal, scenario, simulated truth, four inputs and the two rule outcomes. Labels describe these fixtures only.
