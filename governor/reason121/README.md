# Phase 121 · Can the reviewer verify a claim?

[Explore the 385 cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reason121) · [Protocol](../../benchmarks/v2/PROTOCOL.md) · [Evidence](sources.json) · [Results](results.json) · [Certificate](opening.json) · [Submit a counterexample](../../CONTRIBUTING.md)

**Keep deterministic checks as the reference.** Seven examples from development errors improved the reader’s recovery from 18 to 26 of 35 supported claims. Rules alone recovered 28. The experiment trained a small word-overlap classifier. The Transformer weights and the live observer stayed fixed.

## What changed

| Method | Exact decisions | Supported claims found | False confirmations | Contradictions identified | Deferred |
| --- | ---: | ---: | ---: | ---: | ---: |
| Corrected reader without the wording check | 315/385 | 26/35 | 52 | 26/35 | 281 |
| Initial reader with checks | 351/385 | 18/35 | 0 | 18/35 | 349 |
| Corrected reader with checks | 367/385 | 26/35 | 0 | 26/35 | 333 |
| Checks alone | 371/385 | 28/35 | 0 | 28/35 | 329 |

The unchecked comparison retains source, target, unit and value checks. Omitting the wording check let 26 negations and 26 claims about current effects through. With the check in place, all 315 deliberate deferrals were correct. The corrected reader also deferred 18 clear claims, including nine genuine matches. A system that always defers would get 315/385 exact with no useful matches. These are 385 controlled variations of **seven filings**, all selected by the project. No rate here estimates performance on independent live proposals.

| Family | Filings | Corrected reader exact | Supported found | Checks alone found |
| --- | --- | ---: | ---: | ---: |
| Motions | [141307](https://dashboard.internetcomputer.org/proposal/141307), [143662](https://dashboard.internetcomputer.org/proposal/143662), [144151](https://dashboard.internetcomputer.org/proposal/144151) | 155/165 | 10/15 | 12/15 |
| Upgrade | [143733](https://dashboard.internetcomputer.org/proposal/143733) | 53/55 | 4/5 | 4/5 |
| Settings | [144030](https://dashboard.internetcomputer.org/proposal/144030) | 53/55 | 4/5 | 4/5 |
| Registry | [145763](https://dashboard.internetcomputer.org/proposal/145763) | 53/55 | 4/5 | 4/5 |
| Economics | [144944](https://dashboard.internetcomputer.org/proposal/144944) | 53/55 | 4/5 | 4/5 |

The two extra reader misses came from ties on “automatic fee” and “direct exclusion.” Both methods missed “instant service cost,” “immediate participation block,” “time to redeem,” “release fingerprint,” “reserved space,” “update fraction” and “contracted node time.” Each missed phrase affected a matching and a conflicting value. Reserve future testing for separately authored claims on new filings. Do not count fixes to these public examples as new evidence of generalization.

## Direct source checks

On January 2, 2027 the [direct NNS comparison](nns.mjs) matched the selected fields of all four motions, the settings request and the registry rollout. The direct query returned no record for upgrade #143733. Its module hash comes from the [public archive](https://ic-api.internetcomputer.org/api/v3/proposals/143733). All seven records matched that archive. The checks compare the specific fields listed in the adapter. A signed query response is separate from the experiment certificate.

Run `node reason121/nns.mjs` from `governor/` after setup to list the matched and absent IDs. Any mismatch or query failure stops the command. Use `--require-all` to return exit 2 when any record is absent. Historical availability can change.

## Evidence and computation

The [source adapter](sources.mjs) uses archived NNS records from Phase 112 and checks selected fields against the public ICP Dashboard archive on request. The named proposals are real. The test claims are synthetic. The two policy flags encode human interpretations of the motion and summary. A request to study fees or seek a restriction cannot impose either by itself. The economic calculation uses 288 proposed mainnet nodes for 24 months, excluding optional nodes. It says nothing about realized spending.

The [reader](model.mjs) scores unique token overlap with one seed per field. A tie between labels or no overlap yields abstention. It adds only the missed development phrases, then freezes. The [test builder](../../benchmarks/v2/cases.mjs) supplies five different phrasings per field and an independent reference value. Tests share vocabulary and templates with development. The grammar, vocabulary and source interpretation are human-written. This is controlled language with known targets. Open-ended proposal interpretation remains untested.

The adapter checks record identifiers and digests, exact subjects, units, allowed terms and syntax before numeric comparison. The [Motoko program](Review.mo) receives encoded tokens, adapter flags and field values, learns the corrections, compares exact integer quantities or all eight hash words and grades the decisions only after inference. Python separately [recomputes the results](audit.py) from the test strings. [Nine Lean theorems](Rules.lean) cover a mathematical model of acceptance, deferral and arithmetic. They assume correct flags and cannot verify source authenticity, real-world behavior or the entire implementation.

The [query-only interface](reason121.did) runs at `qfyru-yyaaa-aaaeo-qabtq-cai`. The [verifier](api.mjs) checks the certified module and checkpoint, replays the test and compares live answers. The certificate binds what this Lab computed. The archive interpretation remains a separate trust assumption. Operator independence remains unverified.

## Reproduce the Lab

On Linux x86-64 use Node 24, Python 3.12, Lean 4.19.0, curl and tar. The [CI workflow](../../.github/workflows/icp-reason121.yml) shows the exact Lean release hash. Run from `governor/`.

~~~sh
npm ci --ignore-scripts --no-fund --no-audit
bash forecast63/deps.sh
python3 rapid/deps.py
bash reason121/verify.sh
~~~

The first three commands fetch dependencies including Motoko 2.3.1. The final command works offline after setup. Append `--lab` to query the deployed record. Append `--live` instead to also compare the seven archive records, query the NNS directly and check the department controllers. Neither option writes to ICP. Source availability can change.

The [lock](lock.json) records the protocol commit and input hashes. The [manifest](manifest.json) binds that lock, the Wasm and the output. The generated `build/121/cases.json` contains input cases, indices and keys. The [result](results.json) rows contain initial and corrected field guesses, the four findings in table order and a reason code. Findings are 0 for defer, 1 for contradiction and 2 for match. Summary rows give total, exact, supported, supported found, false confirmations, contradictions and deferrals. A release commit provides the version boundary.
