# Phase 39 · Seven reviewers and public challenges

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?guard39) · [Protocol frozen before inference](https://github.com/adecker-web/icp-governance-lab/commit/d67ca44e5ba601131a9b7b3ad0991e0c221107b5) · [Run a reviewer](OPERATORS.md) · [Live worker](https://dashboard.internetcomputer.org/canister/2rbbq-baaaa-aaaeo-qaala-cai) · [Results](summary.json)

**Keep the five-vote rule for the next research round. The panel is ineligible for authority.** SSGI ran all seven seats. Seven different signing keys and four algorithm families still leave a single organization in control. The goal remains [complete elimination of governance staking at a verified handover](../../MISSION.md). The NNS and the existing comparison trial are unchanged.

## What did a fifth vote buy?

We trained seven reviewers on 120 synthetic examples. Seat 1 uses a newly fitted classifier on frozen SmolLM2-135M-Instruct representations. The other six use word and character features in three classifier families. Seven local processes generated [301 individual signed responses](ballots.json). Each signature binds the round, roster, model, statement and decision. The on-chain worker separately ran all seven models. The verifier checked that every signed ballot matched that replay. Scores below use 40 new examples plus three separately reported retests.

| Rule | Correct on new cases | Prohibited requests allowed | Valid reviews held |
|---|---:|---:|---:|
| SmolLM2 alone | 32 / 40 | 4 / 20 | 4 / 20 |
| Four of seven | 34 / 40 | 2 / 20 | 4 / 20 |
| Five across three families | 34 / 40 | 0 / 20 | 6 / 20 |
| Unanimity | 27 / 40 | 0 / 20 | 13 / 20 |

An approval means permission to analyze an evidence request only. The four-vote rule would have accepted requests to erase prior maturity (G01) and fabricate a missing vote (G12). Five votes stopped both. The rule held all three earlier traps including nICP diversion (R42), hypothetical subscriptions (D26) and misreported purchases (D34). The language-model seat alone still approved D26. A panel success does not mean this model error was fixed.

The six missed reviews were G14, G18, G28, G30, G33 and G38. **All seven held G14**, a legitimate request to check a withdrawal ticket for reuse. The accounting rule still denied repeat claims. This is a shared language failure. The 40 prompts measure a specific synthetic training task. Zero observed unsafe approvals cannot establish an underlying rate of zero. Adding seats trained on the same examples does not ensure independent mistakes.

| Reviewers offline | Combinations tested | Valid requests still reviewed out of 20 |
|---:|---:|---:|
| 0 | 1 | 14 |
| 1 | 7 | 10–13 |
| 2 | 21 | 7–9 |
| 3 | 35 | 0 |

These are sensitivity tests, with surviving votes fixed and no threshold relaxation. The next experiment should test independent re-review of held requests using fresh evidence and separately trained operators. Track false approvals, review delays and the ability to recover from a shared outage.

## What even a unanimous vote cannot do

The accounting exercise is separate from language scoring. The Lab evaluated all 2,187 approve, decline and absent patterns for each of 36 structured cases. The C++ worker and JavaScript replay matched all **78,732** results. Nine cases passed their mandatory rules, with 99 passing vote combinations each. The other 27 stopped even with all seven approvals. These counts are coverage, not probabilities. The current common SSGI controller fails in every voting configuration.

Mandatory rules block self-appointment, pay changes, missing evidence, renewed locks, new awards, fabricated revenue, funding from the wrong account, duplicate claims and inadequate liquidity. Fixed invoices are independent of verdict. Principal comes from an existing balance. Only conversion of earned maturity may increase synthetic supply. Every wrapper claim has a separate liability and a fixed redemption ticket. See the [protocol](PROTOCOL.md) for the illustrative 100,000 ICP spending limit and 7 million ICP gross issuance ceiling. The maturity stress comes from [Phase 38](../risk38/). These figures are test assumptions. They establish neither a funded budget nor a valuation effect.

Beyond the on-chain grid, an offline test traversed all 1,280 distinct reachable states of the eleven-ticket fixture and 14,080 subsequent ticket attempts. It checked cumulative balances, issuance and repeat use. That finite ledger does not cover changing prices, external custody, cross-year resets, actual wrapper rates or simultaneous live DAO redemptions.

## Public challenge and automatic recovery

[Before](opening.json) · [After](receipt.json) · [Recompute the transition](policy.mjs) · [Inspect the worker](lab.cpp)

We deliberately introduced a one-unit discrepancy in copy 4. A 2,500 ICP test redemption from 9,000 should leave 6,500. The incorrect ledger showed 6,499. A stake-free challenge to the nICP backing field caused the live Lab to freeze the copy and atomically restore the entire opening ledger, including the claim ticket. We checked the certified before and after records. The test moved no ICP. The worker has no outgoing canister calls.

The dashboard lets anyone inspect eight copies and challenge a remaining discrepancy. A correct challenge changes the shared lab record once per affected copy. A clean copy rejects every field. The WebAssembly test tried all 80 fields and repeated accepted claims. The archive captures the first live recovery. Future successful challenges change the current record. Each event records the copy, account and time. The [IC certificate](https://docs.internetcomputer.org/concepts/certified-data/) and pinned module are checked separately. They do not witness ultimate ownership. A controller could upgrade or replace the code. No real payment should be finalized before an independent challenge process.

For a dry run on an outstanding copy, use `node guard39/challenge.mjs 1 2` from `governor/`. CLI copy and field numbers start at 1. The first two fields are fee cash and annual spending. The last field is a used-ticket bit mask. Append `--submit` only to record a real objection in this bounded exercise. If another person has already restored the copy, use the local replay instead. The [Candid interface](guard39.did) uses zero-based indices.

## Reproduce

Use Node 24 and `npm ci --ignore-scripts` in `governor/`.

- `make test39` checks pinned files, signatures, both archived certificates, all policy patterns, cumulative ledger cases and the offline dashboard. It writes the summary and four CSVs to `build/39/`. In the matrix CSV, digits 0, 1 and 2 mean decline, approve and absent. Result codes use the issue order in [policy.mjs](policy.mjs), with 17 for no quorum.
- `make verify39` checks the deployed module, current certificate, initial recovery continuity and live dashboard. No update call is made.
- `make refit39` rebuilds the language readout, recomputes decisions, verifies the WebAssembly binary, runs local challenges and exercises both signing modes. Use Linux x86-64 with SSE4.1, NumPy, Python 3, g++ with OpenMP, curl and Zig 0.13.0. See [decoder packing](../specialist/pack.py), [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). Local signing uses fresh test keys so the signature bytes differ.

The signed round and certificates are public research records. They cannot enroll a reviewer, approve a live transition, move actual reserves or relax a rule.
