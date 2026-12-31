# Phase 44 · Automated theorem search for the staking exit

[Try a rule](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?proof44) · [All 35 results and proofs](DASHBOARD.md) · [Study plan](PROTOCOL.md) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-proof44-verify.yml)

**When could paying one claimant prevent a second valid claim from settling?** We studied the ledger proposed in [Phase 43](../formal43/Exit.lean) after a verified handover ends governance staking and new voting rewards. Nothing in this experiment can authorize a payment, issue a vote or change a neuron.

The simplest mistake is to combine balances that must stay separate. Suppose one unit of nICP is redeemed first and a different ticket requests the single remaining unit of cICP. The model first demanded that the cICP balance cover both amounts. Lean [refuted that extra restriction](Evaluation.lean#L252) and [proved the exact rule](Evaluation.lean#L224). Each redemption must qualify on its own, and the tickets must have different IDs. The first redemption does not touch cICP backing.

## What the search found

| First request and second claim | Extra condition for the second to remain payable |
| --- | --- |
| Two different payable operations | Different ticket IDs |
| Two withdrawals, two maturity conversions or two redemptions of the same type | Different IDs and a sufficient balance for the sum |
| Two service bills, including a provider bill followed by an AI review bill | Different IDs, sufficient cash for both and sufficient unspent budget for both |
| A prohibited new voting reward or higher limit, then any valid claim | None. The prohibited request leaves the ledger unchanged. |

These equivalences assume a safe opening book, positive natural-number amounts and a second ticket payable on the opening book. A payable first operation must also qualify on that book. The model has one global list of spent IDs. Ticket identities, amounts and payees are authenticated outside the model.

## Did learning help?

| Method on 12 held-out pairs | First rule correct | Too weak | Too strict | Attempts through proof |
| --- | ---: | ---: | ---: | ---: |
| Fixed order, beginning with no extra condition | 4 | 8 | 0 | 22 |
| Most frequent training rule first | 6 | 2 | 4 | 20 |
| Learned ranking first | 7 | 0 | 5 | 17 |

All three searches reached the 12 exact rules. Each of the learned ranking’s five errors took one counterexample to correct. A weak rule can let an impossible claim through. A strict rule can block a valid one. The frequency comparison starts with different IDs and falls back to fixed order. That fallback is an additional descriptive comparison. The [plan](PROTOCOL.md) specified its first guess.

**The model saved five candidate attempts versus fixed order and three versus the frequency comparison.** These are counts of logical attempts. Certification checks every alternative in every case. This run establishes no wall-clock speedup. On the 23 training pairs, 21 first choices were correct. The 12 held-out pairs reuse familiar operations. This small test cannot establish general reasoning gains, production readiness or superiority to experts.

## How a conjecture becomes a proof

1. The [protocol commit](https://github.com/adecker-web/icp-governance-lab/commit/c426d02709a72fdd4a882f9f0dd6d5fb89b991dd) defines the split and the three allowed conditions. Provider and AI bills share the invoice operation. The 48 prompts reduce to 35 ordered pairs before splitting.
2. The [search](search.py) tries combinations of these conditions. A counterexample rules out every guess making the same mistake. The [generator](synthesize.py) turns a survivor into a Lean equivalence and generates a concrete disproof for each wrong alternative. Ambiguous survivors, missing checks, warnings and unexpected proof dependencies block certification.
3. The [ranker](learn.py) fits three linear outputs to the 23 training results. The training labels are the conditions left after the failed alternatives were eliminated and the survivor was proved. SmolLM2-135M-Instruct stays frozen. The [sealed ranking](https://github.com/adecker-web/icp-governance-lab/blob/57ff023223c01379cb598a4d0c8f9177d52bb645/governor/proof44/proposal.json) includes weights, integer scores, feature fingerprint and proposed order for all pairs. Evaluation counterexamples update only the remaining candidates for that pair. They never update the fitted weights.
4. The [fresh search](prove.py) proposes and prunes before reading any answer key. It compares its attempts with the [published record](record.json). The [direct Lean run](Replay.lean) evaluates the original ledger and conditions separately on 9,180 small examples, including 3,160 held out. The generated universal proofs cover arbitrary books meeting the assumptions.
5. Lean checked [23 training rules and 85 refutations](Training.lean) and [12 evaluation rules and 48 refutations](Evaluation.lean). All 35 rules also have a positive example. The audit accepts only standard Lean dependencies on `propext`, `Quot.sound` and `Classical.choice`. A negative test adds the incorrect funding requirement to the nICP and cICP rule and checks that Lean rejects it.

The proof scripts come from templates within the fixed grammar. This is bounded theorem synthesis. For a known operation and ledger, apply the ledger transition directly. Neither these theorems nor the [separate Phase 43 model checks](../formal43/) prove a deployed implementation, timely settlement, independent governance or the safety of a protocol handover.

## Reproduce the experiment

Run the following from `governor/` on Linux x86-64 with Node 24, Python 3, a C++20 compiler with OpenMP, curl and Lean 4.19.0. The [read-only workflow](../../.github/workflows/icp-proof44-verify.yml) pins the Lean distribution and dependencies.

```bash
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test44
make verify44
```

- `make test44` checks archived evidence and all 168 interactive alternatives. It works offline after dependency installation.
- `make proofs44` runs both searches, Lean proofs, direct ledger comparisons and negative controls. It needs Python and Lean only.
- `make refit44` also restores the frozen decoder, retrains the three outputs, checks the published files byte for byte and recomputes all 105 scores in JavaScript.
- `make verify44` also builds the site, checks the earlier formal dashboard and queries the seven existing Training Lab departments. They reproduced 24,576 advisory votes on 48 prompts. All 512 classifiers share SSGI control. The votes play no role in the proofs.

The browser checks the saved fingerprints, replays the rankings and validates counterexamples locally. It never sends tickets to a ledger. The model and Lean run off-chain. The 90-day observer and prior models are separate from the dashboard.

## Challenge an initial rule

```bash
python3 proof44/prove.py NC --guess 3
python3 proof44/prove.py II --guess 1
```

Use W for withdrawal, M for old maturity, N for nICP, C for cICP and I for a service bill. The first operation may also be V for a new voting reward or H for a limit increase. Add 1 for separate IDs, 2 for combined funds and 4 for a combined spending limit. Only a second invoice permits 4. Omit `--guess` to start with the frozen ranking.

The command prints the refuted guesses and the final certified condition. Inspect `build/44/Probe.lean` and `build/44/Probe.log` for the generated declarations and dependencies. Each probe replaces those local files.
