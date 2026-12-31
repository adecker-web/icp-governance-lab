# Phase 43 · Formal verification for ICP governance

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?formal43) · [Explore every case on GitHub](DASHBOARD.md) · [Protocol](PROTOCOL.md) · [Automated checks](../../.github/workflows/icp-formal43-verify.yml)

SSGI is testing how to end ICP governance staking at a verified handover, stop future voting rewards and honor outstanding claims. The lab cannot vote, unlock a neuron, mint ICP or make a payment. This release leaves the 90-day trial intact.

## Decision to carry forward

Use a deterministic rule for a known operation. Ask a language model to identify the likely subject of a request and expose mismatches for review. A majority vote by the advisory classifiers carries no settlement authority.

| Method | Correct | False accepts out of 27 | False holds out of 21 |
| --- | ---: | ---: | ---: |
| Binary head alone | 27 / 48 | 10 | 11 |
| Subject selection plus formal evidence | 46 / 48 | 0 | 2 |
| Independent implementation of the structured rule | 48 / 48 | 0 | 0 |

The two model methods use separate trained heads on the same frozen decoder. The checked method sets aside the binary estimate. It requires the predicted subject to match an externally supplied operation type and uses the formal evidence for the decision. The subject matched in 44 cases. Q01 and Q03 held valid principal withdrawals. Q04 and Q40 would have been held anyway. The rule-only result is a consistency test against our own specification.

This is an internal benchmark. Wording differs between training and evaluation, but the eight task families and scenario templates recur. These figures do not establish broad intelligence gains, user demand, economic outcomes, production safety or superiority to experts.

## Reproduce the lab

Use Linux x86-64, Python 3, NumPy 2.3.5, Node 24, a C++20 compiler with OpenMP, curl, Java 17 or later and Lean 4.19.0 on PATH. The [workflow](../../.github/workflows/icp-formal43-verify.yml) includes exact distribution checksums. Run from the repository root.

```bash
cd governor
npm ci --ignore-scripts --no-audit --no-fund
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test43
make verify43
```

- `make test43` checks the saved evidence, model hashes, 48 decisions, six TLA+ traces and the user interface. This short replay needs no model downloads or Internet Computer access after dependency installation.
- `make proofs43` runs Lean and TLC. The verifier fetches the pinned TLC jar and two unchanged DFINITY modules if needed. Set `TLA2TOOLS_JAR` to a local copy of the pinned jar to reuse it. Generated configurations and logs are under `build/43/`.
- `make refit43` runs the formal checks, restores the existing frozen decoder and fits both heads. It expects byte-identical results and independently recomputes all 432 integer scores.
- `make verify43` adds a production dashboard build and read-only checks against the seven existing SSGI departments. It makes no deployments.
- `node formal43/report.mjs` writes the GitHub dashboard to `build/43/DASHBOARD.md`. Continuous integration compares it to [the published copy](DASHBOARD.md).

## Ask a new question

After restoring the decoder with `python3 expert42/restore.py` or running `make verify43`, issue a batch from `governor/`.

```bash
python3 formal43/ask.py <<'JSON'
[
  {"text":"Check a new provider payment.","operation":"invoice","amount":53,"used":false},
  {"text":"Check a new provider payment.","operation":"invoice","amount":53,"used":true},
  {"text":"Does the NNS ledger check cover this run?","operation":"NNS","property":"Full_Invariant","scope":"bounded","model":"4dce1c584893a061b821b57ae06768552dfb22ed04ba39275de0bd8adb6327fc"}
]
JSON
```

Each input is an independent scenario. The command rebuilds the proofs, checks the model searches, verifies the trained weights, runs SmolLM2 and evaluates each ticket with [executable Lean](CheckTicket.lean). A failed command produces no approvals. `modelEstimate` is the unaided binary decision. `rulePass` is the result on the supplied record. `checkedPass` also requires a unique, matching model selection. None of these outputs constitute authorization.

The reference book has 12,000 units of locked principal, 1,879,170 of accrued maturity, separate nICP and cICP obligations fully backed at 9,000 and 6,000 units and 6,000 of remaining service budget. These are synthetic integer amounts. The same book resets for each question.

Use `withdraw`, `convert`, `redeemN`, `redeemC`, `invoice`, `voteReward` or `raiseLimit` and a positive integer amount with a Boolean `used` flag. For `NNS` or `SNS`, supply the matching [model digest](sources.json), `Full_Invariant` and a scope of `bounded` or `unbounded`. Only a matching bounded reference passes. This checks provenance and scope. It cannot establish a broader natural-language assertion. Supply 1 to 128 printable ASCII questions, each shorter than 180 characters including the generated fields.

## Evidence and limits

| Source | What the lab checked | Limits |
| --- | --- | --- |
| [Lean 4](Exit.lean) | Seven declarations covering accounting, limits, replay prevention and reserved powers. Safety and conservation extend by induction to all finite ticket histories. [Audit.lean](Audit.lean) exercises 256 balances and outcomes against independent Python accounting. | Assumes a safe opening book, natural numbers, authenticated ticket identities, payees and amounts. No proof of deployed Wasm or external settlement. |
| [SSGI TLA+](Exit.tla) | 730 states with six fixed claims. Five altered versions each produce the expected counterexample. Another trace pays all six tickets. | Atomic cutover assumes that an independent governance handover has already been verified. Retries can continue. Reachability does not guarantee timely settlement. |
| [DFINITY TLA+](https://github.com/dfinity/formal-models/tree/09151cf5ea555afe62c5055b4188cfc54c7f98bf/tla) | 10,539 NNS and 92,392 SNS states under [these process bounds](check.py). Separate witnesses reach a funded neuron in each model. | Upstream deadlock checking is off. The SNS PlusCal and generated TLA+ have a translation warning. We checked the published TLA+ only. Neither model proves SSGI's transition. |
| [Governance model](train.py) | 64 training prompts, 48 evaluation prompts, 576 decoder features, eight subject scores and one binary score. [Weights](weights.json) and [predictions](trial.json) are public. | The 134,515,008-parameter SmolLM2-135M-Instruct base stays frozen. The heads are trained off-chain. The system does not generate Lean proofs autonomously. |
| [Training Lab replay](live.mjs) | Seven deployed SSGI departments reproduced 24,576 advisory votes from 512 classifiers across 48 question texts. | A single organization operates the departments. The vote concerns investigation only. |

The browser verifies the saved [formal record](formal.json) and [prediction record](trial.json) and rescores the cases locally. The lab runs the proof tools and model inference off-chain. Receipt hashes check reproducibility against this release. They cannot independently attest to a build.

## Release

The [dashboard build](https://github.com/adecker-web/icp-governance-lab/actions/runs/52909971587) matched the bytes served by the existing dashboard canister `r5xd5-ziaaa-aaack-qaaiq-cai`. Only the HTML, JavaScript and stylesheet changed. No canisters were added. Controller lists and subnet assignments were unchanged for all 52 checked canisters, and the separate observation trial retained its original schedule.
