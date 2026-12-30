# Predictive governor · Opening checks

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predict) · [Forecasts and IC certificates](opening.json) · [Protocol](../PROTOCOL.md)

Enrollment began at 2026-12-30T14:30:55Z. These eight demonstrations were recorded after filing and stay outside the live scores. All 16 receipts were checked.

The critic supported #144973. Its forecast assigned a 1.54% chance of reversal using the older development fit. The release was rolled back 22.52 hours later in #144987. This is a historical miss.

## Seven-day probability scores

Lower Brier scores are better. The baseline is the fixed pooled rate. Failure is conditional on adoption. Reversal is conditional on a forward rollout executing. The two rows use different samples.

| Live result | Mature cases | Events | Model | Baseline |
|---|---:|---:|---:|---:|
| Execution failure | 0 | 0 | Pending | Pending |
| Reversal | 0 | 0 | Pending | Pending |

| Follow-up | Complete | Stages reversed | Distinct reversing proposals | Release pairs |
|---|---:|---:|---:|---:|
| 7 days | 0 | 0 | 0 | 0 |
| 30 days | 0 | 0 | 0 | 0 |
| 90 days | 0 | 0 | 0 | 0 |

## Proposal evidence

| Proposal | Failure | Reversal | Pre-critic | Critic | Final | NNS | Forecast timing | Critic timing | 7-day watch |
|---|---:|---:|---|---|---|---|---|---|---|
| [#145778](https://dashboard.internetcomputer.org/proposal/145778) | 0.73% | Unrated | Abstain | Abstain | Abstain | Pending | Replay | Replay | Outside scope |
| [#145769](https://dashboard.internetcomputer.org/proposal/145769) | 0.08% | Unrated | Support | Support | Abstain | Executed | Replay | Replay | Outside scope |
| [#145764](https://dashboard.internetcomputer.org/proposal/145764) | 2.57% | 2.07% | Abstain | Abstain | Abstain | Executed | Replay | Replay | Replay |
| [#144991](https://dashboard.internetcomputer.org/proposal/144991) | 6.30% | Unrated | Reject | Reject | Reject | Failed | Replay | Replay | Outside scope |
| [#144987](https://dashboard.internetcomputer.org/proposal/144987) | 2.57% | Unrated | Abstain | Abstain | Abstain | Executed | Replay | Replay | Outside scope |
| [#144977](https://dashboard.internetcomputer.org/proposal/144977) | 3.24% | Unrated | Reject | Reject | Reject | Failed | Replay | Replay | Outside scope |
| [#144973](https://dashboard.internetcomputer.org/proposal/144973) | 1.29% | 1.54% | Support | Support | Support | Executed | Replay | Replay | Historical reversal #144987 |
| [#144944](https://dashboard.internetcomputer.org/proposal/144944) | Unrated | Unrated | Abstain | Abstain | Abstain | Executed | Replay | Replay | Outside scope |

Recorded at 2026-12-30T14:33:09Z. 11 scans, 0 scan gaps, 0 missed observations and 0 job errors. 0 health warnings. Check the JSON before interpreting incomplete periods.

In development, 1064 failure observations and 58 rollout stages produced slightly worse scores than the pooled baselines. The two reversed stages involved the same release. Reversal alone does not prove a bad decision.
