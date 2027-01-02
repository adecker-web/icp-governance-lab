# Phase 126 · Training beyond one call

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126) · [All phases](../../CHANGELOG.md) · [Registered protocol](../../benchmarks/v7/PROTOCOL.md) · [Reproduce](../../benchmarks/v7/) · [Scores](results.json) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/ruspl-aqaaa-aaaeo-qabwa-cai)

**The original trainer completed two updates with 1,026,480,000 parameters in PocketIC.** The specialist reader is a separate experiment. It identified 10 of 22 components after adaptation. Always choosing Governance got 9. The action field already names the component.

## Splitting the original update

The [previous test](../../reports/scaling.csv) completed two single-example updates at width 8,204. The next width exceeded the per-message instruction limit. This time the [fixture](capacity.cpp) initializes the arrays in blocks, evaluates one forward pass in a call and updates at most 4,096 matrix rows per backward slice. It preserves the order of the two positions' contributions and uses the old weight before updating it. The host advances a cursor. A duplicate, a future cursor or a call after completion cannot apply another step.

| Width | Parameters | Wasm heap, bytes | Calls | Peak instructions | Sum of counters |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8,256 | 562,217,088 | 2,249,981,952 | 65 | 14,097,365,575 | 116,128,500,404 |
| 11,200 | 1,026,480,000 | 4,107,272,192 | 79 | 25,852,172,515 | 212,553,329,844 |

[First run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53328276636) · [Both successful runs](https://github.com/adecker-web/icp-governance-lab/actions/runs/53328462295) · [Per-call counters](measurements.json)

The larger fixture first failed to install with a 3 GiB heap limit. Only that simulator fixture received 4 GiB for the retry. Its final heap left less than 180 MiB of address space. The counters cover successful step bodies including weight initialization, excluding installation, response encoding and retry probes. They do not measure elapsed time or production costs. The heap retains in-progress gradients between calls. There is no timer, upgrade recovery or production training service in this test.

Each PocketIC step pair reproduced the native loss bits, predicted tokens and sampled fingerprints. The separate local WebAssembly run matched the SHA-256 of all final native weights. The simulator did not export its full weights. Two examples test arithmetic and capacity. They cannot establish useful training at this size.

## What the language model learned

The [registered split](../../benchmarks/v7/PROTOCOL.md) used 50 earlier SNS software filings, with 27 consistent requests below #139000 for fitting. We set aside conflicting #137919 and used 22 later filings for scoring. These public cases have appeared in earlier studies. No later prompt in either condition exactly repeated a training prompt in that condition.

| Method | Prose only | Prose and changed method names |
| --- | ---: | ---: |
| Frozen four-bit output rows | 3/22 | 3/22 |
| Adapted four-bit output rows | 10/22 | 10/22 |
| Frozen eight-bit output rows | 3/22 | 3/22 |
| Adapted eight-bit output rows | 10/22 | 10/22 |
| Best possible with identical inputs grouped by target frequency | 17/22 | 19/22 |

Exact single-name matching got 1/22, counting abstentions as misses. The structured action yielded 22/22 by construction. This is a lookup of the answer key. The strongest lesson comes from [#137919](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126=137919). The reader correctly said Root, even though the submitted program contained Governance. [#137920](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126=137920) matched the requested build. Verify the bytes independently.

We extracted up to 230 characters of feature notes and optionally appended up to 112 characters of added and removed method names from the preceding binary. Only three of the later prompts acquired method names. The two adapted conditions differed on #143739 and #144846. Adding changes fixed the latter and lost the former. Even an unchanged prompt can get a different answer because the fits used different training prompts. Export names reveal very little about behavior or access controls.

The [encoder](encode.py) rebuilds a copy of the certified [Gen 2](../gen51/) decoder from the pinned [SmolLM2 checkpoint](../specialist/pack.py) and the trained final normalization vector. Its 30 layers stay fixed. Six vocabulary rows score the answer letters. The comparison changes the precision of those rows only. The four rank-four fits each updated 2,328 floating-point values for 32 epochs. Native C++ and SIMD WebAssembly produced identical checkpoints, including a restore after epoch 16. The four- and eight-bit adapted readers agreed on every later choice within each condition. No throughput advantage was measured. See the [fit settings](design.md), [weights](adapter.json), [source notice](../specialist/NOTICE) and [license](../specialist/Apache-2.0.txt).

## The cost of waiting for evidence

After [freezing the rules and adapters](https://github.com/adecker-web/icp-governance-lab/commit/40cd264e4e455e137e5a6815f57986bf788e1832), we seeded four variations of 12 scenarios around each of eight historical builds. These 384 synthetic rows share templates, six of which also appeared in the fit. They test the rules on specified conditions. They provide no independent real-world failure rate.

| Test | Invalid passed of 288 | Valid missed of 96 | Passed | Deferred |
| --- | ---: | ---: | ---: | ---: |
| Action evidence alone | 160 | 0 | 256 | 64 |
| Action, permission and control checks | 0 | 32 | 64 | 192 |
| Same checks with an added language veto | 0 | 44 | 52 | 204 |
| Defer every case | 0 | 96 | 0 | 384 |

The rules detect program mismatches, shared controllers and denied permissions. Missing records or unresolved authority require more evidence. A motion can pass the policy check without a build when terms and follow-up are present and it claims no immediate execution. For 32 valid and 32 invalid cases the public ownership records are identical within each pair. The rules defer both. Independently verified ownership is an assumed input in the other synthetic cases. The [Lean proof](Rules.lean) covers the integer gate given those facts. It cannot authenticate them. The [controller check](peer.mjs) observed one group for the Lab and seven SSGI departments.

**Keep the reader advisory.** Adding the veto blocked another 12 valid examples without avoiding any additional invalid pass. A follow-up should separate new source revisions, add independently written cases and require a measurable benefit over the structured checks at the same coverage.

## Replacement within 30 days

We checked 43 consecutive entries in the default SNS upgrade path. Of the 22 later filings, one did not enter that path. Six of the 21 eligible entries had a same-component successor within 30 days of execution. The [rolling estimate](forecast.mjs) included a label only if its full follow-up had elapsed before the next evaluated filing opened. The cutoff is January 2, 2027 at 12:00 UTC. The table uses mean squared probability error, where lower is better.

| History used | Brier loss |
| --- | ---: |
| All matured entries | 0.24747 |
| Same component | 0.30270 |
| Same interface-change status | 0.25489 |

Neither subdivision improved the overall history estimate. Replacements may be routine. These historical labels cannot establish damage, treasury loss, a breaking API change or a rollback. No forecast was appended to the live ledger.

## What the Lab certifies

The [Motoko Lab](Lab.mo) computes scores and review decisions from locked numerical inputs. Its five public application methods are queries. The [opening certificate](opening.json) binds the installed module and the result to the [manifest](manifest.json). The [lock](lock.json) records the source digests. The training and source reads run separately. The certificate does not authenticate a GitHub runner or establish independent control.

The hourly verifier, production model, trial, previous forecasts, voting permissions and existing controller lists are unchanged.
