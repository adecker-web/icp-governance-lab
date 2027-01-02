# Independent review

A useful contribution is a claim the Lab gets wrong, a reproduction from a clean checkout, or a separate observer run. You can do the first two without an ICP identity or wallet.

## Reproduce an edition

Use a clean checkout. Record `git rev-parse HEAD`, your platform, command and complete output. From the project root, with Docker configured for Linux containers, run

~~~sh
docker build -t governance-bench . && docker run --rm --network none --read-only --tmpfs /tmp:exec,size=2g governance-bench
~~~

The build downloads public packages. The non-root run uses no network, credentials or host mounts. It runs `make bench-native`, including [v1](benchmarks/v1/), [v2](benchmarks/v2/), [v3](benchmarks/v3/), [v4](benchmarks/v4/), [v5](benchmarks/v5/), [v6](benchmarks/v6/), [v7](benchmarks/v7/), [v8](benchmarks/v8/), [v9](benchmarks/v9/) and [v10](benchmarks/v10/), the C++ trainer and demo Wasm. To skip compilation, append `make bench` to the Docker command. The image pins the Node and Ubuntu base digests and Zig 0.14.1 wheel hashes. It checks Node 24, Python 3.12 and GCC 14. Ubuntu package updates can change patch versions. CI exercises Linux x86-64. Arm64 wheels are included in the hash list but have no CI run.

Alternatively, run `make bench` locally with Make, Python 3.12 and Node 24. Run `CXX=g++-14 make bench-native` with Zig 0.14.1 on PATH. See [Lab verification](governor/rebuild124/#reproduce-and-challenge) for the separate Lean, Motoko and certificate checks.

## Submit a counterexample

1. Copy [example.json](benchmarks/v2/example.json) to `benchmarks/v2/candidates/<short-name>.json`. Use one public record from [sources.json](governor/reason121/sources.json). Choose your expected finding and cite the proposal ID, source passage or field, units and reasoning before running the reviewer. Include a minimal contrasting example if helpful.
2. Run `node benchmarks/v2/check.mjs benchmarks/v2/candidates/<short-name>.json`. The [case format](benchmarks/v2/#case-format) explains the three findings and exit codes. Keep failures. The point is to surface mistakes.
3. Open a pull request with the case, expected result and command output. State any relationship to the proposal or reviewer. Never submit credentials, personal records, nonpublic data or executable payloads.
4. Keep the released manifests and answer keys fixed. Candidates stay outside scored editions. Maintainers should resolve disputed labels with a second reviewer, record disagreements and version the next suite. A public example can serve as regression evidence. For a blind trial, retain the answers independently and publish a dated commitment before collecting predictions.

## Run independently

First reproduce the released [read-only Lab](governor/blind122/). To operate your own proposal observer, follow the [observer toolchain and deployment guide](governor/README.md#reproduce-the-release) in a separate checkout. Use your own engine, credentials, controllers and fresh canister mappings. Verify the destination and resource cost before each deployment.

- In `governor/`, build `make router`. Bundle with `(cd deploy/router && icp project bundle --output ../../build/router.tar.gz)`. Install that bundle under your own control and set `MODEL_ID` to the resulting router ID.
- Run `make observer` and `(cd deploy/observer && icp project bundle --output ../../build/observer.tar.gz)`. Inspect the Candid interface and bundled module before installation. The observer makes scheduled public reads. Its [trial dates](governor/src/Trial.mo) are fixed. For a new study, declare a distinct period in your fork before collecting any outcomes.
- Record your canister IDs, module hashes, operator, controllers, funding links, dates, missing data and any code changes. Share time-stamped predictions before resolution. Keep your series separate from SSGI’s trial and ledger. Never grant the observer a neuron, hot key or voting permission.

The [controller check](governor/ensemble120/control.mjs) groups SSGI’s seven departments under one shared controller. Different keys alone cannot establish independent ownership. Disclose shared operators, funding or upgrade authority when comparing observers.


## Verify a Phase 122 replica

The quickest independent check is the [offline reproduction](governor/blind122/#reproduce-and-challenge). To compare a separately controlled installation, follow these steps in a clean checkout with a pinned commit. Run the commands from `governor/` after the offline build passes.

~~~sh
sha256sum deploy/blind122/blind122.wasm
(cd deploy/blind122 && icp project bundle --output ../../build/blind122.tar.gz)
node blind122/peer.mjs
~~~

Verify the module digest against [manifest.json](governor/blind122/manifest.json). The bundle has one read-only Lab. Building it performs no deployment. The last command checks SSGI’s certified module, results and controller overlap with its seven departments.

To participate as an outside operator, install that exact bundle on your own resources using fresh mappings and controllers under your control. Set `PEER_ID` to the newly assigned canister ID. Run `node blind122/peer.mjs "$PEER_ID"`. The verifier checks the certified module before calling the checkpoint query. A different module, result, stale certificate or missing controller record fails verification. Share the commit, ID, output, time and any control or funding links. Reproduction of one program by separate operators provides infrastructure evidence. Independent judgment needs separately developed reviewers and tests.

For a fresh test, retain the typed actions and outcomes separately, publish the selection protocol, commit the title predictions, then reveal the key. Include counterexamples where intent and action disagree. Keep the original test editions and trial untouched.

## Verify a Phase 123 replica

Begin with [the offline replay and full build](governor/trace123/#reproduce-and-challenge). For an independent evidence check, re-fetch the three NNS payloads and two publisher artifacts using `node trace123/compare.mjs --verify` from `governor/`. Record discrepancies and any unavailable NNS history. Run `node trace123/peer.mjs` for SSGI's current controller overlap.

To compare another installation, use a clean checkout with its own mappings. Build the [read-only module](governor/trace123/trace123.did) and check its [expected digest](governor/trace123/manifest.json). Bundle it with `(cd deploy/trace123 && icp project bundle --output ../../build/123/replica.tar.gz)`. This step makes no deployment. A volunteer who operates an isolated copy on their own infrastructure can compare it with `node trace123/peer.mjs "$PEER_ID"` using the new canister ID. Record the exact revision, UTC time, controller overlap, missing evidence and relationships affecting independence. A matching build is evidence of reproduction. Independent judgment also needs a separate implementation and separately selected cases.

An especially useful challenge would be a fresh, pre-decision comparison between the proposed bytes, publisher manifest and an independent build from source. Avoid placing credentials, private keys or binary downloads in a contribution.

## Verify a Phase 124 replica

[Rebuild SNS Root](governor/rebuild124/#rebuild-sns-root) in a disposable environment. Save the revision, target, compressed length, both digests and elapsed time. Compare both filings and report failed builds too. For a separate data check, follow [the Lab instructions](governor/rebuild124/#reproduce-and-challenge) and run `bash rebuild124/verify.sh --live` under `governor/`.

For an independently operated mirror, build the [read-only Lab](governor/rebuild124/rebuild124.did) in a fresh checkout. Verify the [expected module hash](governor/rebuild124/manifest.json) before installing the module under your own identity in a new project with your own subnet and mappings. Run `node rebuild124/peer.mjs <your-canister-id>` under `governor/` to compare certified records and controller overlap. Disclose any shared ownership or infrastructure. Matching outputs and distinct keys cannot establish independent control on their own.

## Check a Phase 125 report independently

Use the [v6 guide](benchmarks/v6/) and [public evidence history](https://github.com/adecker-web/icp-governance-lab/commits/phase125-evidence/). Compare the recorded action with your own NNS read, build the same role and revision on a disposable runner and record when the report became visible to you. Report missed or late cases too. Do not modify the evidence branch, old forecasts or locked examples.

To compare an independently controlled Lab, rebuild the [query-only module](governor/watch125/watch125.did), check the [manifest](governor/watch125/manifest.json) and use a new project under your own identity. From `governor/`, run `node watch125/peer.mjs <your-canister-id>`. Disclose shared ownership and infrastructure even if controller keys differ.

## Independently challenge Phase 129

Use the [v10 procedure](benchmarks/v10/) to commit to an answer sheet before sending public examples to a reviewer. Keep the answers private until predictions are timestamped and locked. Report both the queue results and the effect of tied scores. Disclose common control and prior access to descriptions. Synthetic cases used in local tests do not count as independent review.

## Check Phase 128 or supply an independent challenge

Follow [v9](benchmarks/v9/) to reproduce the source tests, reward bounds, queue comparison and certified statement. Report the exact revision, saved inputs and discrepancies. Keep evidence of actual payments distinct from alternative calculations. Omit payee addresses from submissions.

For a blind challenge, commit a dated digest of your cases, labels, exclusions and observation window before releasing the inputs. Keep labels private until predictions are fixed. Include cases in which both behaviors could explain the observation. Disclose common control and who had access to the expected answers. The [upstream tests](governor/impact128/upstream.json) are public and do not meet this blind standard.

## Verify a Phase 127 replica

Follow the [v8 replay](benchmarks/v8/) from a clean checkout. Compare the [release digests](governor/risk127/manifest.json) and the [query interface](governor/risk127/risk127.did). From `governor/`, run `node risk127/peer.mjs` to verify SSGI's Lab and compare the seven department controllers. Operators with their own resources and independent mappings can install the identical query-only Wasm in their own project and pass their canister ID as an extra argument. The comparison checks code, certified data, timestamps and controller overlap. It does not establish beneficial ownership.

For an outside challenge, collect public, later release notes and source evidence before labeling. Keep notes and requested programs separate from the answer key. Commit the collection criteria and expected evaluation budget before scoring. Report the word overlap baseline, both kinds of ranking error, tied cases and all missing sources. Keep challenges outside the frozen edition until another reviewer has checked them. The [signature test](governor/tests/risk127-attest.mjs) uses temporary keys only.

## Keep the phase history together

For each new phase, add the guide under `governor/`, link its page on the dashboard and feature it in the root README. Add its heading, links and result above the previous phase in [the complete history](CHANGELOG.md). From the repository root run `python3 tools/history.py --write` to rebuild the numbered links, then `python3 tools/history.py` to check every phase. The benchmark workflow runs this check on GitHub.
