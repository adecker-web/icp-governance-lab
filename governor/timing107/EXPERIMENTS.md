# Phase 107 · Four mathematical tests

These are offline development experiments after the [locked timing study](README.md). They use two different systems. The deployment forecaster is a small timing model. The language reviewer uses a frozen SmolLM2 decoder with an ICP-specific output adapter. No experiment here changes a live weight, score, or vote.

## 1. Verify candidate changes against independent evidence

We use exact checks where we can specify the expected answer. [Lean](Relative.lean) verifies pairwise score preservation in exact arithmetic. The [independent replay](replay.py) checks forecast arithmetic and outcomes against registry history. [Native inference](relative.cpp) tests floating-point decisions. A candidate must also survive separate tests of accuracy and missed deployments. Keeping mistakes in the evaluation reveals which changes introduce new errors.

This is verification of candidate changes. It does not train a reward model, solve a complexity problem or prove proposal safety. A measured deployment is a label for timing alone. [Verifier research](https://openai.com/index/solving-math-word-problems/) motivates testing candidates against checkable results.

## 2. Respect symmetry and identify missing evidence

The [snapshot](snapshot.mjs) counts subnets on each software revision and sorts the counts. Arbitrary record order and labels then have no effect. A rotation and relabeling check at every position of 75 snapshots covered 3,525 cases. This summary ignores meaningful identity information, such as special subnet responsibilities. Use it only for counts. [Deep Sets](https://proceedings.neurips.cc/paper_files/paper/2017/hash/f22e4747da1aa27e363d86d40ff442fe-Abstract.html) studies this kind of permutation invariance.

[Two groups](geometry.json) have identical Phase 107 inputs within a group and different first-day labels. #144468 arrived late while #144660 and #145265 arrived on time. #144740 arrived late while #144830 arrived on time. At least **two calls** must be wrong for any deterministic function restricted to these inputs and a fixed threshold on this sample. For a group with `s` positives among `n` rows, a common probability minimizes squared error at `s/n`, leaving `s(n−s)/n` total loss. These conflicts alone imply a mean Brier loss of at least `(2/3 + 1/2)/46 = 7/276` on the 46 checks. Additional features distinguish the records, though distinct records can still yield the same estimate.

A fixed blend cannot resolve the problem. In the second family of 12 releases, let `w` be the fraction of Phase 107 in a mixture with the Phase 105 schedule. [Exact expansion](geometry.py) gives a change in average next-day loss of

```text
(4,179,209 × w² + 2,375,274 × w) / (24 × 100,000,000)
```

It is strictly positive for every positive weight before rounding. The [proof](Relative.lean) checks the sign for rational weights after clearing the denominator. This describes these observed data only. It says nothing about a future release, context-dependent weights or threshold performance.

## 3. Measure distance between release histories

We kept the Phase 107 timing formula and replaced the full set of 42 arrival histories with the closest seven, rounding the square root of 42 up and retaining boundary ties. The scheduled probability by day 21 still comes from Phase 105. The distance adds three terms at the initial check.

* Absolute difference in changed component counts divided by the larger count or one.
* Absolute difference in filing ages measured in days.
* Total variation between the two sorted vectors of version shares, with missing entries set to zero.

For the [optimal transport](https://optimaltransport.github.io/slides-peyre/CourseOT.pdf) alternative, give each subnet the size of its revision group divided by 47. The mean absolute difference between sorted samples is the one-dimensional Wasserstein-1 distance for these two equally weighted empirical distributions. Substitute this term for total variation. The experiment makes no assumptions about fluid dynamics or neural training stability.

| Comparison on 46 checks | Brier loss | False alarms | Misses |
|---|---:|---:|---:|
| Phase 105 schedule | 0.106366 | 7 | 0 |
| Phase 107 timing | 0.102920 | 7 | 0 |
| Seven neighbors | 0.099630 | 5 | 1 |
| Six neighbors | 0.099088 | 5 | 1 |
| Eight neighbors | 0.096473 | 5 | 1 |
| Seven with optimal transport | 0.099170 | 5 | 1 |
| Seven without version shares | 0.096565 | 5 | 1 |
| Seven without filing age | 0.095574 | 5 | 1 |
| Seven without component count | 0.108055 | 7 | 0 |

[Python](geometry.py) and [JavaScript](check.mjs) independently reproduced the seven-neighbor result, including both time periods and both connected families. The 6.33% relative reduction versus the schedule stayed at least 3.83% when any single release was omitted from scoring. The one-call improvement disappeared if either #144740 or #144948 was omitted. The new miss was #144830. Transport reduced loss by 6.77% versus the schedule but dropping version shares entirely did better. Component count warrants an independent test. Each comparison used the same known outcomes, so choosing a winner here would overstate generalization. [All sensitivities and changed calls](sensitivity.json)

## Language model

### 4. Inspect the spectrum, then test a smaller adapter

The [spectral check](spectrum.py) decodes the original quantized query projection in each of 30 attention layers. Using squared singular values, the smallest rank retaining 90% of squared matrix energy varied from 69 to 247 of 576. In one seeded shuffle of the entries per layer the range was 292–295. This shows structure. It gives no accuracy guarantee and provides no basis to prune the decoder automatically. See [research on spectra of neural weights](https://proceedings.mlr.press/v97/mahoney19a.html).

A separate symmetry gives an exact simplification. For a given field, the [original reviewer](../specialist/decision.hpp) selects the largest of `aᵢ·h + bᵢ + 0.08 × logitᵢ`. Subtract the last option's adapter contribution `aᵣ·h + bᵣ` from **every** option, preserving each base logit. All pairwise differences are unchanged in exact arithmetic. The reference row is zero and can be omitted. This uses the familiar [reference-category parameterization](https://mc-stan.org/docs/stan-users-guide/QR-reparameterization.html) on already fitted coefficients.

The [offline implementation](relative.py) stores 5 risk rows, 5 check rows and 2 stance rows instead of 6, 6 and 3. Each row includes 576 hidden dimensions and a bias. This reduces the adapter from **8,655 to 6,924 coefficients**. At four bytes each this saves 6,924 bytes before packaging. The 84,190,464-byte quantized decoder stays intact. Runtime savings were not measured.

[Native comparison](relative.json) of the original and compact heads used the original predicted prefix at each field. No field diverged, so both followed the same path. All 519 selected fields and all 519 stored integer margins matched across 85 fitting examples, 13 template variations and 75 descriptions from public release filings. The last set used a constant evidence statement, with no outcome labels. Agreement establishes compatibility only on these inputs. Float32 rounding can matter near ties. Margin equality here concerns the stored quantized margins.

A [rank truncation experiment](spectrum.json) on the 98 authored examples tested dropping smaller singular components of the remaining adapter rows. Limiting each field to rank four preserved every fitting answer yet changed one of 13 variations and 160 of 294 stored margins on the original prefixes. At rank one, 78 answers differed. No base layer was modified. The practical next test is replay on previously unseen proposals and a measurement of Wasm instructions, memory and decisions near the boundary.

### Reproduce the optional native test

Prepare the [original project weights](../specialist/README.md#public-deployments-and-reproducibility) with `python3 specialist/pack.py` if needed. Restore the Phase 87 public filings as for the main replay. Use NumPy 2.3.5, GCC with SSE4.1 and OpenMP on x86-64. From `governor/` run

```sh
bash timing107/decoder.sh
```

The script checks the packed decoder, positions and vocabulary, works in a temporary directory and compares both JSON outputs with the published versions. The extra check does not deploy either head or add an inference call to the monitor.
