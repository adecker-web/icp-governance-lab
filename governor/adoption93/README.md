# Phase 93 · Will a release deploy, and when?

[Inspect a forecast](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adoption93) · [Test rules](PROTOCOL.md) · [Locked predictions](lock.json) · [Full results](report.json) · [Public forecast ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Phase 93 remains advisory.** Daily Brier loss on inactive releases fell about 20% relative to Phase 92. On active releases it rose about 4.5%. All ten inactive releases still received at least a 50% chance of deployment at filing and again at the first eligible 48-hour check. The model reduced the size of its errors on inactive versions without solving the classification problem.

## How to read one forecast

For [proposal 144194](https://dashboard.internetcomputer.org/proposal/144194), the third forecast estimated a 79.06% chance of reaching any tracked subnet by the end of day 21. Conditional on that happening, it estimated the chance of an arrival during the daily window at 92.64%. Multiplying the two gave a daily forecast of 73.24%. The registry recorded an arrival that day.

Adoption means a transition to the target revision on at least one of 47 tracked registry keys after filing and through the end of the last window. A release can be inactive on these keys and deploy elsewhere or later. The daily question counts a transition within a noon-to-noon UTC window. Each forecast uses evidence strictly before 05:00 UTC. At the first eligible origin at least 48 hours after filing, a still-unseen release gets one delayed-start forecast. We do not sum the daily probabilities because multiple days can have arrivals.

## Historical results

We [registered the protocol](https://github.com/adecker-web/icp-governance-lab/commit/69907ce64795b5c551ff39c548b04a6f8d283c32) before fitting and [locked the predictions](https://github.com/adecker-web/icp-governance-lab/commit/774d346e8677297ba15b6ae198046e1e7d9e756e) before scoring. Earlier phases had already studied the outcomes of these panels. The historical replay measures performance on known releases. It cannot establish future accuracy.

Lower Brier loss means less squared error in a probability forecast. Changes use unrounded losses. The daily and delayed-start references below are Phase 92. The filing reference is Phase 89's calibrated adoption estimate.

| Forecast | September, 6 releases | October–December, 19 releases |
| --- | ---: | ---: |
| Active / inactive releases | 3 / 3 | 12 / 7 |
| At filing, Phase 89 → 93 | 0.270395 → 0.259227 (−4.13%) | 0.236120 → 0.238406 (+0.97%) |
| Starts after waiting at least 48 hours | 3 of 6 | 10 of 17 |
| At 48 hours, Phase 92 → 93 | 0.291990 → 0.301527 (+3.27%) | 0.259036 → 0.246900 (−4.68%) |
| Daily, all releases | 0.042388 → 0.042059 (−0.78%) | 0.046955 → 0.046787 (−0.36%) |
| Daily, active releases | 0.064599 → 0.067878 (+5.08%) | 0.059673 → 0.062345 (+4.48%) |
| Daily, inactive releases | 0.020176 → 0.016240 (−19.51%) | 0.025154 → 0.020118 (−20.02%) |
| Daily, before first arrival | 0.042296 → 0.041729 (−1.34%) | 0.043750 → 0.043380 (−0.85%) |

The recent-weight model beat its equal-weight control on all three main measures in both groups. The control's daily losses were 0.043556 and 0.048212. Phase 89's 48-hour restart forecast beat Phase 93 in September (0.281914), while Phase 93 did better in the larger group (Phase 89 scored 0.253010). Phase 91 still had lower error on inactive releases in the larger group (0.019498). Both groups failed the [promotion checks](grade.mjs).

The apparent daily improvement is sensitive to individual releases. Omitting one release at a time moved the advantage over Phase 92 between −0.000398 and +0.001500 in September and between −0.000276 and +0.000562 on the later panel. Daily observations within a release are related. These sensitivity ranges provide no confidence interval.

## Why the model still misses inactive releases

The [post-scoring analysis](diagnose.mjs) grouped versions by the two inputs used by the dedicated 48-hour adoption estimate. On the larger panel, two groups account for 12 of 17 delayed releases.

| Same family and competing activity | Phase 93 probability | Arrived | Inactive |
| --- | ---: | --- | --- |
| Base, competing filing without tracked activity | 79.06% | 144194, 144316, 144738 | 144832, 144946 |
| Other, competing filing without tracked activity | 74.78% | 144740, 144830, 144948 | 144198, 144741, 144831, 144949 |

Any deterministic yes-or-no rule giving one answer per group must miss at least two in the first and three in the second. That five-error lower bound applies to these observed cases and these inputs. New, verifiable information could distinguish them. In September, the two groups separated outcomes but both probabilities exceeded 50%. [All groups and release-level effects](diagnostics.json) are available for inspection. No model parameters changed after the analysis.

## Training and verification

The [isolated SSGI Training Lab](Lab.mo) at `watkl-zyaaa-aaaeo-qabfq-cai` fits the model at installation and exposes queries only. The Gen 2 language decoder, serving model and voting permissions are unchanged.

* **Adoption.** Of 50 earlier training releases, 46 deployed. Of 12 later ones, six deployed. We chose threefold weight for the later period after inspecting this shift. A control weights all releases equally. Each release contributes at most one label per horizon. The model uses 62 filing labels, 350 daily observations before first arrival and 52 dedicated delay labels.
* **Timing.** We learn timing on waiting days from releases that eventually deployed. We also adjust the frozen Phase 92 daily estimate by the equal-weight adoption probability to avoid discounting twice. Both models use the same conditional timing. On 160 of 254 waiting days in evaluation, no training release still waiting at that age subsequently deployed. Those days use Phase 92's daily probability as a conservative conditional estimate. All 271 forecasts after a first arrival remain identical to Phase 92.
* **Validation.** The Lab passed 196 controls. Its [certified checkpoint](opening.json) and [module](manifest.json) match the rebuilt version. All 25 initial estimates and 525 daily forecasts matched, including 23 eligible 48-hour estimates. [Python](score.py) reconstructed the inputs and losses independently using the same archives and frozen references. This is an implementation check. External replication remains open. [Lean](Rules.lean) verifies probability bounds, monotonicity, rounding, distinct horizon indices and the lower bound for tied inputs. It gives no guarantee of predictive accuracy.

## Prospective test and reproduction

The [existing publisher](../../.github/workflows/icp-stall89.yml) uses the same first 20 eligible distinct releases starting January 2, 2027 at 05:00 UTC. The [conditional table](forward.mjs) ties all 18 possible combinations per day to the Phase 92 record. The public receipt must precede the first forecast origin and first arrival. Invalid or missing Phase 93 attachments leave earlier records publishable. The [scorer](settle.mjs) rejects substitutions, requires all 420 mature windows and verifies the earlier scores and source coverage. Scoring is a separate manual audit. No automatic promotion or votes are possible.

From `governor/` with the [Phase 88 toolchain](../select88/), run `bash adoption93/verify.sh --offline` to check the committed evidence, rebuild the Lab and replay the tests. Omit the flag to verify the live Lab too. With restored archives, `--inputs` also re-extracts the inputs and reruns Python scoring. Use `--full` to restore and check the earlier phases first.

After restoring historical inputs, run the following while the original Actions logs are available using GitHub CLI with read access.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node intent92/settle.mjs
node adoption93/settle.mjs
```

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) and the January 1–8 weekly forecasts remain separate. The roadmap still has five of eight milestones complete. Prospective validation, independent replication and a supervised pilot remain open.
