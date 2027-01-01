# Phase 90 · Which expert should forecast a rollout?

[Explore the daily forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?experts90) · [Protocol](PROTOCOL.md) · [Predictions](lock.json) · [Score tables](report.json) · [Independent calculations](independent.json) · [Certified checkpoint](opening.json) · [Prospective records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep the current governor.** The adaptive model made fewer errors on releases with no deployment but lost accuracy on those that deployed. It failed the registered criteria in both historical groups. It enters the three-generation prospective comparison as a research candidate. The serving decoder, the 90-day experiment, recovery forecasts, January 1–8 predictions and voting permissions remain unchanged.

## What changed

Three new timing experts and the original Phase 89 timing model estimate the chance of a change to a specific GuestOS version on any of the 47 tracked registry keys. The router assigns weights to those forecasts. It can see the release filing and registry transitions strictly before 05:00 UTC. The target window begins seven hours later at noon, excludes the opening instant and includes the following noon. A return to a version counts as another arrival. These are transition counts, so one subnet can contribute more than once.

The first 50 releases train the timing experts. The next 12 supply 252 daily examples for choosing weights. A validation example uses the earlier uncalibrated adoption estimate. After choosing the weights, we refit the three experts on all 62 releases and use the frozen Phase 89 calibrated adoption estimate. No example from the two evaluation panels enters fitting. Both panels were previously scored, so these are historical checks. The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/55120c1ca9ff1cb1895f95a8a16c8f8626b60da2) preceded fitting and the [prediction lock](https://github.com/adecker-web/icp-governance-lab/commit/49de6204929bbd29d7c3a86b0d27e05aa0428567) preceded grading.

| State at the forecast cutoff | Calibration days | Days with an arrival in the target window | Learned mix |
| --- | ---: | ---: | --- |
| Waiting under 48 hours | 19 | 3 | 100% total arrivals |
| No start after 48 hours | 116 | 2 | 100% recent pace |
| Arrival in the last day | 24 | 11 | 50% Phase 89 and 50% total arrivals |
| Short pause | 10 | 1 | 100% total arrivals |
| Paused for at least 48 hours | 83 | 3 | 100% Phase 89 |

The age expert uses the exact day and state. Total arrivals uses cumulative count and weekday. Recent pace uses trailing 24-hour count and age band. Each smooths sparse estimates toward a broader rate. Count bins are 0, 1, 2–5, 6–15, 16–29 and 30 or more. Zero counts before the first arrival still leave age or weekday available. Each state compares 35 mixtures in quarter steps. A small penalty discourages concentration. The model uses integer basis points throughout.

The [Motoko Lab](Lab.mo) at `wjqbx-pqaaa-aaaeo-qabea-cai` fits the experts and weights on installation. It accepts queries only. The native 135M-parameter decoder supplies the Phase 89 language score. Its weights were held fixed. The Lab and JavaScript produced matching checkpoints, 176 control responses and 525 daily predictions. Python separately reconstructed the event history, inputs at 1,827 cutoffs and evaluation losses. Both implementations use the same source history. External replication remains open. The [Lean proofs](Rules.lean) cover the range of the integer blend, agreement among the experts, timing and sample-count properties. They provide no guarantee of forecast accuracy.

## Results

Daily Brier score measures the average squared probability error. Lower is better. Each release contributes 21 correlated days.

| Forecast | Six September releases | Nineteen October–December releases |
| --- | ---: | ---: |
| Phase 88 frozen | 0.039417 | 0.051971 |
| Phase 89 statistical | 0.039316 | 0.051035 |
| Phase 89 calibrated | 0.039281 | 0.051190 |
| Release age | **0.035886** | **0.050742** |
| Total arrivals | 0.061282 | 0.062891 |
| Recent pace | 0.064806 | 0.070685 |
| Equal weights | 0.044872 | 0.051498 |
| Same router with statistical adoption | 0.043805 | 0.051812 |
| Phase 90 adaptive | 0.043900 | 0.052046 |

| Phase 90 against Phase 89 calibrated | September | October–December |
| --- | ---: | ---: |
| Lower loss per release | 2 of 6 | 10 of 19 |
| Daily error overall | 11.76% higher | 1.67% higher |
| Error on deployed releases | 21.71% higher | 6.10% higher |
| Error on inactive releases | 20.15% lower | 27.27% lower |
| Five-bin absolute calibration gap, Phase 89 → 90 | 4.86% → 4.98% | 4.40% → 3.67% |

On the larger replay, the biggest loss came after 48 hours without a first arrival. The training split used for routing contained just 2 positive days in 116 such windows. The replay had 13 in 146. The router gave this state entirely to the pace expert. In September the largest loss came while releases were already rolling out.

The adaptive model failed the daily comparisons against both earlier generations, the statistical reference and the language-free inference variant in each group. It also missed the active-release requirement in each and lost to equal weights on the larger panel. Removing the language input while keeping the weights fixed slightly reduced error in both groups. This isolates the signal at inference only.

**The age expert ranked first in both panels, yet received zero weight in every state.** Choosing it after scoring would reuse the evaluation outcomes. A useful next experiment would measure how often the preferred expert changes across chronological training splits and retain a simple fallback when positives are rare. Keep the current comparison locked.

## The next 20 releases

The existing [workflow](../../.github/workflows/icp-stall89.yml) retains its Phase 89 name, branch, permissions and schedule at minutes 13 and 43 of each hour. GitHub can delay runs. The first 20 eligible distinct versions from January 2, 2027 at 05:00 UTC count. A single append-only record contains the unchanged Phase 88 and 89 pair and a separate Phase 90 payload bound to that pair. Each release commits 27 possible state and count combinations per day for all 21 days before the first cutoff and the first arrival. Probabilities are in basis points. The [selector](forward.mjs) uses the pre-origin registry history to choose one combination per day.

The [witness](../stall89/witness.py) checks the public commit and matching successful Actions job. Capture the evidence while job logs are available. The [scorer](settle.mjs) independently replays the earlier forecasts, checks the new table and withholds the comparison until all 420 days have matured. A missed or invalid release cannot be replaced. Missing activity subgroups fail the checks. Even a passing score would require external review. Publication is automatic. Assessment is a separate step.

## Reproduction

From `governor/` with the [Phase 88 toolchain](../select88/), run `bash experts90/verify.sh --offline` to rebuild, check the saved certificate and exercise the tests with committed evidence. Omit the option for live Lab verification. Use `--inputs` to rebuild the history from already restored files or `--full` to run the Phase 89 restoration and decoder checks first.

For a prospective audit after restoring the source history and native decoder inputs, use GitHub CLI with read access to Actions logs and run these commands from `governor/`.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 stall89/witness.py
node stall89/settle.mjs
node experts90/settle.mjs
```

Development remains at five of eight roadmap milestones. Prospective validation, independent replication and a supervised pilot remain open.
