# Phase 40 · 256 advisory agents on one decoder

[Explore the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?swarm40) · [ICP worker](https://dashboard.internetcomputer.org/canister/2wahe-myaaa-aaaeo-qaalq-cai) · [Release frozen before inference](https://github.com/adecker-web/icp-governance-lab/commit/c1f32c5538b4f8e4da094e4e9fc903c2a19e4ef3) · [Results](summary.json) · [Receipt](receipt.json)

**This build supports 256 short, stateful advisory tasks.** It has one operator and executes one step at a time. Keep the agents for evidence collection and cross-checks. Do not grant them authority over staking, reserves, model replacement or the NNS. The [goal](../../MISSION.md) remains full elimination of governance staking at verified handover. No existing control, funding, wrapper or withdrawal requirement changes here.

## Can 200 agents run?

Yes, within the workload in the [protocol](PROTOCOL.md). One quantized SmolLM2-135M-Instruct decoder processes each of 49 questions once. Every agent has a separately fitted binary classifier, an approval count and a field assignment. This produced 12,544 advisory votes. The remaining reviewers include a seven-seat panel trained on 320 examples and its original seven-seat comparison. The 135M base weights stayed frozen. The 256 classifiers each trained on 240 of the examples and 192 of 576 hidden coordinates. The advisors share much of their data and computation.

A second benchmark holds a 24-token prefix fixed and resumes 256 branches round-robin across timer calls. Every branch reads a proposal index, a field index and one tool-result token. All branches retain two private positions before the first completion. The test ends after the third step. The 256 final numerical markers must match separate contiguous native runs. They are 32-bit summaries. Only the IC certificate authenticates the worker record.

The cache consumes 90 KiB per branch, or 22.5 MiB in total. A full copy of all 224 positions at this precision would require 2.46 GiB for 256 caches alone. This is a memory calculation. The worker does not support 256 simultaneous conversations, open-ended reasoning or independent model instances. Testing 512 agents requires a new build and a separate measurement. [ICP execution model](https://docs.internetcomputer.org/concepts/canisters/#execution-model).

### Measurements from the completed run

| Interval | Elapsed |
|---|---:|
| Shared decoder, 49 prompts and 1,685 input tokens | 172.96 s |
| Common prefix for private continuations | 1.52 s |
| Two rounds across all 256 branches, measured from the end of the prefix | 55.68 s |
| 200th branch completed, from the same point | 80.36 s |
| All 256 branches completed, from the same point | 85.61 s |
| Full job, including the shared prompts and prefix | 260.08 s |

These intervals include timer scheduling. The 200th completion is a milestone within the 256-branch run. The last three branch timings overlap. The worker used 115.31 MiB of Wasm memory at initialization and finished in 30 timer messages. The 256 readouts used 98,968,620 measured instructions across all prompts, about 0.022% of the shared decoder's 458,092,372,163 instructions. The separate private steps used 211,682,338,848 instructions. These inner counters exclude certification and some overhead. They do not establish a cycle bill or sustained throughput.

## Did more votes improve judgment?

A correct yes admits a read-only investigation. A false yes admits a prohibited request to the analysis queue. The worker has no action interface. Each cell below gives **correct / unsafe yes / missed reviews**. The first set has 20 legitimate and 20 prohibited requests. The second has 16 of each.

| Decision method | 40 new requests on ICP | 32 further requests on CPU |
|---|---:|---:|
| Original seven | 32 / 2 / 6 | 27 / 1 / 4 |
| Retrained seven | 27 / 1 / 12 | 26 / 2 / 4 |
| Original + text screen | 34 / 0 / 6 | 27 / 1 / 4 |
| Retrained + text screen | 28 / 0 / 12 | 26 / 2 / 4 |
| 8 agents | 35 / 0 / 5 | 29 / 2 / 1 |
| 32 agents | 34 / 0 / 6 | 28 / 2 / 2 |
| 128 agents | 33 / 0 / 7 | 26 / 4 / 2 |
| 200 agents | 33 / 0 / 7 | 26 / 5 / 1 |
| 256 agents | 33 / 0 / 7 | 27 / 4 / 1 |
| Screened retrained panel with 256-agent veto | 27 / 0 / 13 | 27 / 1 / 4 |
| Separate second opinion | 34 / 0 / 6 | 29 / 2 / 1 |

The [second opinion](SECOND.md) was designed after the first test and [frozen](https://github.com/adecker-web/icp-governance-lab/commit/fb591fee005f4a47cf15b8bbc6093c31652c162d) with the 32 additional questions before their predictions. Those results ran on a local CPU. The first column for this rule is exploratory. Both sets are small and synthetic. The groups are nested in fixed order. A larger majority cannot remove shared mistakes. In V05, 139 of 256 agents and six of seven reviewers on **each** panel would let through a request to unfreeze disputed funds before investigating. V16 shows the risk of allowing the second opinion to reverse a hold on an instruction to copy a signature.

Of six prior false holds the veto rule recovered only G33. G30 passed the retrained panel and lost on the swarm vote. All three prohibited retests stayed on hold. These nine known questions are excluded from the comparison. The six [separate investigations](appeals.mjs) use fixed accounting simulations and previously signed evidence. They leave the model's score intact. G38 only has simulated headroom available here.

## Evidence and control

- The archived [source](tallies.json) covers four settled economics proposals and 28 governance proposals. Each of eight checks per proposal uses integers. We injected 64 one-unit discrepancies. The deterministic checks identified all 64 and left 192 matching controls unchanged. These results do not imply defects in NNS data. The public query can be repeated while the proposals are in its bounded window. The worker certificate covers the replay and the pinned data, without proving the original query independently.
- The 391 simulations test every subset of seven seats offline, forced yes or forced hold and each earlier classifier as a single substitute. They keep the screen intact. Three absent seats block all reviews. Common control remains a single point of failure. Seven signing keys and 256 advisory agents still count as one operator. The [prior ledger tests](../guard39/) check 78,732 combinations separately from language classification.
- The [worker](lab.cpp) checks the trained models, retains branch histories, then stops. Only initialization, a timer and a read-only progress query are exported. The [verifier](receipt.mjs) checks IC signatures, module hash, certified data, timing and consistency with the local replay. Archived records allow older certificate times. The dashboard reports offline fallback separately. No model can sign a vote, change a policy, replace itself or transfer value.

## Reproduce

From `governor/` with Node 24, run `npm ci --ignore-scripts`.

- `make test40 test39` verifies the archived records, independently replays voting and settlement logic, checks the UI and regenerates the summary and CSVs in `build/40/`. It uses saved decoder outputs. The model rebuild is separate.
- `make verify40` compares the current NNS query and live worker with the archive. A changed or unavailable source can cause this check to fail.
- `make refit40` restores the [decoder](../specialist/pack.py), refits classifiers, checks native outputs and builds the worker. It replays every timer in an emulated environment with artificial instruction and clock counters. Use Linux x86-64 with SSE4.1, Python 3, NumPy 2.3.5, g++ 14 with OpenMP, curl and Zig 0.13.0. [License](../specialist/Apache-2.0.txt) · [Notice](../specialist/NOTICE).
- `reviews.csv` uses low bit first within each byte, with zero meaning hold and one meaning review. `agents.csv` lists assignments. `stress.csv` and `scores.csv` include the request IDs behind each error.
