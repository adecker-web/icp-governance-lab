# Phase 20 · Seven-reviewer consensus

[Try a panel](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?quorum#scenario20) · [Compare outcomes](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?quorum#compare20) · [Protocol](PROTOCOL.md) · [Opening results](reports/opening.md) · [Audit data](reports/opening.json) · [Reports](reports/)

The [router on SSGI Cloud Engine](https://dashboard.internetcomputer.org/canister/upouq-jqaaa-aaack-qaawa-cai) draws seven of eight reviewers. It records seven commitments, then reveals the assessments after the NNS decision. Its [public interface](quorum.did) only accepts queries. The original 90-day study keeps its own clock, forecasts and results.

**SSGI operates every reviewer.** The research decision tests a voting rule. The independent rule requires separate operators and verified evidence of independent execution. It cannot approve with this roster. No panel can submit a ballot, manage a neuron or deploy a release.

## Try the close decision

Select **4–3 split** in the historical replay. Proposal [144263](https://dashboard.internetcomputer.org/proposal/144263) requested an increase from 60% to 80%. With R8 out, four reviewers approved. Choose R2 as the reserve and the decision changes to Proceed. Only three of the eight panels would proceed. Open the evidence to see which conditions would change each vote. Reset returns to the recorded panel. The comparison and CSV always use the recorded panel.

Across 58 executed stages and 13 releases, the panel held both stages from one reversal incident. The checks and Phase 19 AI already held both. The panel also held 144263, which had no observed reversal within seven days. Changing the reserve changed five decisions. All 58 proposals were adopted, so the replay provides no evidence of the value of a veto.

## Reviewers

| Seat | Review | Algorithm family | Evidence used |
|---|---|---|---|
| R1 | Registry review | SmolLM2 | Registry forecast |
| R2 | Rollback review | SmolLM2 | Rollback forecast |
| R3 | Release stability | Decision tree | Rollback, learner, control, spread |
| R4 | Rollout scope | Decision tree | Probes, size of increase, first stage, learner |
| R5 | Risk agreement | Bernoulli naïve Bayes | Registry, rollback, learner, spread |
| R6 | Compatibility | Bernoulli naïve Bayes | Probes, control, registry, size of increase |
| R7 | First exposure | 3-nearest neighbors | First stage, size of increase, learner, rollback |
| R8 | Warning spread | 3-nearest neighbors | Spread, registry, rollback, probes |

R1 and R2 consume two existing SmolLM2 forecasts. R3–R8 are small classifiers fitted to [synthetic examples](train.mjs). Their training labels express judgments about warning patterns. All eight share data and infrastructure. The four groups describe algorithms only. Seven seats do not represent seven independent LLMs.

## Reproduce

From `governor/` with Node 24, install the locked dependencies. The first three checks after installation run against archived data. The last three use public ICP queries.

```sh
npm ci --ignore-scripts
node tests/quorum.mjs
node tests/quorum-ui.mjs
node quorum/publish.mjs --offline
node tests/quorum-live.mjs
node tests/quorum-ui.mjs --live
node quorum/publish.mjs --check
```

For a local build, use the [toolchain instructions](../README.md#reproduce-the-release) and the Motoko compiler and core versions in the [isolated workflow](../../.github/workflows/icp-quorum-test.yml). Set CORE to the Motoko core source directory. The PocketIC test requires Linux x86-64 and local sockets.

```sh
export SIMULATOR_ID=u5idj-faaaa-aaack-qaava-cai
export VETO_ID=u2jf5-iyaaa-aaack-qaavq-cai
export REGRESSION_ID=qqzht-waaaa-aaack-qaapa-cai
export DIFFERENTIAL_ID=vld3c-qqaaa-aaack-qaaqa-cai
export ADAPTIVE_ID=vfbwk-laaaa-aaack-qaara-cai
export STATEFUL_ID=vxhbt-hqaaa-aaack-qaasa-cai
export COUNCIL_ID=utkob-6qaaa-aaack-qaaua-cai
export QUORUM_ID=upouq-jqaaa-aaack-qaawa-cai
make test20
make replay20
```

With all preceding identifiers and builds available, `make verify20` compares 30 deployed modules and four dashboard assets to the local builds. The [isolated test](../tests/quorum-local.mjs) substitutes fixtures for the upstream canisters and NNS. It exercises the open, committed and revealed states without publishing test records to the live journal.

## Source

- [Router](Quorum.mo), [decision rules](Decision.mo), [record format](Record.mo), [build](build.py) and [JavaScript implementation](model.mjs)
- [Certificate checks](api.mjs), [matching](score.mjs), [reconstruction](history.mjs) and [metrics](metrics.mjs)
- [Dashboard](../ui/quorum.mjs), [archive](archive.mjs), [publication](publish.mjs) and [scheduled comparisons](../../.github/workflows/icp-trial.yml)
