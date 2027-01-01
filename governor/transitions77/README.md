# Phase 77 · What changed on the Internet Computer?

[Inspect the replay](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?transitions77) · [Study design](PROTOCOL.md) · [Scoring rules](SCORING.md) · [Results](results.json) · [Lab canister](https://dashboard.internetcomputer.org/canister/4tl43-nyaaa-aaaeo-qaa5q-cai)

**The proposed field matched a registry write near execution in 209 of 211 scored cases. At 48 hours after filing, the requested field was present in 160.** In the remaining 51 cases, timing accounted for the difference. All 35 scored membership changes executed later. All 16 intermediate engine rollout values were written and then replaced by another value before the deadline.

This is a retrospective test of three registry fields. It measures neither proposal quality nor whether ending staking would improve the network. The new reviewer stays advisory and the [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) continues unchanged.

## What the simulator got right

| Operation | Scored | Exact field near execution | Exact field at 48 hours | Prior field still present at 48 hours |
| --- | ---: | ---: | ---: | ---: |
| Subnet GuestOS | 156 | 156 | 156 | 0 |
| Standard Engine rollout | 20 | 20 | 4 | 0 |
| Subnet membership | 35 | 33 | 0 | 35 |
| Total | 211 | 209 | 160 | 35 |

The simulator reads the action and reconstructs only the affected field strictly before filing. It compares a single application on that state against leaving the field alone. The rollout check uses both revisions and the progress fraction. The membership comparison uses the exact sorted node set, so an equal count alone cannot pass. It does not check every election, cross-subnet constraint, node's runtime software, economic effect or independent reason to stop execution.

The [two misses](diagnosis.json) concerned one subnet. [Stage one](https://dashboard.internetcomputer.org/proposal/145273), [stage two](https://dashboard.internetcomputer.org/proposal/145274) and [stage three](https://dashboard.internetcomputer.org/proposal/145275) were filed 65 seconds apart from first to last. Each filing saw 13 members. Stage one brought the total to 16. The single-step forecasts for the other stages were 17 and 19, while the actual totals were 20 and 26. Applying the earlier pending stages in order reproduced both exact node sets in a follow-up analysis. This does not change the locked score. In general an earlier proposal can fail or execute out of order.

Five additional direct NNS requests, IDs 145091–145095, named nodes for removal that were absent, and named additions already present. The simulator declined to predict them. None had an execution timestamp in the snapshot. We count them as exclusions, with no credit. No eligible outcome was missing. Execution comparisons use a single field change within ten integer seconds of recorded execution. The recorded times support association, without proving causation.

## Was the model necessary?

The Lab trained on 456 earlier filings with 52 discrepancies. It used count estimates by operation, stage, time since the last key write and four frozen Gen 2 title features. The [canister](Learner.mo) fits these counts on installation. The decoder and the original reviewer kept their existing weights. A lower Brier score means smaller average squared error in the forecast probability that the requested field would differ at 48 hours.

| Registered forecast | All 211 | Direct NNS 100 | Archive-only 111 |
| --- | ---: | ---: | ---: |
| Lab with Gen 2 | 0.007224 | 0.010065 | 0.004665 |
| Same model without title features | 0.008074 | 0.011858 | 0.004665 |
| Rate by operation | 0.019363 | 0.023782 | 0.005382 |
| Pooled training rate | 0.199162 | 0.328512 | 0.082630 |
| Always reaches requested field | 0.241706 | 0.410000 | 0.090090 |
| Always keeps prior field | 0.758294 | 0.590000 | 0.909910 |

The Lab beat all five registered comparisons. The title features changed 32 probabilities, all on membership cases. Their effect on the yes-or-no decision at a 50% threshold was zero. The model produced ten distinct probabilities. Many filings shared one rollout or batch. Four engine versions and five UTC filing dates for scored membership changes limit the effective diversity.

**A simpler comparison chosen after grading beat the Lab.** We grouped historical outcomes by GuestOS, partial engine rollout, engine endpoint and membership. Forecasting each group's unadjusted training frequency scored 0.003276. Taking each group's majority as a hard 0 or 1 forecast got all 211 test cases right and scored zero. It also made six mistakes on the earlier 456 filings. The Lab and its no-title control also classified all 211 correctly at 50%. This window provides no convincing evidence that the learned approach will outperform these simple rules in the future. A new test should freeze these comparisons and evaluate dependencies between concurrent requests.

## Coverage and evidence

* Of 1,778 IDs, 526 private neuron-management records were excluded. The [routing audit](routing.json) accounts for 1,252 public proposals, including two motions, 544 other unsupported actions and 706 actions across the three supported groups. The later window contained 350 public proposals, of which 216 used a supported operation. All 211 scored action and payload pairs were distinct. Every scored proposal eventually executed, so this sample cannot establish performance on nonexecution.
* [NNS governance](requests.mjs) supplied 363 matching action categories and 124 directly matched study inputs. Of those, 100 scored, five were deferred and the remainder came from the earlier window. The other 111 scored requests used the [public archive](https://ic-api.internetcomputer.org/api/v3/proposals?limit=1) alone for proposal inputs. All endpoints use IC registry data. See the [decoded requests](requests.json) and [direct comparisons](direct.json), including nested Candid bytes for functions 11 and 31. A direct check uses the typed Standard Engine action without nested Candid.
* A typed motion receives no simulated direct write. In a separate replay of 81 earlier unfamiliar title families, Phase 76 identified 34 of 50 motions and misclassified seven of the other 31 as motions. Reading the action eliminates that guess when the action is available. This routing demonstration contributes no predictions to the primary metric.
* [Versioned history](registry.mjs) covers 4,004 consecutive registry versions after 63998 through 68002. [Before](prestate.json) and [after](after.json) records include times, versions and digests. A separate [read by version](recheck.json) confirmed 854 field observations in 257 queries. Both routes read the same registry with signed IC queries. These are separate from the certified Lab model checkpoint. The [pinned source](sources.json) documents the implementation used to interpret these historical records. It does not establish the precise deployed code at every past block.
* A strict cutoff removed 32 overlapping training windows. Two more engine requests failed the local rule. Earlier studies have seen this period. Pre-states for later proposals can overlap earlier outcomes. This study is reproducible, with no prospective or independent-sample guarantee.

## Publication order and verification

1. [Registered scope](https://github.com/adecker-web/icp-governance-lab/commit/2db35bfa982b983f8e8baba152044f53c2b86241).
2. [Froze training data, executable grader and model](https://github.com/adecker-web/icp-governance-lab/commit/6f796c30d12a30c5615c3a54a847319c9744e7c3).
3. [Locked forecasts and deferrals](https://github.com/adecker-web/icp-governance-lab/commit/6575b585c76bf6cf6436ac09d993cf2566308f75) before scoring. The [predictions file](predictions.json) has SHA-256 `5dc3fb59e76b23adccaf1f033394eacadc5fe0e60d590b4b57f021336fd8c6d3`.
4. Scored [registry evidence](after.json) with the original grader. [Follow-up analysis](diagnose.mjs) includes the staged replay and simpler comparison separately.

The [Lean proofs](Gate.lean) cover specified membership changes, GuestOS field isolation, engine transitions, motions and preservation of stops. The theorems concern mathematical definitions. They do not prove the Rust, Candid, Motoko, JavaScript or deployed network correct. [Implementation tests](../tests/transitions77.mjs) exercise 32,768 small membership combinations and 324 engine combinations. The [guard audit](safety.json) preserved every previous stop across 472,392 combinations and repeated 864 checks on the live Lab. The live canister reproduced all 708 local operation checks, including motions and deferrals, and all 211 later probability vectors. Its [interface](transitions77.did) has only queries. The Lab cannot vote, execute a proposal or change the trial through this interface.

## Reproduction

Use the [Phase 76 environment](../grounded76/README.md) from the governor directory, including the pinned Motoko compiler, core and SHA-2 sources, Node 24 and Lean 4.19.0. For a full source refresh first provision the Phase 76 dependencies and frozen Gen 2 decoder. The default verification downloads the historical data and checks remaining direct records. History retention and upstream data availability may change.

```sh
bash transitions77/verify.sh --offline
bash transitions77/verify.sh
# Reuse downloaded history and Gen 2 encodings, with live Lab and registry checks
bash transitions77/verify.sh --cached
```

The offline option checks the published data, saved certificates, fitted counts, frozen forecasts, outcomes, local canister build and proofs. Only a fresh run can re-read the raw version history. No deployment is required to reproduce the study.
