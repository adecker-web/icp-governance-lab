# Phase 124 · Rebuilding SNS Root

[Compare the two proposals](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rebuild124) · [Source build](https://github.com/adecker-web/icp-governance-lab/actions/runs/53317602065/job/165118660945) · [Benchmark](../../benchmarks/v5/) · [Results](results.json) · [Training Lab](https://dashboard.internetcomputer.org/canister/rguys-maaaa-aaaeo-qabva-cai) · [All phases](../../CHANGELOG.md)

**Only #137920 matched the program compiled from the stated source.** Two NNS proposals requested the same SNS Root release ten minutes apart on August 15, 2025. The [Phase 123 investigation](../trace123/) had already identified the mismatch by comparing published files. This time a clean GitHub runner compiled the SNS Root target directly from [DFINITY commit 2407385](https://github.com/dfinity/ic/tree/2407385056dbcd1d5eb15b84a9c0cd5f511ff997) with the upstream release stamp and remote action cache disabled.

| NNS filing | Compressed bytes | Embedded revision | Candid interface compared with Root | Compared with source build |
| --- | ---: | --- | --- | --- |
| [#137919](https://dashboard.internetcomputer.org/proposal/137919) | 1,574,928 | 71b0383 | Different | Different |
| [#137920](https://dashboard.internetcomputer.org/proposal/137920) | 410,463 | 2407385 | Identical | Identical |

The [build record](builds.json) gives the compressed SHA-256 digest `e67def627b401aa1fd31f1904f67d647a7bf755e42c96802916f99f81a04c530`. The release build performed 2,681 Bazel actions in 898.391 seconds on this runner. The reconstructed gzip length and SHA-256 match #137920. A second comparison of the uncompressed module digest also matches. The other filing carried the Governance file previously submitted in [#137819](https://dashboard.internetcomputer.org/proposal/137819). The NNS rejected #137919 and executed #137920. Those outcomes were public before this study and provide no evidence of how voters reached their decisions.

## What the checker can establish

We kept the [same 73 software filings](../trace123/filings.json). The [collector](collect.mjs) re-read 50 retained NNS payloads, checked their digests and extracted only bounded, static evidence. It compared the embedded revision and Candid interface with the named source tree for each role. Both checks agreed for 49 and disagreed for #137919. The 23 without a directly retained payload are unresolved. A copied label or interface can look correct on unrelated code. Only the two Root requests received an actual source comparison. **One build, two comparisons, one match.** Neither exact bytes nor a correct component name establishes safety or voting merit.

The [pre-decision check](scan.mjs) uses signature-verified, anonymous queries. It reads open proposals, routes only clear AddSnsWasm requests and checks status, time, identity and content again after inspecting the file. It uses only completed, pinned build evidence. An unfamiliar target requires another controlled build. It never runs instructions from a proposal. The [one-time observation](scan.json) on January 2, 2027 at 15:44 UTC returned zero open proposals, with #145778 the latest visible ID. Pre-decision detection remains unmeasured. The experiment runs separately from the 90-day trial.

### What would change on the recorded path?

The [path test](model.mjs) replaces only the Root hash in version 166 of the saved 197-version default path. #137920 yields step 167, with 29 recorded steps following it. #137919 would give Root and Governance the same hash. That six-component version is absent from the snapshot, so no recorded successor can be established. This is a lookup over the observed version history. It cannot show whether a different program would have been accepted, installed, trapped or caused harm. No filed program ran in this experiment.

## What the reader learned

The small [reader](reader.mjs) sees only the exported canister method names and their query or update modes. It has no access to titles, files, hashes or vote results when inferring a role. We used 28 earlier programs for training, then compared predictions with the requested roles for the 22 later retained filings. Exact lookup defers on a tie. Nearest matching requires at least 75% overlap using the Dice coefficient and also defers on a tie.

| Method | 22 later filings, correct / deferred | 36 distribution files, correct / deferred |
| --- | ---: | ---: |
| Exact same methods | 8 / 14 | 18 / 18 |
| Nearest methods | 13 / 9 | 30 / 6 |
| Nearest after filtering inconsistent training evidence | 22 / 0 | 36 / 0 |
| Phase 123 title rule | 22 / 0 | No proposal title |

No method made an incorrect role assertion on its scored rows. Five of the 22 later filings had previously unseen method sets and the original nearest reader got all five. Nine Governance filings had the same method set as a group with conflicting labels. **After seeing those deferrals**, we removed training records whose embedded revision or interface conflicted with source. This excluded #137919 and left 27. The 22/22 result is exploratory and ties the title baseline.

For a [separate follow-up](../../benchmarks/v5/TRANSFER.md), we [published the revision list and both fits](https://github.com/adecker-web/icp-governance-lab/commit/8e4211e9628f9f0766e26daffa0ac1357d364850) before downloading the 36 files. We used the six most recent distinct eligible IC revisions in the stated window and collected all six SNS components per revision. The GuestOS filings locate revisions only. The comparison uses the distribution filenames as reference roles and verifies every file against that release's manifest. These are 36 different compressed files from one publisher, with just six distinct method sets. Four sets were seen in training, one more in the 22 later cases and one was new to both. All six gains were on repetitions of the same Governance methods. This supports filtering bad training labels in this narrow task. It does not measure general intelligence, proposal safety or how well the reader handles a genuinely new governance system. The base Transformer weights remained fixed.

## Rebuild SNS Root

Use a disposable Linux x86-64 environment with no private credentials. The [workflow](../../.github/workflows/icp-source124.yml) records the Ubuntu 24.04 packages, exact upstream SHA, pinned checkout and clean-build steps. The [script](source.sh) verifies Bazel 7.6.1 by SHA-256 and applies the local and stamped settings of the [upstream release script](https://github.com/dfinity/ic/blob/2407385056dbcd1d5eb15b84a9c0cd5f511ff997/ci/container/build-ic.sh) to the [Root member](https://github.com/dfinity/ic/blob/2407385056dbcd1d5eb15b84a9c0cd5f511ff997/publish/canisters/BUILD.bazel) only. It uses upstream build rules and network downloads for dependencies. The hosted runner is separate from the publisher. This is one lab-controlled reproduction, with no claim of an independent operator quorum.

From the repository root, with the workflow prerequisites installed, run

~~~sh
lab="$PWD"
work=$(mktemp -d)
git init -q "$work/ic"
cd "$work/ic"
git fetch --depth=1 https://github.com/dfinity/ic.git 2407385056dbcd1d5eb15b84a9c0cd5f511ff997
git checkout --detach FETCH_HEAD
bash "$lab/governor/rebuild124/source.sh"
python3 "$lab/governor/rebuild124/check_root.py" bazel-bin/rs/sns/root/sns-root-canister.wasm.gz
~~~

The [comparison](check_root.py) prints a digest record and fails on disagreement with the expected pair. Check the [run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53317602065) or reproduce it to verify the source build. A stored JSON record alone does not prove that the build happened.

## Reproduce and challenge

Run `make bench` from the root for all five offline editions. To compile the separate Lab and verify its receipt, start in `governor/` with Node 24, Python 3.12, Lean 4.19, tar and curl. The [verification workflow](../../.github/workflows/icp-rebuild124.yml) pins compiler downloads.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
bash forecast63/deps.sh
python3 rapid/deps.py
bash rebuild124/verify.sh
~~~

Use `--lab` for live queries. Use `--live` to re-read all retained binaries, interface files and distribution files, run a **new** one-time NNS scan and compare controller groups. New observations go under `build/124/`. Source availability and open proposals can change. See [replica checks](../../CONTRIBUTING.md#verify-a-phase-124-replica).

The [Python audit](audit.py) recomputes the role scores, file checks and branch lengths. [Motoko](Review.mo) applies the evidence rules to integer inputs and totals the supplied reader predictions. [Lean](Rules.lean) checks 12 properties of the abstract identity, timing and version rules under correct input projection. The [Lab receipt](opening.json) certifies the recorded result bound to the [input manifest](lock.json). It cannot attest to a GitHub build or make the external sources authoritative. The Lab and seven departments remain in one controller group. This release adds no voting authority.

Next, record a timestamped check of a genuinely open request against independently reproduced software. Measure build coverage and elapsed time, retain timeouts and seek a separate operator's reproduction before treating this as pre-decision evidence.
