# Governance benchmarks · v7

[Protocol](PROTOCOL.md) · [Results and limitations](../../governor/scale126/) · [Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126)

Run `node benchmarks/v7/replay.mjs` from the repository root with Node 24. This offline replay checks the file hashes, recomputes 2,400 projection scores from the saved features, reconstructs all 384 cases, verifies the rolling 30-day labels and checks the result digest. `make bench` runs all seven editions. The offline replay checks recorded instruction traces. It does not run the large models.

## Refit and compare

Run the following from `governor/` using GCC 14, Zig 0.14.1 and Node 24. The [isolated job](../../.github/workflows/icp-adapter126.yml) uses the frozen, unlabeled hidden states.

~~~sh
CXX=g++-14 bash scale126/fit.sh
node scale126/score.mjs --wasm
~~~

The first command compares the four checkpoint files with native training and the published adapter. The second compares every frozen and adapted score to the independent JavaScript replay. To regenerate the features from upstream, use a fresh checkout with Python 3.12, NumPy 2.3.5, curl, OpenMP and the locked npm dependencies. The original model download is about 269 MB.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
python3 specialist/pack.py
OMP_NUM_THREADS=4 CXX=g++-14 python3 scale126/encode.py
cmp build/126/features.json scale126/features.json
~~~

## Rerun capacity measurements

Use the [capacity workflow](../../.github/workflows/icp-capacity126.yml) on isolated x86-64 Linux runners. It pins the PocketIC 16.0.0 executable digest and Zig. The large fixture uses about 4.11 GB of linear memory alone. Run one width at a time. From `governor/`, with the pinned simulator at `build/126/pocket-ic` and npm dependencies installed, run

~~~sh
CXX=g++-14 python3 scale126/capacity.py 8256
node scale126/capacity.mjs 8256 --pic
CXX=g++-14 python3 scale126/capacity.py 11200
node scale126/capacity.mjs 11200 --pic
~~~

Compare the emitted records with [measurements.json](../../governor/scale126/measurements.json) excluding the job identifiers. For a quick local correctness check use width 256 and omit the simulator command. The fixture assumes a single trusted local driver and disposable heap state. Keep it off production.

## Check the Lab

Follow the [Lean and Wasm workflow](../../.github/workflows/icp-scale126.yml) for the pinned dependencies. Run `bash scale126/verify.sh` in `governor/`. Append `--lab` for live readback or `--live` to also fetch the NNS evidence and controller lists. To check another operator's installation of the exact same Lab, pass its canister ID to `node scale126/peer.mjs`. Distinct keys cannot establish independent ownership.

The [score file](../../governor/scale126/results.json) stores rows in this order.

- `files` contains proposal number, component, split (fit 0, control 1, later 2), two prompt indices, archived match, literal guess, four pairs of frozen and fitted guesses (Q4 prose, Q4 with changes, Q8 prose, Q8 with changes), training majority and action lookup.
- `tests` contains template, repetition, scenario, validity, action, permission, control, reader agreement and the two guard outputs. A check can record conflict (−1), defer (0) or pass (1).
- `paths` contains proposal, component, path index, interface flag, 30-day label, three pairs of event and history counts, then three probabilities in basis points.
- `extra` contains width, parameters, heap bytes, calls, peak, total and initialization counters.
- `summary` contains accuracy and precision agreement, event count and summed squared basis-point errors, case counts, four safety rows and the input limits. Divide each error sum by the number of follow-ups and 100,000,000 to obtain Brier loss.
