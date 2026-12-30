# Decision quality · Phase 6

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact) · [Original registration](https://github.com/adecker-web/icp-governance-lab/blob/0b53676af630c2b4921dcd00f4e00f99bb79efd5/governor/impact/PROTOCOL.md) · [Weekly archive](reports/) · [Replay results](replay.csv)

Which decisions would have better protected users, builders and the network? Agreement with the NNS cannot answer that. We registered the evidence threshold before enrollment. The study runs from December 30, 2026 at 07:30 UTC to March 30, 2027 at 06:40 UTC, with an April 6 settlement check. The new cohort excludes the first 50 minutes of Phase 4. Both original governors and their clocks remain unchanged. SSGI operates both observers. Neither can vote.

## What the test can reveal

1. **Find genuine disagreements.** [The scorer](core.mjs) starts from the two on-chain journals. A timely Phase 5 Reject against adoption or Support against rejection qualifies, whether or not Phase 4 took a position. A late call, blocked token, abstention and missing record are different. Report them all. An off-chain review written tomorrow cannot become yesterday's prediction.
2. **Remove the model.** Repeat the same decision using the [evidence cards](../specialist/Checks.mo) alone. A verified continuation supports, a specific conflict rejects and everything else abstains. Phase 5 can reduce coverage by abstaining. It cannot go beyond those rules directionally. Its decoded check may still be useful. Neither this gate nor matching the vote can resolve the merits of abolishing staking.
3. **Check actual events.** Compare failed and executed non-motion actions across both governors, rules and always support on the same timely cases. Use the half-open seven days from adoption and require full follow-up, first-seen dates before cutoff and an unambiguous recorded event. Keep failed executions classified as adoptions. A failure could be unrelated to the alleged defect. A successful execution could still harm users. Check incident reports, service impact, reversions, concentration and actual costs, then consider competing explanations.
4. **Examine both alternatives.** Use the independent review procedure below. If a rejected proposal never ran, its impact stays unknown. Test the exact alternative under equivalent starting conditions where feasible. Include delay, migration and recovery costs. A simulation can support a mechanism. It cannot establish how the network would have evolved.

Independent reviewers and third-party timestamps have **not** been secured. No automated tally awards wins. The live and published reports are operational evidence. An externally adjudicated study is a separate deliverable. No claim of model superiority follows from these results.

## Historical test

The sampling frame was 1,600 consecutive NNS proposals **144179 through 145778**. We selected all 62 whose action was `UpdateStandardEngineReplicaVersion` and no others. Verify the [fixed list](ids.json) against the public proposal API. We cross-checked each archived input, timestamp and result against its individual API record. Two actions failed and 60 executed. All were adopted.

The [local replay](replay.mjs) checks the SHA-256 of the actual Phase 5 Wasm, then executes its model inside an isolated WebAssembly test host with the original title, first 310 summary characters and evidence card 9. All 62 produced Release / Recovery / Abstain before the safeguard. The [gate](../specialist/Checks.mo) also requires abstention on this action. These are offline tests with public historical inputs. The model never made live calls on these past proposals.

| Proposal | Known state at filing | Observed event | Model | Separate version check |
| --- | --- | --- | --- | --- |
| [144977](https://dashboard.internetcomputer.org/proposal/144977) | [144973](https://dashboard.internetcomputer.org/proposal/144973) had deployed 40% of the fleet | The attempted reversal while versions were split failed | Abstain | Split changed |
| [144991](https://dashboard.internetcomputer.org/proposal/144991) | [144987](https://dashboard.internetcomputer.org/proposal/144987) had rolled the deployment back to 0% | The proposed starting version was inconsistent and the action failed | Abstain | Start mismatch |

[First failure record](https://ic-api.internetcomputer.org/api/v3/proposals/144977) · [Second failure record](https://ic-api.internetcomputer.org/api/v3/proposals/144991)

The [separate transition check](transition.mjs) flagged both failures, left 59 successful changes unflagged and had no baseline for the first successful action. It was designed after reading the failures. The two incidents are related. This is an illustration of a testable mechanism, with no valid out-of-sample success rate.

For the live study, start with [145764](https://dashboard.internetcomputer.org/proposal/145764), a completed rollout. Read the decoded action from the NNS using [a restricted query](action.mjs). Match proposal ID, filing time and the original prompt. Use only prior executed changes observed before filing. Skip unresolved histories and incomplete inputs. The stored prompt is used to check identity, and version fields come directly from the decoded action. Missing prior records, pruning and gaps can impair screening. The dashboard and batch job can see different availability. A flag made during a later replay is not an independently witnessed advance prediction. Check the specific failure reason and competing causes.

## Reproduce

From the governor directory, use the [existing toolchain](../README.md) and [Phase 5 environment](../specialist/README.md) for the exact deployment. Read-only tests and reports only require Node 24 and this project's locked dependencies.

```sh
npm ci --ignore-scripts
make test6
node tests/impact-ui.mjs --live
node impact/publish.mjs --check
node impact/witness.mjs
```

For the historical replay use the same Phase 5 collector principal and compiler. This creates local artifacts in the ignored build directory. The first run fetches the pinned model and the individual records under https://ic-api.internetcomputer.org/api/v3/proposals/. Delete only your local replay cache to force a fresh read. The CSV checks exact results, including input digests. It contains no full proposal prose. An upstream record or toolchain change can break reproducibility.

```sh
export SPECIALIST_ID=ruuib-paaaa-aaack-qaaja-cai
make language
node impact/replay.mjs
```

The [weekly workflow](../../.github/workflows/icp-trial.yml) runs after the prior two reports. It writes cumulative snapshots at each original cutoff and the April settlement, with a digest manifest. The opening snapshot represents the empty boundary. Earlier snapshots stay fixed. The first weekly cutoff is January 6, 2027 at 06:40 UTC. No new timer, engine or signing key is necessary. A digest in an operator-controlled repository checks accidental changes, without guaranteeing independent custody.

## Independent review kit

**Witness the original call.** An independent observer can run `node impact/witness.mjs` while a proposal is still open, compare the record with the NNS, and preserve the exact output with an independently verifiable public timestamp. The tool only prints a snapshot. The actual decision time and deadline must both be later than the receipt. A stale pending status or a timestamp supplied by SSGI alone is insufficient.

**Prepare one fixed cohort.** A neutral coordinator runs the command below for a closed cutoff. Use 1 for the first interim review or 14 for the final cumulative review. Do not pool overlapping snapshots or let the same participant re-judge a known case. Use a separate folder for each cohort. Reviewer data stays local by default.

```sh
node impact/review.mjs prepare build/p6/private 14
```

- Keep `coordinator-only.json` private through the assessment. Share only `masked.json`, `blank.json`, the rubric and the same independently verified supporting evidence with reviewers. Every timely review enters the shuffled packet, including controls. The short excerpts are untrusted and may be recognizable. Redact identifying details consistently, collect recusals and document the packet before use.
- Obtain independent locked judgments from three conflict-free reviewers at different organizations outside SSGI. Follow [the rubric](PROTOCOL.md). Each reviewer fills a separate blank, including a source URL and UTC publication date, alternatives, downside, falsifier and explicit eligibility declarations. Use Insufficient if critical evidence is missing. Store source copies and timestamps outside the repository. Do not commit personal details.
- After the three judgments are locked, run the offline scoring command with the three local files. Use unique anonymous reviewer and organization identifiers, with identities verified separately. Missing ballots block the calculation. A conflicted case, missing eligibility, invalid evidence or a tie stays unresolved.

```sh
node impact/review.mjs score build/p6/private reviewer-a.json reviewer-b.json reviewer-c.json
```

The resulting local `judgments.json` shows case preferences and the extreme shares if every unresolved dispute favored one side or the other. The tool checks structure, dates and self-attestations. It cannot establish identity, independence, source truth or effective masking. Publish a de-identified assessment only after independent verification. Any stronger claim needs measured downstream effects, replication on new decisions, adequate independent release groups and a credible comparison with the alternative.
