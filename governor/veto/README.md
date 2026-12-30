# Phase 19 · Four governance systems

[Compare the four systems](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?veto#compare19) · [Try a veto](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?veto#scenario19) · [Protocol](PROTOCOL.md) · [Opening report](reports/opening.md) · [Audit data](reports/opening.json) · [Reports](reports/)

The [observer](https://dashboard.internetcomputer.org/canister/u2jf5-iyaaa-aaack-qaavq-cai) runs on SSGI Cloud Engine alongside the original trial. It seals the automated rule, the AI recommendation and the conditional veto results before the NNS decision. The public client resolves the applicable branch using two proposal observers. The [public interface](veto.did) permits queries only.

## What the replay shows

| System | Proceed | Stop | Approvals followed by reversal |
|---|---:|---:|---:|
| Stake-weighted NNS | 58 | 0 | 2 |
| Automated checks | 56 | 2 | 0 |
| Checks plus AI | 56 | 2 | 0 |
| AI plus simulated stakeholder veto | 56 | 2 | 0 |

The two held stages, [144962](https://dashboard.internetcomputer.org/proposal/144962) and [144973](https://dashboard.internetcomputer.org/proposal/144973), share one reversal, [144987](https://dashboard.internetcomputer.org/proposal/144987). The automated checks already flagged both. Adding AI made no change. Every stage was adopted, so none tested the rejection branch. No system gets live credit for the replay.

Try **AI approval** on proposal 144192 and select **Reject**. Only the D preview changes to Veto. Select **Second hold** and **Adopt** to see why the veto cannot override an AI hold. All forecasts come from SSGI. The NNS decision serves as a proxy for stakeholder review. These examples cannot establish that a veto improves outcomes.

## Reproduce

Use Node 24 in the governor directory. No wallet or deployment credentials are needed to check the archive, dashboard or live canister.

```sh
npm ci --ignore-scripts
node tests/veto.mjs
node tests/veto-ui.mjs
node veto/publish.mjs --offline
node tests/veto-live.mjs
node tests/veto-ui.mjs --live
node veto/publish.mjs --check
```

For a full build, follow the [toolchain instructions](../README.md#reproduce-the-release) and point CORE to the Motoko core source directory. The isolated test uses PocketIC on Linux x86-64 with local sockets enabled.

```sh
export ROLLBACK_ID=q63k3-nqaaa-aaack-qaaoa-cai
export SIMULATOR_ID=u5idj-faaaa-aaack-qaava-cai
export VETO_ID=u2jf5-iyaaa-aaack-qaavq-cai
make test19
make replay19
```

The [isolated workflow](../../.github/workflows/icp-veto-test.yml) replaces both upstream canisters and the NNS with local fixtures. It checks approvals, holds, rejected approvals, missing receipts, closed proposals and duplicates. With all preceding builds and identifiers available, `make verify19` compares 29 installed modules and four public assets to their local bundles.

## Source

- [Observer](Veto.mo), [decision rules](Decision.mo), [build](build.py) and [independent JavaScript implementation](model.mjs)
- [Certificate verification](api.mjs), [matching and outcomes](score.mjs), [historical reconstruction](history.mjs) and [metrics](metrics.mjs)
- [Dashboard](../ui/veto.mjs), [archive verification](archive.mjs), [publication](publish.mjs) and [scheduled comparisons](../../.github/workflows/icp-trial.yml)
