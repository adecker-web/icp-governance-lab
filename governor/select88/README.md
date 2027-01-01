# Phase 88 · Learning when a rollout will happen

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?select88) · [Test protocol](PROTOCOL.md) · [Predictions](lock.json) · [Independent scoring](independent.json) · [Decision record](report.json) · [Lab receipt](opening.json)

**Keep the original decoder.** Both updates made the release adoption forecasts and the daily forecasts worse than the same pipeline with frozen Gen 2 weights. The research Lab exposes all three variants for comparison only. The 90-day observer, model serving path and January 1–8 forecasts are unchanged. No voting authority.

## Where the improvement came from

On the 19 previously studied releases, separating adoption from rollout timing reduced daily Brier loss **25.22%** versus the stronger Phase 87 model. Lower loss means better probability forecasts. The 12 releases with an arrival improved by 33.58% in aggregate. The seven with no arrival got 38.22% worse. Dropping one release at a time gave a 19.32% to 30.35% overall reduction. That range measures sensitivity to individual releases. Correlated releases and repeated days prevent interpreting it as a confidence interval.

| Model | 6 adoption | 126 days | 19 adoption | 399 days |
| --- | ---: | ---: | ---: | ---: |
| Calendar trained here | — | 0.107568 | — | 0.114008 |
| Release type with timing rules | 0.266497 | **0.039169** | 0.248690 | 0.053364 |
| Original decoder with timing rules | 0.267154 | 0.039417 | **0.241789** | **0.051971** |
| Full update | 0.279683 | 0.040114 | 0.249143 | 0.052609 |
| Limited update | 0.268860 | 0.039512 | 0.242763 | 0.052049 |
| Phase 87 before feedback | — | — | — | 0.069499 |
| Phase 87 with feedback | — | — | — | 0.077286 |

Values use the exact squared error sums rounded to six decimal places. The release-type model led both comparisons on the six September releases that crossed an earlier cutoff. That small sample provides no evidence of a clear advantage from language features. The models differ in training periods, inputs and task design. The 25.22% comparison is between complete forecasting procedures. It cannot isolate the value of any single feature. The [paired diagnostics](diagnostics.json) retain every release.

## Evidence and timing

The Phase 87 archive contains 7,078 proposal IDs from 138701 through 145778. We reproduced the archived filing and Registry digests. Seventy of 108 election proposals still had directly retrievable text and all 70 matched. We used the first filing of each revision. The 24 fit and 14 feedback releases ran from October 2025 through June 2026. Only 3 of these 38 had no recorded adoption. The 20 calibration releases stayed out. The six September boundary releases and 19 October–December releases were graded separately. Three of six and twelve of nineteen had an arrival.

A tracked arrival is a change from one known revision to the proposed revision in the original set of 47 subnet keys. Historical keys may retire. The model predicts any arrival after filing through the end of the 21st daily window. Each forecast uses history strictly before 05:00 UTC, beginning at the first such cutoff after filing. Labels cover the next noon through the following noon, excluding the left endpoint. A deployment between filing and the first noon counts for adoption. Inactivity means no arrival by the final cutoff. The study cannot establish permanent abandonment.

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/e925aa0596c2526623c37e2332e8e3eda87cacdc) was recorded before fitting. The [prediction file](https://github.com/adecker-web/icp-governance-lab/blob/cc6d771d30323d6e2865fc24312d4540d689d1cd/governor/select88/lock.json) was locked locally before grading. Publication to main followed local scoring. The historical evaluation is retrospective. The independent Python and JavaScript implementations agreed on all 25 adoption outcomes and 525 daily labels. Both use the same public evidence. Outside replication remains open.

## What the SSGI Training Lab trained

1. [Native inference](encode.cpp) ran the full Gen 2 decoder on a short extract of each release note. The yes/no next-token logit difference determines the language probability. The [trainer](decoder.py) used the observed binary residuals and an approximate gradient through the quantized projection to update the 576 final RMS normalization scales. Other decoder parameters and the advisory readout stayed fixed.
2. The full gradient step changed 570 scales. A proximal penalty and a per-coordinate cap of 1/512 changed 560. We rebuilt both complete checkpoints and ran each through the native decoder again. [Checkpoint hashes, final scales and outputs](decoder.json) allow exact reconstruction from the Gen 2 base.
3. [Lab](Lab.mo) `xd7dn-naaaa-aaaeo-qabda-cai` on the SSGI Training Lab subnet independently recomputes both fixed-point gradient updates and fits the timing and adoption statistics. Native code supplies the decoder derivatives and next-token probabilities. The canister runs the optimizer and timing model. The checkpoint binds both weight changes and model counts. The live Lab matched 73 control cases and all [525 daily outputs](validation.json).
4. The adoption estimate gives four parts to the Laplace-smoothed release-type rate and one to the language estimate. Before the first arrival, the probability of adoption is adjusted using the fraction of training adopters still unseen at this age. The daily probability is this posterior multiplied by the conditional timing rate among adopters. After an arrival the model chooses the active or paused rate using only the previous 24 hours. Timing blends smoothed age and weekday counts in a two-to-one ratio. The calendar comparator uses the training weekday rate alone.
5. [Replay](retention.json) checked raw Gen 2 actions including the fixed advisory correction on 58 archived packets and 132 labeled challenges. The limited step preserved 190/190 actions. The full step changed R13 from Proceed to Defer and N36 from Defer to Proceed. Both changes agreed with the test key. The fixed rule rejects any change regardless of direction. Both candidates also independently failed the forecasting rules.
6. Preservation alone cannot establish safety. On the 132 labeled challenges the raw original and limited decoders each matched only 50 keys and produced 64 unsafe approvals. The full update matched 52 and produced 63 unsafe approvals. These counts precede separate technical and structured evidence checks. See the [Gen 2 comparison](../gen51/). An unsafe approval means Proceed when the key says Hold or Defer.

## Reproduce or challenge the result

From `governor/` with the [Phase 87 prerequisites](../forecast87/) run `bash select88/verify.sh --offline` for the stored evidence, Lean guard properties, native JavaScript and Motoko agreement, compiled WASI checks, rejection tests, dashboard tests and saved certificate. Omit the flag to query the live Lab. The Lean file proves the stated arithmetic and decision properties only.

For full re-extraction, also install the [Phase 51 native toolchain and weights](../gen51/) and run `bash select88/verify.sh --full`. This rebuilds the archives, decoder features, candidate checkpoints, action tests and independent labels. It requires the public IC endpoints. A lightweight [score audit](audit.py) needs only Python 3.11+ and the committed files. Run `python3 select88/audit.py` to verify the input digests, both score panels, the 190-action replay and every rejection reason.

## Prospective test

For the first 20 distinct new release versions filed on or after January 2, 2027 at 05:00 UTC, freeze all three possible daily routes before the first origin. The release, text digest, model lock, three decoder outputs, adoption estimates and all conditional paths are bound together. Use `python3 select88/next.py fetch` and `node select88/forward.mjs` after setting up the native models. The latter only prepares local, create-once drafts under `build/88/`. No automatic publication is enabled.

Independent reviewers must verify publication before the first cutoff and first arrival, including the content digest. Supply `build/88/witness-ID.json` with `record` set to the published forecast object and `witness` containing its independently verified HTTPS URL, UTC epoch second `time` and SHA-256 `digest` of the compact JSON plus one newline. A local or Git author timestamp is insufficient. The scorer checks digest, timing and reproduction. It relies on the reviewer to authenticate the external publication record. Run `node select88/settle.mjs` after refreshing filings and the pinned archive. It reads live Registry history, waits for a write past the horizon, rejects late or altered receipts and withholds a group score if any forecast was missed. It cannot promote a model. This is an evaluation procedure, separate from the scheduled 90-day observer.

The next research priority is to collect more inactive versions, estimate the chance of adoption across release types, and compare a revised timing model against the frozen one on fresh evidence. The existing roadmap still has five of eight milestones complete. Prospective validation, outside replication and a supervised advisory pilot remain open.
