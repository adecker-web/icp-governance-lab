# Phase 63 · Public prediction ledger

[Open the live ledger](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forecast63) · [Study plan](PROTOCOL.md) · [Opening CSV](opening.csv) · [Signed opening](opening.json) · [Proofs](Bounds.lean) · [Original observer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial)

The SSGI Training Lab issues dated probabilities for two questions. How long until the next public NNS filing? How long until the next application or protocol canister management filing? The model forecasts activity. It gives no recommendation on passage, economic value, trading or the merits of a proposal.

The [study plan](https://github.com/adecker-web/icp-governance-lab/blob/a7a5c4995c11692ec9c6856d665448417a495077/governor/forecast63/PROTOCOL.md) came before the replay. The [frozen model](model.json) and the [deployed code](https://github.com/adecker-web/icp-governance-lab/tree/d5f43806d8bc57c2c317ff6098bd076a174055ac/governor/forecast63) preceded the first forecasts. A startup decoding error was fixed before the first successful read. No earlier slots were filled.

## Opening record

The first pair was issued December 31, 2026 at 19:24:12 UTC. The IC certified the [opening snapshot](https://github.com/adecker-web/icp-governance-lab/blob/c5a32c74ca6ed8863b9d1680a6b1e8d4afade768/governor/forecast63/opening.json) at 19:24:36 UTC. Both questions used proposal 145778 as the last known qualifying filing.

| Probability of at least one new filing | 6 hours | 24 hours | 72 hours | 168 hours |
|---|---:|---:|---:|---:|
| Any public proposal | 32.0062% | 84.6213% | 98.1264% | 99.0632% |
| Canister management | 10.7680% | 41.1718% | 84.1646% | 99.0632% |

These estimates are cumulative. All deadlines were pending at publication. The opening files stay fixed. Use the dashboard or the live reader for subsequent forecasts, observed events, scores and coverage notices.

## Six forecasting capabilities

1. **Temporal prediction.** [Book.mo](Book.mo) starts one pair at the first successful scan in each daily slot from 19:00 UTC. It counts a filing strictly after issue and up to and including the deadline. It excludes neuron management (topic 1) and treats topics 8 and 17 as the narrower event. Four horizons define five waiting-time intervals including no event by day seven.
2. **Probabilistic modeling.** [prepare.py](prepare.py) extracts 576-dimensional hidden states from the frozen Gen 2 language decoder for topic and question prompts. [Model.mo](Model.mo) fits two conditional time distributions on the Lab from 384 training rows. Similarity to the current topic, weekend status and time since the last qualifying filing weight the counts. Pseudocounts smooth all five intervals. A separate unweighted average and two controls accompany each forecast.
3. **Alternative futures.** [worlds.mjs](worlds.mjs) runs the Phase 62 reader and the independent rules on 1,024 amendments with four fact settings in each of two wording banks. Each bank gets 32 timing draws per case, or 131,072 futures. The [simulation](simulation.mjs) uses seed 630103 and shares draws between policies. Timing is uniform within each band and independent of wording. No arrival by seven days contributes no decision.
4. **Causal comparison inside the simulator.** Compare immediate review with waiting alone, checking flagged drafts and checking every draft. Hold arrivals, wording, evidence and facts fixed. A comparison against the same delay isolates the effect of the evidence check under the assumed rules. The definition source is simulated with two incorrect replies per term. These interventions cannot establish how real participants would behave.
5. **Mathematical verification.** [Eight Lean theorems](Bounds.lean) cover event timing, learning order, the probability bound, normalization, delay and the rule against granting new permission. They establish properties of the stated definitions. They do not prove the implementation correct end to end, the completeness of the feed or forecast accuracy.
6. **Continuous correction.** A timer attempts a new scan roughly every ten minutes. At the first eligible scan starting at least ten minutes after a deadline, the Lab appends a separate observation. Only fully observed seven-day rows enter later predictions with double weight. Old probabilities stay unchanged. [ledger.mjs](ledger.mjs) reconstructs every issue and update in order. It calculates Brier scores and calibration from observed windows only.

The [advisory reviewer](reviewer.mjs) attaches both timing distributions, update counts and paired policy comparisons to the existing Gen 2 assessment. Explicit negative conditions or repeal language trigger a request for independent evidence. A previous Proceed may become Hold. No Hold or Defer can become Proceed. The language trigger was designed with the known Phase 62 failures in view and can miss new ambiguities. The forecast head learns separately from the frozen decoder. The original 90-day trial, reviewer, voters and routing are unchanged.

## Results and tradeoffs

[4,260 public filing records](filings.csv) came from the IC Dashboard index for IDs 140779–145778. We checked [699 retained records](retained.json) against the NNS. The training period ran March 16 to September 23, 2026. The historical replay used October 1 to December 21, 2026 with 82 daily pairs and 656 related binary outcomes. The daily intervals overlap. The same history has supported other studies, so generalization remains unproven.

The [original replay](report.json) gave the narrower event a greater probability than the broader event in 24 of 328 comparisons. The public model caps each narrower cumulative estimate at the broader estimate and adds ten minutes of grace before settling. The [replay with those changes](adjusted.json) is exploratory. Its mean Brier scores average four horizons equally. Lower is better.

| Comparison | Any public | Management |
|---|---:|---:|
| Adaptive with language | 0.078381 | 0.125869 |
| Historical average | 0.083549 | 0.127390 |
| Fixed with language | **0.077942** | **0.124908** |
| Adaptive, time features only | 0.078830 | 0.125992 |

The fixed model won this comparison. Continuous updates did not improve on it here. The ledger retains controls for prospective testing. Only the live adaptive prediction has the cross-target cap. Controls stay unadjusted, so their differences combine several effects. Future holidays and changes in governance activity may alter the pattern.

The [paired experiment](worlds.json) uses the opening management distribution, a 12-hour delay and a 72-hour deadline. Of 131,072 harder futures, 110,492 had an arrival and 43,186 qualified for approval by the reference rules.

| Policy | Wrong approvals by deadline | Timely valid approvals |
|---|---:|---:|
| Immediate | 12,507 | 30,259 |
| Wait only | 10,873 | 26,421 |
| Check flagged | 0 | 26,790 |
| Check all | 0 | 26,421 |

Under equal delay, checking every draft blocked 10,873 wrong approvals with no additional loss of valid approvals. Compared with immediate review, waiting for all checks cost 3,838 timely valid approvals. These are simulated counts. Immediate review already made zero wrong approvals in the fresh wording bank. Neither check recovers the reader's 479 missed grants across the 4,096 harder source cases.

## Public verification

The Training Lab canister is `7r6be-5iaaa-aaaeo-qaawq-cai`. Its [interface](forecast.did) provides a public `snapshot` query. Only the canister can invoke its page reader. Only timer code records forecasts and observations. The [client](api.mjs) checks the live subnet, IC certificates, module hash, journal digest, pinned opening prefix and forecast calculations. Scan count and health are operational diagnostics outside the certified journal. NNS outcomes are observations by the deployed code. The ledger does not contain an independent NNS proof of absence.

A run spans 90 daily issuance slots with up to another week for last outcomes plus settlement time. Missed dates are never reconstructed. Loss of the prior page anchor or more than two hours between successful scans marks still-unknown cases as unscorable. A previously observed first event remains usable. Monitoring depends on the Lab and NNS remaining available. The record is append-only under the published code. Controllers can upgrade a canister. Save signed snapshots to verify continuity between any two observations.

From `governor/` with Node 24 and the locked dependencies, use the following commands. The live reader writes `build/63/current.json` and `build/63/current.csv`. The optional second file in the verification command pins a prior receipt.

```sh
npm ci --ignore-scripts --no-fund --no-audit
make -f forecast63/Makefile test63
node forecast63/receipt.mjs live
node forecast63/receipt.mjs verify build/63/current.json forecast63/opening.json
```

To reproduce the native decoder, Motoko build, proofs, independent ledger replay and UI, follow the pinned [build environment](../../.github/workflows/icp-forecast63-verify.yml) with Lean 4.19.0, Motoko 2.3.1, NumPy 2.3.5 and Zig 0.14.1. The verification workflow has read-only repository access and cannot deploy or vote.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
bash forecast63/deps.sh
make -f forecast63/Makefile verify63
```

For a live advisory run after restoration, pipe an array of up to 128 public Gen 2 review packets to `node forecast63/run.mjs`. As in Phase 51, seven departments receive derived features. Use public inputs only. The following example uses public fixtures.

```sh
node -p "JSON.stringify(require('./build/51/cases.json').slice(0,3))" | node forecast63/run.mjs
```
