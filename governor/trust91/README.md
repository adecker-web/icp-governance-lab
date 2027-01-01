# Phase 91 · When should the governor trust a specialist?

[Interactive replay](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trust91) · [Registered protocol](PROTOCOL.md) · [Locked forecasts](lock.json) · [Results](report.json) · [Sensitivity analysis](diagnostics.json) · [Certified Lab](opening.json) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep the current governor.** Phase 91 beat all four individual experts on the larger historical replay. It missed the September target and failed the active and inactive release requirements on both panels. The candidate remains advisory. No serving weights, voting authority, original trial records or earlier forecasts changed.

## How the governor decides

Phase 90 gave the release-age expert zero weight even though it subsequently scored best on both historical panels. Phase 91 tests whether a different selection method can identify a reliable specialist before seeing the outcome. We [registered the rules](https://github.com/adecker-web/icp-governance-lab/commit/86ad3d2888ba31f2f8f454b9d28018087ae4ae9d) before fitting and [published all 525 forecasts](https://github.com/adecker-web/icp-governance-lab/commit/14f3b1dbe8a93a27b92bc07fe0ee509055f9c8a9) before grading. Both panels have previously known outcomes.

We simulated seven successive forecasting periods on the original 62 training releases. Each refit used only releases whose full 21-day observation window had closed before the new period began. Earlier examples could enter subsequent refits once their outcomes had matured. Thirteen releases predated the first validation period. The remaining 49 contributed 1,029 daily predictions.

| 2026 period | Closed releases used to fit | Releases evaluated |
| --- | ---: | ---: |
| January | 12 | 4 |
| February | 14 | 6 |
| March | 18 | 5 |
| April | 25 | 5 |
| May | 29 | 7 |
| June | 36 | 10 |
| July–August | 42 | 12 |

Every refit rebuilt the timing estimates and used only a family-based adoption estimate, excluding later language and calibration information. The four methods scored 0.072278 for Phase 89, 0.080509 for age, 0.100138 for total arrivals and 0.089025 for recent pace. Phase 89 therefore became the global fallback. The deployed selector uses the original calibrated Phase 90 expert outputs, including the frozen Gen 2 score. The difference between refitted and deployed inputs is a limitation. Phase 91 trains the selector only.

Each forecast falls into one of five rollout states. We split each state by whether the four predictions differ by at least ten percentage points. Within a condition, the best local expert can receive half the forecast weight only when the blend beats the fallback in most periods and still wins if any single period is removed. At least eight releases, four periods, three releases with positive days and three with negative days must contribute.

| Condition qualifying for a blend | Training days | Releases | Periods won | Specialist |
| --- | ---: | ---: | ---: | --- |
| Waiting under 48 hours, high disagreement | 51 | 41 | 6 of 7 | Total arrivals |
| Waiting at least 48 hours, low disagreement | 92 | 9 | 3 of 4 | Total arrivals |
| Arrival in the last day, high disagreement | 154 | 41 | 7 of 7 | Total arrivals |

Before the first arrival the count is zero, so the total-arrivals expert can still use the day of the week. On the two historical panels, 273 days qualified for a blend. On the other 252 days, the governor used Phase 89 alone. The release-age expert still did not qualify. The time splits and overlapping windows share evidence, so their counts do not measure independent trials.

## Historical results

Each prediction covers a noon-to-noon UTC window on 47 tracked subnet records using evidence strictly before 05:00 UTC. Lower Brier scores mean smaller probability errors.

| Daily forecast | September, 6 releases | October–December, 19 releases |
| --- | ---: | ---: |
| Phase 88 frozen | 0.039417 | 0.051971 |
| Phase 89 statistical | 0.039316 | 0.051035 |
| Phase 89 calibrated, also the fallback | 0.039281 | 0.051190 |
| Release age | **0.035886** | 0.050742 |
| Total arrivals | 0.061282 | 0.062891 |
| Recent pace | 0.064806 | 0.070685 |
| Phase 90 | 0.043900 | 0.052046 |
| Blend without safeguards | 0.043467 | 0.050966 |
| Phase 91 | 0.044427 | **0.050040** |

| Phase 91 versus Phase 90 | September | October–December |
| --- | ---: | ---: |
| Releases with lower error | 3 of 6 | 11 of 19 |
| Daily error | 1.20% higher | 3.85% lower |
| Error on releases that deployed | 5.76% lower | 9.02% lower |
| Error on inactive releases | 35.21% higher | 45.37% higher |
| Five-bin calibration gap, Phase 90 → 91 | 4.98% → 4.75% | 3.67% → 5.72% |

On the larger panel, Phase 91 also beat the Phase 89 statistical forecast by 1.95% and the best individual expert by 1.38%. On the smaller panel, it lost to the statistical forecast by 13.00% and to the age expert by 23.80%. The stricter active-release benchmark was Phase 88. Active-release error exceeded that benchmark by 5.09% on the larger panel and 26.55% in September. The promotion checks therefore reject the candidate.

### How much of the gain was reliable?

Removing any one of the 19 releases left the advantage over Phase 90 positive. Against the age expert, omitting any one of proposals 144568, 144740 or 144983 reversed the ranking. These are sensitivity checks. They do not provide confidence intervals.

A [post-scoring breakdown](diagnose.mjs) identified 18 of 399 days with no first deployment after 48 hours and high disagreement. Ten of those days had an arrival in the target window. Keeping the fallback for those forecasts accounted for the entire net gain over Phase 90. On the other 381 days Phase 91 was slightly worse, by 0.000152 Brier points. In September only two of six comparable days had an arrival. The fallback lost ground there. No rule changed after this analysis.

A useful follow-up is to separate releases likely to start late from those likely to remain inactive, using evidence that can be timestamped before the cutoff. Keep the current comparison frozen and require new prospective evidence.

## Verification and prospective scoring

The isolated [SSGI Training Lab](Lab.mo) at `worhd-ciaaa-aaaeo-qabeq-cai` learns the selection policy on installation from the chronological replay predictions. JavaScript prepares those predictions. The Motoko and JavaScript trainers agreed on the checkpoint. The public Lab matched 246 control queries and 525 historical forecasts. [Python](score.py) independently refits the four timing methods for each period and checks the selector and losses. The implementations share historical sources. Outside replication remains outstanding. [Lean](Rules.lean) checks blend arithmetic, minimum support, unstable decisions, time ordering and the comparison after omitting one period. It makes no prediction-quality guarantee.

The [existing publisher](../../.github/workflows/icp-stall89.yml) keeps its schedule, permissions, branch and first 20 eligible versions starting January 2, 2027 at 05:00 UTC. Every new record can include a separate Phase 91 forecast bound to the exact Phase 90 table. Each of the 21 daily windows has 27 conditional paths in the Phase 90 order. Phase 91 stores the fallback, unrestricted blend and guarded forecast in basis points. The recorded path must match the pre-cutoff registry history.

If the optional preparation fails, the original forecasts can still publish. Missing Phase 91 entries cannot be backfilled. The [separate scorer](settle.mjs) verifies the earlier comparisons, original timestamps and the new predictions. It requires all 420 mature windows before reporting the group score and both activity subgroups to pass the checks. The first public receipt must predate both the first origin and first arrival. No score can trigger promotion or voting.

## Reproduction

From `governor/` with the [Phase 88 toolchain](../select88/), use `bash trust91/verify.sh --offline` for the committed evidence, independent replay, Motoko rebuild, proofs, publisher tests and saved certificate. Omit the option to verify the live Lab. Use `--inputs` with restored registry and filing data or `--full` to rerun the preceding restoration and native decoder checks.

For a live audit after restoring the source history and decoder inputs, use a GitHub CLI session with read access to Actions logs while the original logs are available.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 stall89/witness.py
node experts90/settle.mjs
node trust91/settle.mjs
```

The January 1–8 weekly forecasts and 90-day trial remain separate. Five of eight development milestones are complete. Prospective validation, independent replication and a supervised pilot remain open.
