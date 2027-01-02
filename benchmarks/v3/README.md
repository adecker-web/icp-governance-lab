# Governance benchmarks · v3

Run `node benchmarks/v3/replay.mjs` with Node 24 from the repository root. The runner checks pinned files, reconstructs the readers, reproduces each prediction and compares both sets of answers with the serialized checkpoint. It fails on result drift, including the disappearance of a published error. [Full reproduction](../../governor/blind122/#reproduce-and-challenge) includes Lean, Python, Wasm and certificate verification.

## What was recorded when

| Order | Public record | Source window |
| --- | --- | --- |
| 1 | [Initial rules and model](https://github.com/adecker-web/icp-governance-lab/commit/a2cb30067aff6f603227bec8fdca2eba23eb31bb) | 847 training records and 467 for development |
| 2 | [First predictions](https://github.com/adecker-web/icp-governance-lab/commit/ab54272a540cef47a3f3f9c9a0669db2c823253e) | 829 public filings from 137001–138000 |
| 3 | [First key and frozen repair](https://github.com/adecker-web/icp-governance-lab/commit/626ccb72b6af8e8c4a56cfa473fcaec5fc387036) | The first window now contributes to memory |
| 4 | [Second predictions](https://github.com/adecker-web/icp-governance-lab/commit/1d9560ded163f4064fb412feecadab3a59463893) | 893 public filings from 138001–139000 |
| 5 | [Second key](repeat-key.json) and [score tables](../../governor/blind122/) | Both failures and improvements remain visible |

The [source adapter](../../governor/blind122/archive.py) collects contiguous public ICP Dashboard API pages. It checks all IDs before removing neuron-management entries. Only title and ID enter the text files. The answer files contain ID, action and any specific NNS function. The source was already public. The predictor opens only the titles for its own test set. Each prediction commit precedes grading and key publication. One operator could access both files, so independent blinding remains a separate goal.

Read the [original protocol](PROTOCOL.md) and [replication plan](REPLICATION.md) for scoring and exclusions. To audit the public input from `governor/`, run

~~~sh
for name in train development exam
do
  python3 blind122/archive.py "$name" --verify
done
python3 blind122/next.py repeat --verify
python3 blind122/outcomes.py
~~~

A later archive change causes a mismatch. Keep this edition fixed. Use [the reviewer guide](../../CONTRIBUTING.md) for a separate challenge or independent deployment.
