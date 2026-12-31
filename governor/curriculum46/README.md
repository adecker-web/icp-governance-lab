# Phase 46 · Learning which governance questions to ask

[Live simulator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?curriculum46) · [Results and 200 proof links](DASHBOARD.md) · [Protocol](PROTOCOL.md) · [Learned rule and joint proof](Release.lean) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-curriculum46-verify.yml)

An active learner designs seven-seat review panels, predicts whether each panel meets the [SSGI proposal](../../MISSION.md), then requests a verified answer. It knows the seven features and that each must clear a minimum. It learns the thresholds by eliminating rules contradicted by Lean-checked examples. The proposed thresholds and how to measure them are human design choices. This experiment tests whether the learner can recover a fixed rule efficiently.

## Findings

| Method | Questions to identify one rule | Unseen panels correct after 24 | Combined decisions correct after 24 |
|---|---:|---:|---:|
| Even split | 14 | 128 / 128 | 128 / 128 |
| Error-guided | 15 | 128 / 128 | 128 / 128 |
| Random disagreement | 797 rules remained | 98 / 128 | 110 / 128 |

Both targeted strategies briefly fell from 117 correct panel decisions to 116 after six questions. By 12, each majority was correct on all 128 unseen panels and all 17,836 feasible count profiles. The four remaining error-guided rules still disagreed on 18 test panels. Three further answers identified a single rule. The even-split strategy needed one fewer question in this run. A single deterministic comparison cannot establish a general advantage.

In [lesson 5](Training.lean#L43), seven approvals looked sufficient to the error-guided learner, but a single provider occupied three seats. The verified rejection eliminated 637 candidate rules. In [lesson 6](Training.lean#L54), the learner reduced that concentration to two seats and discovered that its new prediction was too strict. Each subsequent question used only previous verified feedback.

The panel and payments have separate outcomes. Of 128 held-out panels, 36 passed the review rule. Of 128 batches, 64 were fully payable. Only 23 met both requirements. The Phase 45 classifier matched all 1,344 payment decisions and reasons. The combined test requires a valid panel and a successful payment sequence. This is a proposed research exercise, with no right to vote or settle claims.

## How training works

1. [Freeze the exercise](https://github.com/adecker-web/icp-governance-lab/commit/b824148f6f31dceb39ec55947201691bacf34326). [design.py](design.py) defines 17,836 feasible profiles. It reserves 128 entire profiles and materializes nine through twelve claims per test. A profile can still be a possible *rule* even if its corresponding question is reserved. No reserved panel is queried during training.
2. [search.py](search.py) starts each learner with all possible rules. Each one puts minimum values on evidence, mandatory checks, seats outside the largest provider and common-owner groups, number of families, yes votes and distinct approving families. The majority predicts and ties hold. A bit set keeps track of surviving rules. All three methods score the same domain with their own exclusions and budget.
3. The allowed number of changed counts rises from two to four to seven relative to a fully diverse, unanimous panel. Selection precedes verification. The even-split method minimizes the difference between the two groups of candidate rules. The error-guided variant favors a small change from the most recent failure among similarly informative questions. The randomized control samples questions that distinguish at least two rules. Once a method identifies a unique policy, further questions check it.
4. [proofs.py](proofs.py) checks the roster, counts and answer against [Panel.lean](Panel.lean). [train.py](train.py) releases each round's labels only after the check succeeds. The [training evidence](Training.lean) covers 72 questions and 12 mistaken predictions across methods. The same profile may be selected by different methods. [course.json](course.json) records all questions, prior predictions, feedback and counts.
5. [Freeze the predictions](https://github.com/adecker-web/icp-governance-lab/commit/83b6894f9ceee21cec5554513004ce0651593d2f) before opening the evaluation. [frozen.json](frozen.json) includes checkpoint fingerprints, votes, predicted payment sequences and test inputs. [score.py](score.py) replays these records, checks panel and batch proofs, and compares independent arithmetic with the [Lean evaluator](Enumerate.lean) on one concrete roster per feasible count profile. This last check includes training questions. Only 76 profiles pass, so the exhaustive accuracy alone would mask an overly restrictive policy.
6. [certificate.py](certificate.py) inserts the sole remaining error-guided profile into the [proof template](Release.template). Lean checks [panelAgreement](Release.lean#L9) for arbitrary panels and [releaseAgreement](Release.lean#L45) for arbitrary finite batches on safe books. An ambiguous rule cannot be certified. The ordinary browser [replay](review.mjs) uses multidimensional prefix sums to recompute all 72 elimination counts and the checkpoint predictions independently of Python.

## Scope and operation

Training runs in bounded, repeatable cycles off-chain. The procedure reads the seven SSGI Training Lab departments and matches 24,576 binary responses against the frozen decoder and 512 classifiers. The votes feed the existing payment model. Panel learning uses symbolic rules. The base language model stays frozen. No timer, autonomous deployment, canister creation, election or transaction is enabled.

The proof relies on correct reviewer identities and family, provider and owner labels, as well as the [Phase 45 assumptions](../learn45/README.md) about ticket authentication, backing, spending, issuance, and fixed descriptions. It does not establish that an actual review panel is independent or that the proposed policy is desirable. The seven departments belong to SSGI, which represents one reviewer.

## Reproduce

Use Node 24, Python 3.12 with NumPy 2.3.5, GNU C++ and Lean 4.19.0 on Linux. See the [read-only workflow](../../.github/workflows/icp-curriculum46-verify.yml) for the verified toolchain.

```sh
cd governor
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test46
make verify46
```

- `make test46` needs only the Node dependencies. It checks the archived evidence, dashboard and proof index offline.
- `make refit46` restores the frozen decoder, reads the seven departments, rebuilds the proofs, trains all three methods, scores the sealed predictions and tests invalid inputs. It requires network access. Any divergence from a public artifact aborts the run.
- `make verify46` runs both and tests the production dashboard and prior interfaces. All generated data stays in ignored build directories. None of these targets deploys anything.
