# Phase 78 · Which proposal goes first?

[Try the order simulator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?interactions78) · [Registered design](PROTOCOL.md) · [Scoring rules](SCORING.md) · [Lab canister](https://dashboard.internetcomputer.org/canister/4gmnw-mqaaa-aaaeo-qaa6a-cai)

**The sequence forecast fixed one exact membership error in the only qualifying overlap.** One example cannot establish a reliable advantage. For forecasting the state at 48 hours, the best registered method was a simple table of training frequencies. The new Lab component remains advisory. It has no authority to vote or to modify the [original trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial).

## A real interaction on the Swiss subnet

[Proposal 143669](https://dashboard.internetcomputer.org/proposal/143669) and [proposal 143693](https://dashboard.internetcomputer.org/proposal/143693) each replaced one node during successive migration waves. NNS governance directly confirmed both inputs. At the second filing, the earlier request was unresolved and the registry showed seven members. Each simulation also returned seven members. Comparing node IDs exposed the difference.

| Time from second filing | Registry version | Observed state |
| --- | ---: | --- |
| Before filing | 63461 | Original seven members |
| 20h 52m 29s | 63614 | The first swap had executed |
| 48h | 63660 | The membership still reflected only the first swap |
| 50h 43m 41s | 63680 | Both swaps were present |

The isolated forecast retained the member beginning with `rhzxx`. The filing-order simulation correctly included `wxnxq` instead. We compared full principal sets. The prefixes above are display labels. The [case evidence](diagnosis.json) records both full IDs, the registry versions and the operation vectors.

These two swaps touch different nodes. Either complete order leads to the same final set. At the moment the second request executes, the set still depends on whether the first request has already run. This distinction is why the simulator records both the field after a chosen step and the field at the end of a sequence. Conditional execution forecasts assume the filing order. They do not predict which pending proposals will pass.

## Historical coverage

The archive still ended at ID 145778 at registration. The test uses an earlier interval outside the Phase 77 registry study. Other phases have seen titles from this period. This is a retrospective replay, with a chronological split inside it.

* All 5,000 IDs from 139001 through 144000 were accounted for. After excluding 368 private neuron-management IDs, 4,632 public proposals remained. Of these, 2,598 used the supported fields, 105 were motions and 1,929 were other actions. The 300 IDs before this interval supply context only.
* The first 2,000 IDs supplied 976 supported filings. Nineteen outcome windows had not closed at the cutoff. The Lab fitted 957 earlier examples, with 90 mismatches. The only pending same-field pair in development proposed the same replacement twice and fell inside that cutoff. The model had no engine examples to learn from.
* Of 2,786 public filings in the test interval, 1,622 used supported operations. Two engine requests had no pre-state and one failed the local transition rule. The remaining 1,619 obtained locked forecasts. All 1,619 eventually had execution timestamps. This sample does not measure predictions of nonexecution.
* Direct NNS queries confirmed 386 typed action categories in the study interval. Ten supported test inputs including the Swiss pair matched the NNS directly. The other 1,612 supported test inputs came from the [public proposal archive](https://ic-api.internetcomputer.org/api/v3/proposals?limit=1). All measured states came from IC registry history. [Direct comparisons](direct.json) include the retained Candid evidence.

### Exact field at execution

| Field | Qualifying observations | Isolated matches | Filing-order matches |
| --- | ---: | ---: | ---: |
| GuestOS revision | 1,555 | 1,555 | 1,555 |
| Standard Engine revisions and progress | 14 | 14 | 14 |
| Subnet membership | 42 | 41 | 42 |
| All observed fields | 1,611 | 1,610 | 1,611 |
| Primary overlapping group, already included above | **1** | **0** | **1** |

The one paired win and zero paired losses met the narrow registered criterion. The other 1,610 comparisons had no pending same-field request. The 1,611 matches cannot be interpreted as 1,611 independent tests of sequence reasoning. The registered window admits a single field change within ten integer seconds of recorded execution. One GuestOS request already had its requested revision. Seven other matching writes were 11–67 seconds early. All eight remain outside this metric. Nearby writes alone do not identify the cause.

### Mismatch 48 hours after filing

The endpoint compares the isolated requested field with the record at the deadline. Seven subnet records were deleted by 48 hours, leaving 1,612 scored filings with 103 discrepancies. These exclusions differ from the execution-window exclusions. A lower Brier score indicates a better probability forecast.

| Registered forecast | Mean squared probability error |
| --- | ---: |
| Four-group empirical rates, hard rule for empty groups | **0.042365** |
| Lab without Gen 2 title features | 0.043860 |
| Phase 78 Lab | 0.043876 |
| Lab without pending features | 0.043876 |
| Phase 77 transfer, fitted on later history | 0.044130 |
| Hard rule | 0.045285 |
| Always requested | 0.063896 |
| Always unchanged | 0.935484 |

Pending features changed zero probabilities. The only overlapping development filing fell inside the 48-hour cutoff, so the fit had no mature examples of overlap. The title features changed 31 probabilities and slightly worsened aggregate error. In the two unobserved rollout groups the learned estimate was 0.5. The simple table used the prespecified hard rule for these empty groups. The hard rule that had no errors in the Phase 77 follow-up made 73 mistakes here. See [scores by action and input source](results.json). No learned lead was demonstrated. A future evaluation should record live overlap cases before their outcomes, include omitted or rejected operations and use the simpler estimator as a baseline.

## One duplicate request in development

[Proposal 140987](https://dashboard.internetcomputer.org/proposal/140987) and [proposal 140988](https://dashboard.internetcomputer.org/proposal/140988) requested identical swaps. The first executed. The archive recorded failure of the second 96 seconds later. A separate [read at registry version 57539](development.json) confirms the replacement. After the first swap the second would remove an absent node. The timestamps alone cannot establish why the second failed. This follow-up was performed after scoring. It contributes no test win.

## Controlled checks and safety

* The query-only [Lab program](Learner.mo) fits the [count model](model.mjs) from four groups, frozen Gen 2 features and pending indicators. It retains the original neural weights. It enumerates ordered subsets of one to four requests, including the empty path. More than four, unsupported fields and malformed inputs defer. Overlapping requests, same-second ambiguity and cross-subnet shared-node flags also defer. These local checks do not establish global node eligibility or every election, cross-field constraint or network consequence.
* The [independent enumerator](check.mjs) and [simulator](schedule.mjs) agreed on 68,615 paths in 10,807 small controlled groups. These include all pairs of nonempty edits with disjoint add and remove lists over three node labels with any nonempty starting set, all four-write assignments over three revision labels, and pairs of rollout updates over three distinct revision labels and three progress levels. The add and remove lists can individually be empty. Controlled paths are excluded from historical scores.
* The [previous resize](../transitions77/diagnosis.json) is a regression test. The live Lab reproduced the exact sets of 16, 20 and 26 members starting from 13. For the third request four different memberships are possible if earlier requests can be skipped. None of the known examples entered the primary metric.
* [Lean](Order.lean) proves selected properties of disjoint changes, overlapping removals, dependencies, last-write effects, branch count and preservation of hold and defer decisions. These are mathematical models. They do not verify the deployed binary, archive or complete Internet Computer protocol. The [safety replay](safety.json) preserved all 944,776 prior stops across 944,784 combinations. One of eight otherwise-clear combinations stayed clear. Live checks covered 1,728 guard inputs, ten malformed groups and six controlled scenarios.
* The live Lab and local implementation agreed for 2,595 supported bundles across both splits and 1,619 test probability vectors. The Lab checkpoint binds the fitted counts, encodings, pinned source list and training data. Client code prepares typed operations, checks evidence and interprets simulated paths. The canister does not fetch governance data.

## Evidence and reproduction

1. [Scope and split](https://github.com/adecker-web/icp-governance-lab/commit/8d06c9f5adb0756ec146231c99007c2733aed9d7)
2. [Frozen source, model and grader](https://github.com/adecker-web/icp-governance-lab/commit/c131c59b3e5f2a12d8f1a0d42248acc16b32f2ca)
3. [Locked conditional forecasts](https://github.com/adecker-web/icp-governance-lab/commit/99d847eef2c1a2e152bb6ea5e9adb4ca677a8b1d) before opening the test outcomes. The [file](predictions.json) has SHA-256 `a1b783004300f9416cce81964e2c7ee9cdadfe7933e2c7eec109592052b5060d`.
4. [Measured outcomes](events.json), [field snapshots](observations.json) and [analysis of exclusions](diagnosis.json). Event rows hold the proposal ID, execution and failure seconds, the zero-based deadline snapshot index and candidate execution snapshot indices. A negative index means the field was absent.

The [collector](collect.mjs) read 15,002 consecutive versions after 53000 through 68002. A separate [read by version](recheck.json) checked 385 field references with 248 queries over 135 proposals. This covered all supported non-GuestOS test filings, missing endpoints, execution exceptions and every 25th remaining test position. Both routes use the same IC registry. The public stream and later pre-states can expose earlier outcomes to readers. The forecast function receives only input packets and fixed model data.

Use the [Phase 77 environment](../transitions77/README.md), including Node 24, Motoko 2.3.1 and Lean 4.19.0. Run in the governor directory. Offline replay uses the published files and installed dependencies. The default run downloads source history and uses the frozen Gen 2 decoder. Cached mode reuses downloads and still verifies live Lab and historical registry queries.

```sh
bash interactions78/verify.sh --offline
bash interactions78/verify.sh
bash interactions78/verify.sh --cached
```

The full run depends on availability of the historical APIs. Expired direct records remain available as archived inputs with their original comparison status. No deployment is needed for replay.
