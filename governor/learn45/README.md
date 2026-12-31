# Phase 45 · Recursive learning from verified feedback

[Replay a history](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learn45) · [Results and proof index](DASHBOARD.md) · [Protocol](PROTOCOL.md) · [Classifier theorem](Winner.lean#L322) · [Verification](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-learn45-verify.yml)

**Can a classifier handle longer sequences of claims after the proposed end of ICP staking?** In 96 held-out synthetic histories, the recursive classifier went from 40 completely correct histories to 95, then 96 and 96. The seed predicted payment for 71 requests that should have been held. By round 1 that count was zero. Round 1 still missed a used ticket ID and gave the wrong reason for holding an invoice in [L8-30](Held8.lean#L122).

Proofs alone reached 94 histories in round 1. Corrections without language inputs reached 95. All three matched all 672 decisions and reasons by round 2. This experiment shows that the learned weights can represent this ledger. It does not establish a lasting advantage for targeted replay, a need for language features or an improvement in general reasoning. Only the decision classifier trained. The SmolLM2 decoder and the 512 departmental classifiers stayed frozen.

## Study design

- [The protocol and deterministic input generator](https://github.com/adecker-web/icp-governance-lab/commit/497b94066a00f7a16b0bfc265c97a6ca70d27423) came first. [All training records, weights and test predictions](https://github.com/adecker-web/icp-governance-lab/commit/e80cf09dffd62ef6dae074ef3a074c06df997e9e) were committed before test scoring. This is a reproducible internal exercise. The generator and formal specification are public.
- [verify.py](verify.py) rechecks the Phase 43 ledger and both Phase 44 proof sets with Lean 4.19.0. Positive examples for 35 ordered pairs and 133 refutation witnesses give 102 distinct two-step histories after deduplication. Each of the next three rounds adds 48 histories with three, four and five steps respectively. All 246 training histories comprise 780 steps.
- [features.py](features.py) runs the frozen decoder once per description. [lab.mjs](lab.mjs) queries the seven deployed SSGI Training Lab departments and checks all 24,576 votes against independent local calculations. Each vote becomes a signed input. Fitting, proof checking and evaluation run off-chain. No new workers are installed.
- [model.py](model.py) uses 72 structured features and 512 vote features. These include operation identity, ID reuse and comparisons with all five balances and the remaining invoice budget. The operation is supplied explicitly. The model does not have to parse a novel instruction. Descriptions 1–3 per operation enter training and 4–6 enter evaluation. The structured control sets the language features to zero.
- [train.py](train.py) freezes each incoming proposal before generating any labels for the round. The proof gate certifies the reference histories and rejects incorrect predictions. A failed proof check aborts the cycle. Six deterministic passes train on the accumulated verified steps, starting at the previous weights. The learner averages the six end-of-pass weights and saves the next checkpoint.
- During targeted replay, the model revisits the first incorrect step in each failed history. This avoids assigning blame for a state corrupted by an earlier error. It increases the score of the proven reason and lowers the rejected reason if the gap is too small. The recursive model retained 10 such examples and made 3 extra updates across 174 revisits. Extra compute and targeting are confounded. The 15 distinct training refutations count all variants together.
- [score.py](score.py) reproduces each frozen prediction before checking 48 six-step and 48 eight-step histories. Each simulated prediction advances its own book without correcting it from the proof. All 76 distinct failed test traces across models and checkpoints are retained as refutations. These never train or select a model. Only round 3 is the designated final checkpoint.

## What Lean establishes

[Trace.lean](Trace.lean) connects the five outcomes to the actual [ledger transition](../formal43/Exit.lean). In priority order a reused ID, a reserved action, inadequate funds or an insufficient invoice budget prevent payment. Otherwise the claim pays. Redemptions require backing. New voting rewards, raising the ceiling and read-only actions never pay.

Two checks were added after the predictions were sealed.

1. [Grid.lean](Grid.lean) and [grid.py](grid.py) enumerate 128 combinations of the seven binary conditions for each of 48 descriptions. All three final models pass all 6,144 combinations. Round 2 still had one error each for proof-only and recursive training despite perfect test histories. The grid includes training descriptions and is a diagnostic.
2. [certificate.py](certificate.py) folds the frozen round 3 recursive weights and fixed vote vectors into exact integer coefficients. [Winner.lean](Winner.lean#L322) proves the correct reason strictly outscores every alternative for any safe book, any ticket of the eight kinds and any of the six descriptions for its kind. [afterAnyPrefix](Winner.lean#L335) extends this to the next ticket after any finite sequence of ledger steps. [review.mjs](review.mjs) independently derives and compares the coefficients from the packed weights and votes and replays all 12 checkpoints. The browser checks the saved evidence. Lean runs during verification.

The [safety assumptions](../formal43/Exit.lean#L31) include issuance and spending limits and sufficient nICP and cICP backing. Ticket amounts and payees are authenticated externally. The theorem covers the generated score functions. Feature extraction, the coefficient generator, live code, arbitrary language, economic feasibility and governance policy remain outside it. The dashboard is read-only and the observer retains its existing schedule.

## Reproduce from the governor directory

Use Node 24, Python 3.12 with NumPy 2.3.5, GNU C++, and Lean 4.19.0 on Linux. The [read-only workflow](../../.github/workflows/icp-learn45-verify.yml) installs pinned dependencies and verifies the Lean distribution.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test45
make verify45
```

- `make test45` replays the archive locally, checks proof links and error lists, regenerates the index and exercises the interface. It needs only the Node dependencies.
- `make refit45` restores the frozen decoder, queries the seven departments, retrains the three classifiers, recreates the Lean evidence and runs negative controls. It requires network access. Any mismatch with a published output stops the run.
- `make verify45` includes both targets and checks the production bundle, the Phase 44 interface and the observer dashboard. These targets write to ignored build directories and never deploy.

The archived [weights](weights.json) are base64 little-endian signed 32-bit matrices with five rows and 584 columns. [Training](teaching.json) includes proposals, proofs by line, accepted reasons, updates and retained errors. [Frozen predictions](frozen.json), [score data](result.json), [diagnostics](grid.json), [Lab votes](lab.json) and [folded coefficients](collapsed.json) are available for independent inspection.
