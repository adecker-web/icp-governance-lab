# Governance benchmarks · v5

Run `node benchmarks/v5/replay.mjs` from the repository root with Node 24. The offline replay checks input hashes, the saved source-build result, all four tables, 1,329 negative cases, 81 combinations of evidence, timing boundaries, file framing and method-set ties. It does not recompile the upstream program. See [rebuild SNS Root](../../governor/rebuild124/#rebuild-sns-root) for that separate step.

- [Initial comparison](PROTOCOL.md) and [reader](../../governor/rebuild124/reader.mjs) were [fixed](https://github.com/adecker-web/icp-governance-lab/commit/5027c38f0a68c3109f46fce225e82f8715cc083e) before scoring the exported methods. The conflicting Root filing and both historic decisions were known.
- [Follow-up](TRANSFER.md), [revision list](sample.json) and [two training sets defined in code](../../governor/rebuild124/transfer.mjs) were [fixed](https://github.com/adecker-web/icp-governance-lab/commit/8e4211e9628f9f0766e26daffa0ac1357d364850) after seeing the first results and before fetching the other 36 files.
- [Evidence and results](../../governor/rebuild124/) include a second implementation in Python, a query-only Motoko module, its installation receipt and Lean checks. The method sets come from the same publisher and often repeat.

## Reading the rows

In [results.json](../../governor/rebuild124/results.json), roles 1–6 denote Root, Governance, Ledger, Swap, Archive and Index. A prediction of 0 is a deferral. For evidence fields use −1 for conflict, 0 for unavailable and 1 for agreement. Positions are zero-based.

| Table | Columns in order |
| --- | --- |
| files | Filing ID, requested role, NNS payload, revision, interface, source build, consistency, full identity bit |
| tests | Filing ID, requested role, exact role, nearest role, Dice overlap in basis points, filtered role, title rule |
| paths | Filing ID, replacement step, duplicate component bit, position in snapshot (−1 if absent), recorded later steps |
| extra | Revision locator ID, filename role, exact role, nearest role, overlap in basis points, filtered role, file available bit |
| summary 0 | All filings, retained, revision matches, interface matches, consistent, conflicting, unresolved, build comparisons, build matches, build mismatches |
| summary 1 | Later cases, correct and deferred pairs for exact, nearest, filtered and title, unseen cases, nearest correct on unseen cases |
| summary 2 | Initial and filtered training counts, latest NNS ID, open count, path size |
| summary 3 | Distribution slots, available files, correct and deferred pairs for exact, nearest and filtered |

The consistency field can be positive without a rebuild. Full identity requires all four checks to agree. A successful file comparison supplies no vote. The [lock](../../governor/rebuild124/lock.json) binds the frozen inputs. The [receipt](../../governor/rebuild124/opening.json) covers the Lab calculation. Read the external build log and re-fetch files to verify the inputs themselves.
