# Phase 89 · Will a stalled rollout restart?

[Public dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?stall89) · [Protocol](PROTOCOL.md) · [Locked forecasts](lock.json) · [Independent labels](independent.json) · [Score tables](report.json) · [Certified Lab](opening.json) · [Forward records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Both panels rule out promotion.** On the 19-release replay the new model reduced daily Brier loss on the seven inactive releases by **39.28%**, but increased it on the twelve deployed releases by **8.86%**. The six September releases showed the same tradeoff. The serving decoder, 90-day observer and January 1–8 forecasts remain unchanged. The research canister has no voting authority.

## What we learned

On the larger replay, ten of seventeen releases waiting at least 48 hours for their first arrival started within the next week. Ten of twelve paused rollouts resumed. The historical evidence suggests that a release which has already reached a subnet behaves differently from one that has yet to start. These small samples do not establish why a rollout paused.

| Historical check | Six September releases | Nineteen October–December releases |
| --- | ---: | ---: |
| Adoption by close | 3 of 6 | 12 of 19 |
| Phase 88 adoption loss | 0.267154 | 0.241789 |
| Phase 89 adoption loss | 0.270395 | 0.236120 |
| Adoption calibration gap, Phase 88 → 89 | 41.63% → 16.45% | 17.48% → 7.34% |
| Daily loss, Phase 88 → 89 | 0.039417 → 0.039281 | 0.051971 → 0.051190 |
| Daily loss on releases with an arrival | 10.33% higher | 8.86% higher |
| Daily loss on releases without an arrival | 23.94% lower | 39.28% lower |
| Recovery within seven days | 6 of 9 stalls | 20 of 29 stalls |
| Pooled recovery loss → calibrated recovery loss | 0.247609 → 0.191479 | 0.232621 → 0.176725 |
| Reduction in seven-day loss | 22.67% | 24.03% |

A lower Brier loss means a smaller mean squared probability error. The calibration gap is the weighted average of the absolute differences between predicted and observed adoption rates in five fixed bands. Eighteen of nineteen calibrated forecasts in the replay and all six in September fell in the 60–80% band. Better aggregate calibration can coexist with poor discrimination.

The simpler model using recent family rates achieved 0.051035 daily loss and 0.235269 adoption loss on the larger replay, slightly better than the version using the decoder. Its adoption calibration gap was 8.92%. Language features have yet to demonstrate a consistent advantage. The two recovery horizons had identical outcomes and scores on these 38 historical stalls. Count this as one body of evidence.

## How the test works

1. The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/7416bc383cb79f129ac4f90b19d9c29b239650fc) preceded fitting. We rebuilt 97 original Gen 2 release-note scores and matched all 63 recorded in Phase 88. We joined the original filings to changes in the pinned set of 47 subnet keys. Some historical keys have retired. An arrival requires a transition from a known different revision to the proposed one.
2. Fit on 50 complete releases filed from September 26, 2025 through June 26, 2026. Four had no arrival. Calibrate on 12 later releases filed July 24 through August 14, 2026. Six had no arrival. Each outcome horizon closed before the next group. Overlapping and incomplete examples were omitted. The [new predictions](https://github.com/adecker-web/icp-governance-lab/commit/a10b4b08d846db3e7722b923d8a948d944cb2051) reached main before the Phase 89 scoring run. Phase 88 already disclosed the historical outcomes, so neither test panel is blind.
3. Use the first filing per revision. Split base, corrective and other variant releases using the note prefix. The adoption estimator combines a Laplace-smoothed family rate with the fixed Gen 2 probability in a four-to-one ratio, then updates that estimate using the family’s later calibration observations and a prior weight of three. We trained the forecasting layers while keeping all decoder weights fixed.
4. Daily origins start at the first 05:00 UTC strictly after filing. Each target covers the following noon to the next noon, excluding the first endpoint. The final window closes after 21 daily periods. Before the first arrival, the timing estimate is multiplied by the remaining chance of adoption. Subsequent estimates distinguish arrivals in the past day from pauses.
5. At the first 48-hour stall before an arrival and the first such pause afterward, ask whether any arrival will occur within seven days and by the horizon. Only origins with seven full days left qualify. Recovery models shrink the family and rollout-state rates toward the pooled training rate and update on the later sample. They do not use the decoder score. Daily windows within a release and the two possible stall examples are correlated. No permanent-abandonment label is inferred.
6. The [SSGI Training Lab](Lab.mo) at `xe6fz-ayaaa-aaaeo-qabdq-cai` independently fitted the model from the earlier verified rows. Native code runs the full decoder. The Lab forecasts from precomputed probabilities and the state visible at each origin. Its certificate, 116 probes, 525 daily results and 38 paired recovery forecasts were checked. Python and JavaScript independently reconstructed the labels using the same public history. [Lean](Rules.lean) covers timing and arithmetic properties only. Outside replication remains open.

## Public prospective test

The [publisher](../../.github/workflows/icp-stall89.yml) runs at minutes 13 and 43 of each hour, subject to GitHub Actions delivery. The [startup run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53157430967) rebuilt and checked all three frozen Phase 88 checkpoints. It initialized a [dedicated data branch](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts) with the experiment scope. No real version was eligible at startup.

The first 20 distinct new versions filed from January 2, 2027 at 05:00 UTC count, including misses. Each create-once record contains both experiments’ adoption forecasts and all conditional paths. The publisher checks for recorded deployments and skips the last 90 seconds before the first 05:00 cutoff. A delayed schedule can miss a release. A missed version cannot be replaced. The workflow disables its own schedule after all 20 versions are accounted for or past deadline. It has no IC credentials and never pushes to main.

[Witness verification](witness.py) requires one data commit per record, the exact digest, a matching successful workflow attempt and an Actions log confirming the commit and filename. The post-push step’s GitHub timestamp must precede the first origin and the first arrival. Retain job logs and evidence while available. Access to the Actions logs requires a GitHub CLI session with read access. [Scoring](settle.mjs) verifies both forecast generations, requires complete registry coverage past the horizon and withholds the group score when evidence is missing. Twenty mature releases still require independent review. Publication is automated. Scoring and independent review are separate.

## Reproduction

From `governor/` with the [Phase 88 toolchain](../select88/), use `bash stall89/verify.sh --offline` for the committed evidence, optimizer replay, simulated publication, rejection checks, Lean proofs, WASI comparison, UI and saved certificate. Omit the flag to verify against the live Lab. Use `--full` to fetch the historical records and rerun native inference.

For a current prospective audit, restore the Phase 88 source history and decoder inputs, then run the following from `governor/`.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 stall89/witness.py
node stall89/settle.mjs
```

The January 1–8 batch is evaluated separately by `node forecast87/settle.mjs`. The development roadmap remains at five of eight milestones, with prospective validation, outside replication and a supervised pilot outstanding.
