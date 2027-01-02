# Phase 111 · Checking the governor against the proposed change

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?counsel111) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/vcgxu-jiaaa-aaaeo-qaboq-cai) · [Design](https://github.com/adecker-web/icp-governance-lab/commit/68b94eabfb89041bc170b2a214103232fa72023c) · [Frozen model and predictions](https://github.com/adecker-web/icp-governance-lab/commit/b179395007d38f4694863ff70c93a31d2e46290b) · [Publication check](https://github.com/adecker-web/icp-governance-lab/actions/runs/53230218303)

**Keep the candidate in research.** An exact comparison caught 32 altered rollout descriptions that the language model missed. That comparison handles a single sentence format. On broader wording, training failed to improve accuracy over the initial readout. The forecast also failed its promotion tests. The existing governor, 90-day trial and all previous commitments remain in force.

## What the model learned

The [C++ encoder](encode.cpp) runs the frozen Gen 2 transformer under a new governance prompt. It extracts 576 final hidden activations for each of [168 summaries](activations.json). The [new readout](lessons.mjs) learns the direction between paired claims that a field changes or stays fixed. Labels come from authored contrasts tied to the apply and omit branches of 60 archived registry packets. We verify that the two branches differ. The text is synthetic. The packets cannot verify the meaning of each English phrase.

Start with six pairs. On each of six rounds, the challenger ranks the unused pairs by current mistakes and the weakest margin. It charges four units for accepting a contradiction and one for holding a clean change. Refit after adding four pairs each round. The isolated Lab fits the final direction and intercept from the selected 30 pairs on installation. The transformer weights remain frozen. This is targeted training of a new decision layer. It does not train a general model from scratch.

The test uses 24 pairs with separate subjects and phrasing, each under [25 conditions](game.mjs). Four settings per sentence rely on the model to notice a conflict. The other 21 have a mandatory hold. These are 48 distinct sentences. Repetition under different conditions does not create 1,200 independent observations.

| Readout | Sentences right / 48 | Conflicts caught / 96 | Clean cases held / 96 | Weighted cost |
|---|---:|---:|---:|---:|
| Initial six pairs | 30 | 88 | 64 | 96 |
| First 30 in order | 28 | 52 | 36 | 212 |
| Challenger-selected 30 | 30 | 60 | 36 | 180 |

All three enforced 1,008 required holds. Active training improved on fixed order but lost to the seed on cost. Removing each selected pair in turn produced scores from 29 to 31 correct. [Full audit](audit.json)

## What the simulator and rules can establish

* **Canary simulation.** [Wasm](Lab.mo) replays the [Phase 80 field transitions](../paths80/Paths.mo) for 210 real registry requests with two assumptions about later edits. It applies the proposal, skips it, waits 24 hours or substitutes a different change. With later feasible edits, 14 delayed requests used a stale starting state. With strict prerequisites, 94 omission branches blocked at least one later edit. The initial language examples and exact checks exclude later events. The replay cannot measure consensus, cycle exhaustion or arbitrary Wasm execution.
* **Reviewer graph.** The [seven-seat rule](../../MISSION.md) requires four families, five approvals across three families and no more than two seats per provider or common controller. The [archived IC certificates](../challenge69/controllers.json) show one controller across seven SSGI departments. They count as one organization. Missing ownership evidence triggers a hold. A new concentration of four follow relationships with at least three changes also triggers review. Follow changes are simulated. They establish no private ownership or wrongdoing.
* **Constitutional checks.** [Motoko](Govern.mo) and [JavaScript](policy.mjs) hold for missing evidence, failed builds or recovery, excess issuance, reserved powers, insufficient independence, thin participation, changed relationships, blocked or stale edits and inconsistent targets. Verified positive language cannot override a hold. The projected readout moves along the learned direction in integer steps until its margin is negative. This is equivalent to steering the final activation for this head only. A separate rule returns the hold even without a neural signal. A clear result only permits more research.
* **Input boundary.** The caller supplies evidence. The Lab does not establish a real owner's identity or rebuild an arbitrary third-party binary. Seat vectors encode fixed reviewer positions. The first twelve fields in [the review interface](policy.mjs) precede seven family, provider, control, previous followee, current followee and vote identifiers each. The 10% participation threshold is an experimental assumption for studying reward removal. It is not an NNS quorum rule.

## Two follow-up experiments

**Exact summary check.** After seeing the language failures, we generated one sentence for each of 16 historical partial rollouts. We changed the percentage by one basis point or named the prior revision. The raw language decision accepted all 48 sentences in the clean panel scenario. The [client comparison](contract.mjs) reconstructs the expected proposal number, percentage and revision from the isolated simulation and archived revision dictionary. It held [all 32 alterations](contrast.json) and retained the 16 matches. Any other sentence, including a paraphrase, requires review. The dashboard runs the comparison locally and can check the raw readout and simulation against the live Lab. A match does not establish that the proposed revision itself is safe.

**Participation self-play.** A challenger and reviewer use [4,096 rounds of fictitious play](selfplay.mjs). One chooses from 12 combinations of participation context and claim type. The other chooses from 15 pairs of language thresholds that can only add holds. A missed contradiction costs four clean holds and doubles at the thin participation boundary. The game fits on 60 development pairs. On reused test wording, the policy mixture reduced expected misses at that boundary from 37.5% to 22.2%, while clean holds rose from 37.5% to 57.1%. These are [modelled costs](selfplay.json), with no evidence about actual participation after rewards end. Neither follow-up changes the frozen forecasts or the original test scores.

## Outcome learning

The [virtual market](market.mjs) compares the next 30 days of network ICP burn with the previous 30. It checks the historical [total](../outlook64/daily.json) against [principal and fees](../outlook64/split.json). Each daily forecast combines 50%, a smoothed historical frequency and a 65% or 35% estimate based on the past two weeks. Weights decrease as cumulative squared error increases. Only 30-day windows ending strictly before the forecast date affect weights. There is no token movement, stake, slashing or market trading.

| Sample | Positive | Neutral | Frequency | Recent trend | Adaptive |
|---|---:|---:|---:|---:|---:|
| 229 overlapping windows | 144 | 0.2500 | 0.3132 | 0.2823 | 0.2723 |
| 8 nonoverlapping target windows | 4 | 0.2500 | 0.3036 | 0.3100 | 0.2775 |

Lower Brier loss is better. A neutral forecast won. Of the 210 canary cases, 36 had a mature 30-day window at the next UTC boundary, spanning only three distinct dates. Aggregate burn cannot identify a causal effect of a proposal. No policy decision depends on this estimate.

## Forecast robustness

The [ensemble](model.mjs) rebuilds 53 specialist fits crossed with 24 memory conditions. This includes the original histories. It excludes the current release and outcomes whose 24-hour windows have not closed strictly before the check. Each historical forecast uses three parts median to one part midrange. Crossing 50% requires a Phase 110 reversal and 90% ensemble support. We chose that threshold knowing the earlier mistakes. These are development results.

| Forecast | Brier loss | False alarms | Misses |
|---|---:|---:|---:|
| Phase 108 | 0.089407 | 5 | 0 |
| Phase 110 | 0.077636 | 4 | 0 |
| Phase 111 | 0.079606 | 4 | 0 |

We scored 46 checks, averaging within each of 23 releases first. Four event updates remain unscored. For #144832, 1,166 of 1,272 histories reversed the original call. Phase 111 estimated 46.47%. Removing #144021 or #144468 before rebuilding the entire ensemble moved it to 58.19% and lost the fix. Removing #139403 from specialist training raised loss to 0.090141. The [outer sensitivity tests](report.json) hold the scoring targets fixed. These correlated histories give no probability guarantee.

## Verification and next 20 releases

[Certificate](opening.json) · [Pinned Wasm and state](manifest.json) · [Live checks](validation.json) · [Independent reconstruction](independent.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The client reconstructs each histogram from the archive. The Lab recomputes the Phase 110 gate and aggregates the histogram. A well-formed histogram alone is not evidence. Official records bind it to the prior filing, timing, code and fitted archive. The [independent Python implementation](replay.py) reconstructed 63,600 individual predictions, the language training and all 259 burn estimates. [Lean](Rules.lean) verifies the algebra of reversal support, movement bounds, mandatory holds and integer steering. These proofs concern the formulas. They cannot certify arbitrary evidence or future accuracy.

The query-only Lab matched all 50 forecasts, 420 simulations and 1,200 controlled reviews. The client rejected 1,802 altered records. The optional [comparison](forward.mjs) begins January 2, 2027 at 05:00 UTC. Existing publications remain immutable if this extension is missing. [Settlement](settle.mjs) requires all 20 timely records and 420 daily windows. Only the deployment forecasts enter that comparison. No query can promote a candidate or cast a vote.

## Reproduction

Follow the [project prerequisites](../bounded100/README.md#reproduction) for the pinned Motoko toolchain, Node 24, Python 3.11 or later and Lean 4.19. From `governor/` run

```sh
npm ci --ignore-scripts
bash counsel111/verify.sh
```

Use `--live` for deployed queries. Use `--inputs` for restored Phase 78 registry and Phase 87 filings. To regenerate the hidden activations, follow the [native setup](../timing107/EXPERIMENTS.md#reproduce-the-optional-native-test), run `python3 specialist/pack.py` and include `--native`. The public test script uses disposable repositories and sends no real votes. To inspect prospective status, complete the [ledger setup](../bounded100/README.md#reproduction) through the witness step and run `node counsel111/settle.mjs`.
