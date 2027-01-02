# Independent review

A useful contribution is a claim the Lab gets wrong, a reproduction from a clean checkout, or a separate observer run. You can do the first two without an ICP identity or wallet.

## Reproduce an edition

Use a clean checkout. Record `git rev-parse HEAD`, your platform, command and complete output. From the project root, with Docker configured for Linux containers, run

~~~sh
docker build -t governance-bench . && docker run --rm --network none --read-only --tmpfs /tmp:exec,size=2g governance-bench
~~~

The build downloads public packages. The non-root run uses no network, credentials or host mounts. It runs `make bench-native`, including [v1](benchmarks/v1/) and [v2](benchmarks/v2/), the C++ trainer and demo Wasm. To skip compilation, append `make bench` to the Docker command. The image pins the Node and Ubuntu base digests and Zig 0.14.1 wheel hashes. It checks Node 24, Python 3.12 and GCC 14. Ubuntu package updates can change patch versions. CI exercises Linux x86-64. Arm64 wheels are included in the hash list but have no CI run.

Alternatively, run `make bench` locally with Make, Python 3.12 and Node 24. Run `CXX=g++-14 make bench-native` with Zig 0.14.1 on PATH. See [Lab verification](governor/reason121/#reproduce-the-lab) for the separate Lean, Motoko and certificate checks.

## Submit a counterexample

1. Copy [example.json](benchmarks/v2/example.json) to `benchmarks/v2/candidates/<short-name>.json`. Use one public record from [sources.json](governor/reason121/sources.json). Choose your expected finding and cite the proposal ID, source passage or field, units and reasoning before running the reviewer. Include a minimal contrasting example if helpful.
2. Run `node benchmarks/v2/check.mjs benchmarks/v2/candidates/<short-name>.json`. The [case format](benchmarks/v2/#case-format) explains the three findings and exit codes. Keep failures. The point is to surface mistakes.
3. Open a pull request with the case, expected result and command output. State any relationship to the proposal or reviewer. Never submit credentials, personal records, nonpublic data or executable payloads.
4. Keep the released manifests and answer keys fixed. Candidates stay outside scored editions. Maintainers should resolve disputed labels with a second reviewer, record disagreements and version the next suite. A public example can serve as regression evidence. For a blind trial, retain the answers independently and publish a dated commitment before collecting predictions.

## Run independently

First reproduce the released [read-only Lab](governor/reason121/). To operate your own proposal observer, follow the [observer toolchain and deployment guide](governor/README.md#reproduce-the-release) in a separate checkout. Use your own engine, credentials, controllers and fresh canister mappings. Verify the destination and resource cost before each deployment.

- In `governor/`, build `make router`. Bundle with `(cd deploy/router && icp project bundle --output ../../build/router.tar.gz)`. Install that bundle under your own control and set `MODEL_ID` to the resulting router ID.
- Run `make observer` and `(cd deploy/observer && icp project bundle --output ../../build/observer.tar.gz)`. Inspect the Candid interface and bundled module before installation. The observer makes scheduled public reads. Its [trial dates](governor/src/Trial.mo) are fixed. For a new study, declare a distinct period in your fork before collecting any outcomes.
- Record your canister IDs, module hashes, operator, controllers, funding links, dates, missing data and any code changes. Share time-stamped predictions before resolution. Keep your series separate from SSGI’s trial and ledger. Never grant the observer a neuron, hot key or voting permission.

The [controller check](governor/ensemble120/control.mjs) groups SSGI’s seven departments under one shared controller. Different keys alone cannot establish independent ownership. Disclose shared operators, funding or upgrade authority when comparing observers.
