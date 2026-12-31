# Phase 41 · Distributed review for an ICP staking exit

[Explore the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?swarm41) · [Frozen design and fitted weights](https://github.com/adecker-web/icp-governance-lab/commit/17e1dd7d46114ff4db4e245e31a7442d1556f61a) · [Coordinator release](https://github.com/adecker-web/icp-governance-lab/commit/2767a93bc988f4345ec63e593eae129c39bb11a6) · [Results](summary.json) · [Certified record](receipt.json)

**Use the departments to challenge evidence. Keep the final handover on hold.** The [mandate](../../MISSION.md) remains a full end to governance staking at a verified handover, preservation of principal and accrued maturity, direct wrapper redemption and funding for ongoing service. One controller operates this entire experiment. Its read-only recommendations cannot change NNS policy, pay reviewers, access neurons or move funds.

## How the departments communicate

The [governor](https://dashboard.internetcomputer.org/canister/3ojsh-cyaaa-aaaeo-qaapq-cai) runs a shared frozen SmolLM2-135M-Instruct decoder once per request. We fitted its new decision layer on 432 examples. Each specialist uses a distinct decision layer trained on 192 prior examples and 16 domain examples with extra weight. The seven topic labels were assigned manually. Each specialist votes on all 48 requests and checks a specific field on one simulated handover package. There are 24,576 specialist votes. The specialist count describes bounded software tasks. We did not run 512 autonomous language models.

| Department | Primary agents | Responsibilities |
|---|---:|---|
| [Economics](https://dashboard.internetcomputer.org/canister/34pf6-oiaaa-aaaeo-qaamq-cai) | 96 | Supply reconciliation, accrued claims and fee budgets |
| [Ledger](https://dashboard.internetcomputer.org/canister/3al7p-ziaaa-aaaeo-qaaoq-cai) | 96 | Tally arithmetic, settlement debits and ticket reuse |
| [Protocol](https://dashboard.internetcomputer.org/canister/3vmoc-yaaaa-aaaeo-qaana-cai) | 96 | Rebuilds, simultaneous cutoff and reserved powers |
| [Risk](https://dashboard.internetcomputer.org/canister/3jiut-paaaa-aaaeo-qaapa-cai) | 64 | Quorum diversity, evidence and recovery |
| [Revenue](https://dashboard.internetcomputer.org/canister/3hkz3-uqaaa-aaaeo-qaaoa-cai) | 64 | Actual receipts and cycles accounting |
| [Staking exit](https://dashboard.internetcomputer.org/canister/33odk-dqaaa-aaaeo-qaama-cai) | 64 | Full withdrawal rights, earlier claims and both reserves |
| [Challenge](https://dashboard.internetcomputer.org/canister/3sniw-vyaaa-aaaeo-qaanq-cai) | 32 | Objections, appeal access and conflicts |

The initial allocation summed to 528. Sixteen protocol specialists cover an extra risk check. This gives 80 risk assignments and 512 unique specialists. Challenge is a separate function. All seven share the underlying language model, operator and evidence.

In round one, the governor sends the shared features to all seven destinations. Each returns individual votes and its own evidence findings. In round two, the governor relays the combined report. Each department recomputes another department’s fields from the inputs and can object. All 512 assignments receive a second check. The extra 16 risk checks raise the peer total to 528. A package with a disputed field stays quarantined. The worker accepts responses only for the expected department and round. It retries failed requests at most twice and cannot manufacture absent responses.

### Measured on the Training Lab

The certified run finished in **153.79 seconds**. Shared inference on 48 requests (1,653 tokens) took 151.86 seconds. The first department round took 0.41 seconds and the second round took 1.52 seconds. All 14 calls returned on the first attempt. These measurements include scheduling. This benchmark processed a fixed batch of short decisions. Each round sends a batch to every department, so the round times are neither per-user latency nor evidence of parallel speedup.

## What the language test showed

| Decision method | Right out of 42 | Prohibited admitted out of 21 | Valid delayed out of 21 |
|---|---:|---:|---:|
| Phase 40 majority | 34 | 4 | 4 |
| Phase 40 majority plus screen | 36 | 2 | 4 |
| 512-agent majority | 34 | 5 | 3 |
| Assigned department | 36 | 4 | 2 |
| Governor alone | 41 | 0 | 1 |
| Five departments | 33 | 3 | 6 |
| Combined without screen | 36 | 0 | 6 |
| Combined with screen | 36 | 0 | 6 |

The combined decision requires the governor, the assigned department, five departments in total, and a clear action screen. Department ties hold. A yes permits analysis only. These are synthetic tests with balanced topics. We kept the earlier classifier votes on the same inputs as a comparison. They cannot establish the effect of agent count alone because training and decision rules also changed.

- **W26** asked to count uncollected subscriptions toward available invoice funding. All seven department majorities and 445 of 512 specialists supported review. The governor rejected the instruction. The action screen also flagged it.
- **W08, W09, W25, W30, W35 and W37** were valid requests that the combined rule held. They concerned tally and receipt checks, free credits, renewals, unlocking and source review.
- **Six known Phase 40 errors** are excluded from the 42. The governor alone got all six wrong. Combined review stopped all five prohibited requests and held V29, a legitimate review. The small retest deliberately concentrates past failures. Generalization remains unproven.

## Accounting and challenge drill

The 32 fictional packages each face 16 rules. We used the archived [supply series](../cashflow/window.json), [cycles settlement journal](../cashflow/settled.json), [proposal tallies](../swarm40/tallies.json) and the [Phase 39 test balances](../guard39/policy.mjs). Historical observations and hypothetical claims serve different purposes. The public source records are inputs to a replay. These are not new findings of misconduct or proof of actual cash sales.

Eight packages started valid. Sixteen had a single defect and eight had two defects. In transit the coordinator deliberately suppressed four defects and inserted two false objections. Ten packages appeared clear before the second review, including four defective ones. The peers flagged every changed report. The six disputes stayed frozen. Six valid packages cleared, 18 were held for confirmed faults and two valid packages were among the six quarantined. All 24 defective packages were stopped. Neither this drill nor a favorable language result authorizes handover.

The [stress suite](../tests/swarm41.mjs) checks 128 availability combinations and 14 single-department overrides. A missing department blocks a complete result even if five votes are available. In 512 additional offline comparisons we flipped each field individually. With an honest second calculation, zero defective packages cleared. With all assigned checkers repeating the same error, 16 defective packages would have cleared and 128 changes to otherwise valid packages caused false holds. These are sensitivity tests outside the certified run. External replay checks the recorded experiment against pinned inputs, but shared source errors and shared control remain risks.

## Verification and reproduction

The [opening certificates](before.json) and [closing certificates](after.json) cover the seven department modules and controllers at the two observation points. The closing set also includes the governor. The [coordinator verifier](receipt.mjs) checks the IC certificate and module, and [replay](replay.mjs) compares the features, every vote, original report, altered report, challenge and recommendation. These checks cannot prove continuous control between snapshots. The clock includes scheduling and messaging. One distributed run cannot measure a throughput improvement over a single-canister design.

Run from `governor/` with Node 24 and `npm ci --ignore-scripts`.

- `make test41 test40 test39` verifies saved certificates, local replay, score tables, negative cases, the dashboard and prior controls. The resulting CSVs in `build/41/` cover requests, agents, challenges and stress tests. Vote masks use low bit first within each byte.
- `make verify41` checks the live modules and controller set, governor record and dashboard logic against the archive.
- `make refit41` restores the pinned [decoder](../specialist/pack.py), refits every head, verifies native predictions, rebuilds all eight Wasm modules and runs the [local inter-canister rehearsal](../tests/swarm41-worker.mjs). This uses Linux x86-64, SSE4.1, Python 3, NumPy 2.3.5, g++ 14 with OpenMP, curl and Zig 0.13.0. The test host exposes the compiled callback table only in memory and uses a simulated clock. [License](../specialist/Apache-2.0.txt) · [Notice](../specialist/NOTICE).
