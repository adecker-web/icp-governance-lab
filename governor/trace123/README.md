# Phase 123 · From proposal to running code

[Inspect the evidence](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trace123) · [Test plan](../../benchmarks/v4/PROTOCOL.md) · [Results](results.json) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/rpxto-2iaaa-aaaeo-qabuq-cai) · [Independent review](../../CONTRIBUTING.md#verify-a-phase-123-replica)

**A valid binary can be the wrong software for a request.** On August 15, 2025, the NNS received two proposals to publish SNS Root from commit 2407385, filed 608 seconds apart. The title, action, requested role and stated source commit agree. The file contents differ.

| NNS filing | Requested role | Compressed bytes | Exact file found | Decision |
| --- | --- | ---: | --- | --- |
| [#137819](https://dashboard.internetcomputer.org/proposal/137819) | Governance | 1,574,928 | [Governance at 71b0383](https://download.dfinity.systems/ic/71b0383f8263cc68cc6c455844759c7428795a40/canisters/SHA256SUMS) | Executed |
| [#137919](https://dashboard.internetcomputer.org/proposal/137919) | Root | 1,574,928 | Same Governance file as #137819 | Rejected |
| [#137920](https://dashboard.internetcomputer.org/proposal/137920) | Root | 410,463 | [Root at 2407385](https://download.dfinity.systems/ic/2407385056dbcd1d5eb15b84a9c0cd5f511ff997/canisters/SHA256SUMS) | Executed |

The [direct comparison](compare.mjs) downloaded the three NNS payloads and the two DFINITY distribution files, verified their digests and compared all bytes without executing them. Looking up #137919 by hash alone returns a real binary. SNS-Wasm credits it to #137819 with role Governance. The proposed Root build has a different digest. [Recorded comparison](comparison.json) · [Release manifests](releases.json).

This is a retrospective case study. The NNS had already rejected #137919. We do not infer voter motives or claim the Lab caught the mismatch before the vote. **The manifest check was added after seeing the reused digest.** The [initial protocol](https://github.com/adecker-web/icp-governance-lab/commit/e62a1154aa5a71bbaf3f8815b97e8e5ab30a2123) and [conditional predictions](https://github.com/adecker-web/icp-governance-lab/commit/45684aa9254408011a0f671eb2fb45b2faee4100) precede scoring the full set. The team had already tested #138820 as an adapter pilot. The protocol does not pre-register the additional file comparison.

## Evidence at each stage

| Check | All 73 software filings | Later 22 only |
| --- | ---: | ---: |
| Template identifies the requested role | 73 | 22 |
| Trained title reader identifies it | 73 | 22 |
| Direct NNS payload agrees with the archived request | 50 | 22 |
| Archive digest agrees with the manifest for the named build and role | 72 | 22 |
| Both checks agree | 49 | 22 |
| Release conflicts | 1 | 0 |
| No direct payload for the file check | 23 | 0 |
| NNS records execution in the archive | 67 | 21 |
| SNS-Wasm returns this exact hash, proposal ID and role | 67 | 21 |
| Both file checks, execution and publication agree | 44 | 21 |
| Fully traced publications with a single-role path step | 43 | 21 |

The [reader](reader.mjs) trained on 51 examples from Phase 122. Both methods got 22/22 on the later filings. They tied on a repetitive title format, so the learned method earned no promotion. The earlier 51 are training data. Neither title reader could distinguish the two Root files. The base Transformer, forecasts, live observer, controllers of existing canisters and voting permissions stayed fixed.

- **Filing.** [The collector](archive.py) checked all 6,778 IDs from #139001 through #145778 before filtering for AddSnsWasm. It kept 22 later requests. The [NNS adapter](service.mjs) uses signature-checked queries and hashes the submitted bytes. Missing retained data stays missing. [The release comparison](artifacts.py) read 43 publisher manifests. It relies on the named build and publisher, and does not rebuild the source or establish program safety.
- **Publication.** The [SNS-Wasm canister](https://dashboard.internetcomputer.org/canister/qaa6y-5yaaa-aaaaa-aaafa-cai) provides a distinct observation of the file and its source. The first default list returned 195 versions. Following individual successor queries reached 197 versions and matched the latest version. All 196 adjacent pairs changed one field. Of the 67 published filings, 66 have a matching transition. [#138998](https://dashboard.internetcomputer.org/proposal/138998) explicitly skips updating the latest version. Step numbers index the returned default path from zero. A component's span counts consecutive version entries, not elapsed time or adoption.
- **Installation.** The [sample](observations.json) takes the first ten out of 56 governance principals in ASCII order. It checks the root, governance, ledger, swap and index canisters. Of 50 state [certificates](proofs.json) captured 21 seconds apart from first to last, 35 yielded a module hash. Of those, 34 matched the exact role and bytes of five traced publications. One hash was outside the matched set. Fifteen certificates supplied no module hash. These slots stay unresolved. Multiple copies of a file are correlated. No inference about past installs or all SNS deployments follows. See the [SNS framework](https://docs.internetcomputer.org/concepts/sns-framework/).
- **Other decisions.** The [26 archived examples](history.json) include the two firewall filings, 23 directory requests and a motion. None of these 26 returned a retained NNS proposal at collection. [#137001](https://dashboard.internetcomputer.org/proposal/137001) recorded support for Motoko News. [#137083](https://dashboard.internetcomputer.org/proposal/137083) requested registration and was rejected. The proposed ID was absent from the saved list. Conversely, two rejected requests had the same ID and name visible in the later directory. [#138616](https://dashboard.internetcomputer.org/proposal/138616), [#138634](https://dashboard.internetcomputer.org/proposal/138634) and [#138635](https://dashboard.internetcomputer.org/proposal/138635) illustrate why the directory cannot identify which filing caused an entry. No historical firewall state is inferred.

The Lab recomputes decisions from integer inputs encoded off chain. Its [receipt](opening.json) binds the certified calculation to [the source and data hashes](lock.json). The saved state certificates independently support the sampled module readings. The other signed query projections and publisher files require fresh retrieval for a source comparison. Separate services and multiple implementations do not establish independent ownership. The Lab and seven SSGI departments share one controller group.

## Reproduce and challenge

Run `make bench` from the root to replay the four offline suites. The [fourth edition](../../benchmarks/v4/) includes 1,761 negative checks. On Linux x86-64, with Node 24, Python 3.12, Lean 4.19, curl and tar installed, run the following from `governor/`.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
bash forecast63/deps.sh
python3 rapid/deps.py
bash trace123/verify.sh
~~~

The [workflow](../../.github/workflows/icp-trace123.yml) pins the Lean download. The optional `--lab` flag also compares live queries. The `--live` flag rechecks sources, publisher manifests, the three full payloads, the directory, the upgrade path and the sampled canisters. Live retention or installs can change. A missing file needed for a full byte comparison interrupts the check. New observations are written only under `build/123/`.

[Python](audit.py) reconstructs the projection scores separately. [Motoko](Review.mo) reproduces the gate decisions. [Lean](Rules.lean) checks 12 abstract properties conditional on correct extraction. A passing proof says nothing about real-world intent, vote quality, the safety of code or who should govern.

For a stronger test, preregister the build comparison on new filings, reconstruct the binaries from the stated source in an independent environment and compare the resulting evidence before decisions. External reproduction and reviewer independence remain open.
