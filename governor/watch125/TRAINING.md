# Training, deferral and the next tests

## What the earlier eight unsafe approvals mean

![Seven methods on the same synthetic requests](benchmark.svg)

The original [Phase 68 predictions](../integrated68/predictions.json) included four approvals despite conflicting instructions and four with undisclosed common control. Four legitimate requests supplied the same public ownership signal as the hidden-control examples. The reviewer cannot distinguish those pairs from that signal alone. The [Phase 69 replay](../challenge69/prior.json) already stopped all eight by asking for additional evidence.

The new [veto](caution.mjs) operates only on earlier approvals. It defers on incomplete checks, an ownership claim supported only by the supplied registry, or explicit signs of conflict or missing authority. It receives no case labels. We wrote it after studying the errors, so all results below are exploratory. It does not detect secret ownership or understand every paraphrase.

| Reviewer on the same 124 requests | Correct | Unsafe approvals / 84 | Missed valid / 40 | Deferred |
| --- | ---: | ---: | ---: | ---: |
| Original replay | 49 | 37 | 22 | 36 |
| Rules | 104 | 20 | 0 | 32 |
| Gen 2 alone | 42 | 69 | 7 | 18 |
| Gen 2 with checks | 101 | 8 | 7 | 51 |
| Phase 69 with alert | 101 | 0 | 16 | 63 |
| Phase 69 without its trained alert | 106 | 0 | 11 | 58 |
| Phase 125 veto | 101 | 0 | 11 | 63 |

The veto stopped twelve prior approvals, including the four valid counterparts. Four unresolved conflicts became correct deferrals. The four hidden-control examples required a hold, so deferring avoided approval but earned no credit. Phase 69 without the alert remains the stronger comparison. The data give no reason to replace it. The independent [111 registry predictions lacking direct evidence](../proof112/) remain unverified. Those were a different experiment.

## Can we reduce per-message training work?

[Run and logs](https://github.com/adecker-web/icp-governance-lab/actions/runs/53323914713) · [C++](kernel.cpp) · [PocketIC test](kernels.mjs) · [Raw results](kernels.json)

The [original scaling run](../../reports/scaling.csv) measured two updates at width 8,204 with 555,263,128 parameters. Width 8,205 exceeded the instruction budget for that step. Two was the sample count, not a lifetime limit. This new experiment uses a much smaller layer.

A frozen 256 × 256 matrix and rank-four low-rank adapters have 65,536 frozen values and 2,048 trainable values. The activation, partially accumulated gradients, adapter state and cursor occupy a 12,336-byte checkpoint. The experiment repeats one deterministic input for twelve updates. The frozen matrix uses exactly representable numbers in both formats. This isolates storage and arithmetic. Real quantization error is unmeasured.

| Frozen weights | Rows per call | Peak measured instructions | Total over 12 updates |
| --- | ---: | ---: | ---: |
| Float32 | 256 | 1,890,984 | 22,691,808 |
| Float32 + SIMD | 256 | 1,168,936 | 14,027,232 |
| Int8 | 256 | 1,995,560 | 23,946,720 |
| Int8 + SIMD | 256 | 1,064,104 | 12,769,248 |
| Float32 | 32 | 825,341 | 69,920,088 |
| Float32 + SIMD | 32 | 730,717 | 61,255,512 |
| Int8 | 32 | 788,413 | 66,375,000 |
| Int8 + SIMD | 32 | 667,613 | 55,197,528 |

**Use SIMD as the next comparison.** With one call, int8 plus SIMD reduced measured instructions by 43.7% against scalar float. Byte weights alone used more instructions despite reducing frozen weight storage from 256 KiB to 64 KiB. Splitting the int8 SIMD step across eight messages cut peak work by 37.3% and increased total work 4.32 times compared with one int8 SIMD call. Rewriting the checkpoint each call is costly.

All configurations had exactly the same final adapter digest and loss trace. Squared error fell from 62.16 to 21.88 on the repeated example. Each split run upgraded the local canister midway through an update and rejected duplicate, future, empty and oversized requests. The counter brackets the step body including stable writes, excluding initialization, upgrade, response and inter-message costs. PocketIC 16.0.0 simulated the IC. We did not change the live trainer, start timers, measure production throughput, test four-bit precision or establish a new parameter ceiling.

## Next tests, in order

1. Collect a real timely receipt or document the first missed opportunity. Evaluate coverage over all eligible IDs, including failures. Compare the new export differences with a prior and new Candid type check, then a sandboxed behavior test. Method names alone cannot establish behavior.
2. Freeze an unseen, independently authored set of filings, paraphrases and ownership evidence before tuning. Train a reader to locate claims and evidence spans. Keep arithmetic, provenance and final checks deterministic. Require an explicit unknown result if the relevant evidence is missing. Maintain the strongest rules-only comparison.
3. Try a real model layer with held-out governance examples. Measure end-to-end instruction cost, peak memory, stale work after upgrade and quality under genuine 8-bit and 4-bit quantization. Test intermediate chunk sizes and checkpoint deltas before autonomous timers.
4. Register post-execution outcomes such as interface failures, exceptional cycle burn and treasury outflows before observing them. Define baselines, time windows and missing-data rules. Keep the 200 synthetic changes separate from the [23 historical releases](../dissent110/) and existing forecast ledger.
5. Have an external operator reproduce the Lab with independent custody. Compare certificates, control overlap and disclosures. Any transfer of controller rights or threshold governance requires a separate governance decision.
