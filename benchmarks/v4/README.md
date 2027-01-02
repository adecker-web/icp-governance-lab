# Governance benchmarks · v4

From the root, use Node 24 to run `node benchmarks/v4/replay.mjs`. The replay requires no downloads. It verifies the pinned input files, the [recorded predictions](predictions.json), all three result tables, 1,761 negative checks and the Lab checkpoint digest. Use [the full test](../../governor/trace123/#reproduce-and-challenge) to check archived certificates, compile the program and verify the proofs.

- [The selection protocol](PROTOCOL.md) and [51 training examples](training.json) were [published before the later scan](https://github.com/adecker-web/icp-governance-lab/commit/e62a1154aa5a71bbaf3f8815b97e8e5ab30a2123).
- [Conditional outputs](https://github.com/adecker-web/icp-governance-lab/commit/45684aa9254408011a0f671eb2fb45b2faee4100) give ID, title rule, nearest example, requested role, archive digest and expected path advance. Only the two title reads are model comparisons. The digest and path expectation are taken from the request. The exact DFINITY release comparison was exploratory.
- File rows in [results.json](../../governor/trace123/results.json) give ID, role, template, reader, direct NNS match, manifest match, publication identity, expected advance, observed step, executed, step span, hash lookup, joint file check, complete publication trace, sampled copies and confirmed advance. Roles 1–6 are root, governance, ledger, swap, archive and index. Match fields use −1 for conflict, 0 for unavailable and 1 for agreement.
- Installation rows give sample index, role, hash available, matching filing and complete publication match. Context rows give ID, action index, executed, direct evidence and directory state. The [projection](../../governor/trace123/model.mjs) defines their encodings.
- Negative checks use 784 input and build substitutions, 335 publication changes, 330 altered path cases, 176 missing conditions and 136 false installation claims. These are authored checks on known data, separate from historical filing counts.

Keep this edition fixed. For independent challenges see [the reviewer guide](../../CONTRIBUTING.md#verify-a-phase-123-replica).
