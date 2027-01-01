# Phase 101 · Verified release forecasts

[Inspect a decision](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence101) · [Protocol](PROTOCOL.md) · [SSGI Lab](https://dashboard.internetcomputer.org/canister/uijvo-lyaaa-aaaeo-qabjq-cai) · [Scores](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 101 advisory.** It reduced historical deadline Brier loss by 3.86% against Phase 100 and 3.85% against equal weights. All the gain came from two related releases. Equal weights still won in September. The single miss at 12 hours remained.

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/4860664fc03a740546c83e41e475ba196e0284f0) preceded training. The [forecast policy](https://github.com/adecker-web/icp-governance-lab/commit/cff69917157049b809d88cccaf6d23d1a2697849) was frozen before grading. Earlier phases had already examined these outcomes. This is a development replay. The separate prospective test has no results yet.

## What changed

We scored first arrival of a GuestOS revision on any of 47 tracked subnet records by the existing day-21 deadline. Two of the original 25 filings deployed before the delayed forecast. The remaining 23 contributed 94 checks. The score averages squared probability error within release, then across releases. Lower is better.

| Method | September, 6 | Oct–Dec, 17 | All 23 | False alarms / misses at 12 h |
| --- | ---: | ---: | ---: | ---: |
| Equal weights | **0.031168** | 0.066053 | 0.056953 | 0 / 1 |
| Phase 100 | 0.031246 | 0.066035 | 0.056960 | 0 / 1 |
| Phase 101, robust ternary | 0.031246 | 0.063058 | 0.054759 | 0 / 1 |
| Ternary without erasures | 0.033193 | **0.061540** | **0.054145** | 0 / 1 |
| Robust four-bit control | 0.031246 | 0.063058 | 0.054759 | 0 / 1 |

The model preserved every initial decision and every next-day forecast. Next-day loss stayed at 0.107816. At hour 12, 14 releases were still waiting. At the first check there were two false alarms and no misses. The timing of each measure matters.

| Proposal | Elapsed | Phase 100 | Phase 101 | Observed outcome |
| --- | ---: | ---: | ---: | --- |
| [144740](https://dashboard.internetcomputer.org/proposal/144740) | 12 h | 51.29% | 56.19% | Deployed |
| 144740 | 24 h | 49.54% | 54.44% | Deployed |
| [144948](https://dashboard.internetcomputer.org/proposal/144948) | 12 h | 42.16% | 47.06% | Deployed |
| 144948 | 24 h | 40.58% | 45.48% | Deployed |

Only the 24-hour check for 144740 crossed the threshold. Linking filings through any shared revision or nonempty base produced just two connected groups, of 11 and 12 releases. Removing the second group eliminated the advantage over Phase 100. These are sensitivity checks on fixed predictions. We cannot infer performance on independent future release families.

## Why the remaining miss persisted

In a [separate diagnostic](reach.mjs) after scoring, we evaluated all 243 ternary weight choices on the 14 releases still waiting at 12 hours. Only 144740 and 144832 could move across 50%. All 243 choices missed at least one deployment. The registered model was one of 64 choices with one total error. [Complete ranges](reach.json)

The [Lean proof](Reach.lean) shows that a 490 basis point cap permits both decisions only when the starting estimate lies between 45.10% and 54.89%, inclusive, and the next-day estimate stays below 50%. For 144948, even the highest permitted estimate was 47.06%. It needed at least 784 basis points of upward movement to reach 50%.

The next experiment should test whether earlier evidence can distinguish a successor release that replaces its base from one that rolls out alongside it. Compare a better starting probability with a separately bounded correction. Hold related revisions together, require support from previously unseen groups and measure false alarms as well as misses. Keep this cap and the current experiment unchanged.

## Training and evidence

1. **Family and history.** The [retriever](memory.mjs) uses revision and base IDs to identify parents, children and siblings available at the delayed origin. At each check it retrieves up to five eligible earlier cases, excluding direct family overlaps and outcomes whose windows have yet to close. All 94 checks had at least two examples. At 78 checks the subject had eligible peers. Each [record](records.json) lists sources, example IDs, digests, times, the input vector and three outputs. Evidence from the current subject excludes the future label.
2. **Training.** Of 129 earlier checks from 42 releases, only 12 from six releases qualified for the correction. A challenger can erase any one of four context inputs. The [Lab](Learn.mo) searches every ternary vector and minimizes clean plus worst-case squared error. The [registered weights](lock.json) were -1, 0, 0, +1, +1 for the intercept, family role, peer status, recall and feature-change signal. The two direct relationship coefficients were zero. Role still enters retrieval and Phase 100 still uses peer history. The worst-case training sum fell 4.30% relative to clean-only training. The clean-only control had lower overall replay loss and worse September loss.
3. **Bounds.** The [proofs](Rules.lean) cover projection, probability order, maximum movement and the reward bound over enumerated erasures. The [tests](../tests/evidence101.mjs) exercise 16,632 valid boundaries, exact times, family separation and missing inputs. Phase 100's cumulative error guarantee applies to its own forecasts. Phase 101 has a separate per-check cap.
4. **Certified historical decisions.** The [query-only Lab](Lab.mo) fits the model on installation and computes each of 94 outputs from its archived input. It certifies one state digest over the model, rule and individual records. The [client](api.mjs) verifies the module and certified state, checks the exact record in the manifest, recomputes its evidence digest and compares the prediction to local inference. [Saved certificate](opening.json) · [Manifest](manifest.json)
5. **Independent computation.** [Python](replay.py) reconstructs the evidence, searches 243 ternary and 759,375 four-bit settings, computes both time groups and reproduces the certified state bytes. [Live checks](validation.json) matched all 94 records in both orders and 159 controls. The client rejected 940 changed records and 76 substitutions among matching excerpts. These are internal implementations under a shared operator. The proofs and certificates cannot establish the truth of all inputs, future accuracy or independent control.

## Full decoder experiment

The frozen Gen 2 [native decoder](native.py) and [local WebAssembly run](wasm.cpp) matched all 578 binary32 values per filing across 25 filings and 19 distinct text excerpts on one host. The [paired comparison](cross.mjs) covers two logits and 576 approximate gradient entries. [Native results](native.json) · [Wasm results](wasm.json)

We separately [converted](ternary.py) 134,479,872 matrix entries using a three-value code and a scale per block of 32. Packed storage fell 39.93% from 84,190,464 to 50,570,496 bytes. The benchmark expanded packed values to the same runtime layout. It establishes no runtime memory or speed improvement. Results refer to the raw yes/no language score, before structured evidence.

| Decoder | Brier loss | False alarms | Misses |
| --- | ---: | ---: | ---: |
| Original four-bit | 0.256549 | 10 | 0 |
| Post-training ternary conversion | 0.532862 | 0 | 15 |

Every original raw estimate exceeded 50%. Every converted estimate was below 50%. Keep the original decoder with the evidence checks. This conversion says little about a language model trained from scratch with ternary weights. The small forecast correction is a distinct model. [Converted scores](ternary.json)

## Prospective study

The [publisher](forward.mjs) binds the submitted filing, frozen decoder score, Phase 100 path digest, memory archive, rule, Lab ID, module and certified checkpoint for the same first 20 eligible filings from January 2, 2027 at 05:00 UTC. This uses a digest of the frozen score with its model and source. The historical records instead use the full local decoder trace digest. Future observations cannot be certified in advance.

The [first workflow run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53198599360) verified the policy, certificate and all 94 records. No filing was yet eligible. The [scorer](settle.mjs) requires 20 on-time witnesses and 420 mature original daily windows. It reconstructs realized evidence and checks the resulting predictions against the live Lab. A missing Phase 101 record blocks that comparison. Previous forecasts remain eligible for their original tests. No replacements, late attachments, automatic promotion, votes or execution. The original 90-day observer remains separate.

## Reproduce

Use the [Phase 100 toolchain](../bounded100/README.md#reproduction), Node 24, Python with NumPy 2.3.5 and Lean 4.19. From governor/ run `npm ci --ignore-scripts` and `bash evidence101/verify.sh`. Add `--live` for the public Lab. Add `--inputs` with the restored Phase 87 filings and Phase 78 Registry archive. Add `--decoder` with the [packed model](../specialist/pack.py), g++ 14.2, x86-64 SSE4.1, OpenMP and Zig 0.14.1 to repeat both native and Wasm inference and the weight conversion. The standard verification uses the committed decoder outputs. Run `node evidence101/settle.mjs` after the [prospective data preparation](../bounded100/README.md#reproduction).
