# ICP Governance Lab · Phase history

**Our goal is to end ICP governance staking and replace stake-weighted voting with independent, verifiable AI governance.** SSGI contributes one advisory reviewer. [Project mandate and success criteria](MISSION.md)

[**Open the public dashboard**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/) · [Governor source and build instructions](governor/) · [First 208 reviews](governor/reports/initial-reviews.csv) · [Offline review exercise](docs/review-pilot.html)

<!-- phase-index -->
## Phases 1–129

Jump to any phase. The newest results appear first.

[129](#phase-129) · [128](#phase-128) · [127](#phase-127) · [126](#phase-126) · [125](#phase-125) · [124](#phase-124) · [123](#phase-123) · [122](#phase-122) · [121](#phase-121) · [120](#phase-120)

[119](#phase-119) · [118](#phase-118) · [117](#phase-117) · [116](#phase-116) · [115](#phase-115) · [114](#phase-114) · [113](#phase-113) · [112](#phase-112) · [111](#phase-111) · [110](#phase-110)

[109](#phase-109) · [108](#phase-108) · [107](#phase-107) · [106](#phase-106) · [105](#phase-105) · [104](#phase-104) · [103](#phase-103) · [102](#phase-102) · [101](#phase-101) · [100](#phase-100)

[99](#phase-99) · [98](#phase-98) · [97](#phase-97) · [96](#phase-96) · [95](#phase-95) · [94](#phase-94) · [93](#phase-93) · [92](#phase-92) · [91](#phase-91) · [90](#phase-90)

[89](#phase-89) · [88](#phase-88) · [87](#phase-87) · [86](#phase-86) · [85](#phase-85) · [84](#phase-84) · [83](#phase-83) · [82](#phase-82) · [81](#phase-81) · [80](#phase-80)

[79](#phase-79) · [78](#phase-78) · [77](#phase-77) · [76](#phase-76) · [75](#phase-75) · [74](#phase-74) · [73](#phase-73) · [72](#phase-72) · [71](#phase-71) · [70](#phase-70)

[69](#phase-69) · [68](#phase-68) · [67](#phase-67) · [66](#phase-66) · [65](#phase-65) · [64](#phase-64) · [63](#phase-63) · [62](#phase-62) · [61](#phase-61) · [60](#phase-60)

[59](#phase-59) · [58](#phase-58) · [57](#phase-57) · [56](#phase-56) · [55](#phase-55) · [54](#phase-54) · [53](#phase-53) · [52](#phase-52) · [51](#phase-51) · [50](#phase-50)

[49](#phase-49) · [48](#phase-48) · [47](#phase-47) · [46](#phase-46) · [45](#phase-45) · [44](#phase-44) · [43](#phase-43) · [42](#phase-42) · [41](#phase-41) · [40](#phase-40)

[39](#phase-39) · [38](#phase-38) · [37](#phase-37) · [36](#phase-36) · [35](#phase-35) · [34](#phase-34) · [33](#phase-33) · [32](#phase-32) · [31](#phase-31) · [30](#phase-30)

[29](#phase-29) · [28](#phase-28) · [27](#phase-27) · [26](#phase-26) · [25](#phase-25) · [24](#phase-24) · [23](#phase-23) · [22](#phase-22) · [21](#phase-21) · [20](#phase-20)

[19](#phase-19) · [18](#phase-18) · [17](#phase-17) · [16](#phase-16) · [15](#phase-15) · [14](#phase-14) · [13](#phase-13) · [12](#phase-12) · [11](#phase-11) · [10](#phase-10)

[9](#phase-9) · [8](#phase-8) · [7](#phase-7) · [6](#phase-6) · [5](#phase-5) · [4](#phase-4) · [3](#phase-3) · [2](#phase-2) · [1](#phase-1)
<!-- /phase-index -->

<a name="phase-129"></a>
## Phase 129 · Matching notes to changes

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reader129) · [Results](governor/reader129/) · [Reproduce or supply a challenge](benchmarks/v10/) · [Protocol](benchmarks/v10/PROTOCOL.md)

**The new reader found 40 swapped notes in 46 reviews on the harder NNS test**, up from 31 and level with word overlap. On 87 later Git changes, it flagged 30 swaps in 43 reviews. The trained text matcher flagged 28. Different tie orderings could reverse that lead. Neither advancement criterion passed.

In a separate historical replay, 109 of 173 upgrades were followed by a different program on the same canister within 14 days. Using that canister’s own history predicted replacement better than adding word coverage. The live reviewer and forecasts stayed unchanged.

[Certified Lab](https://dashboard.internetcomputer.org/canister/r5rex-wyaaa-aaaeo-qabxq-cai) · [Training tests](https://github.com/adecker-web/icp-governance-lab/actions/runs/53341983131)

<a name="phase-128"></a>
## Phase 128 · Code changes and payments

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact128) · [Results](governor/impact128/) · [Reproduction](benchmarks/v9/) · [Protocol](benchmarks/v9/PROTOCOL.md)

A provider list kept its size while swapping one name for another. The NNS corrected the list 17 hours and 46 minutes before the first affected payout. All 615 payments we checked matched the ledger. Keeping the earlier list would have shifted more than 18,000 ICP in each direction, with an estimated net increase of 828.29–828.30 ICP.

Six program upgrades kept identical service definitions. All 20 isolated upstream tests passed, and three failed when we restored earlier behavior. One configured subnet left actual SNS rotation unresolved. On 92 historical note pairs with 46 review slots, word overlap found 43 simulated swaps and the frozen reader found 39. The reader stays advisory.

[Certified read-only Lab](https://dashboard.internetcomputer.org/canister/r2qcd-3aaaa-aaaeo-qabxa-cai) · [Upstream test results](https://github.com/adecker-web/icp-governance-lab/actions/runs/53338302591)

<a name="phase-127"></a>
## Phase 127 · Checking release notes

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127) · [Results](governor/risk127/) · [Audit](governor/risk127/AUDIT.md) · [Reproduce](benchmarks/v8/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/rttj7-niaaa-aaaeo-qabwq-cai)

Across 120 NNS upgrades the requested hashes matched the publisher files. We compared 118 interfaces and confirmed two removed methods in the binaries. The adapted reader caught 14 simulated swaps in 16 slots. Word overlap won more pairs and did better on substitutions within the same target. No model promotion followed.

Both small adapters resumed through timer-driven gradient checkpoints in PocketIC. The historical forecast covers 31 interface comparisons. The 548 simulated checks included five policy motions, missing evidence, shared control and budget boundaries. A separate two-of-three review experiment used temporary keys only. The trial, hourly verifier, ledger and live permissions stayed unchanged.

<a name="phase-126"></a>
## Phase 126 · Training beyond one call

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scale126) · [Methods and results](governor/scale126/) · [Reproduce](benchmarks/v7/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/ruspl-aqaaa-aaaeo-qabwa-cai)

Two updates at 1,026,480,000 parameters matched the native trainer across 79 PocketIC calls after increasing the simulator heap limit. Four low-rank fits identified 10 of 22 later components. The structured checks passed zero of 288 invalid simulations and missed 32 of 96 valid ones. The reader veto missed another 12. Six of 21 default path entries had a successor within 30 days.

<a name="phase-125"></a>
## Phase 125 · Hourly NNS verification

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?watch125) · [Methods and results](governor/watch125/) · [Build and timing tests](benchmarks/v6/) · [Training and deferral](governor/watch125/TRAINING.md)

Three revisions reproduced eight closed filings. None of 200 altered inputs passed as a match. The first hourly report had zero open filings, so pre-decision performance remains unknown. Eight small PocketIC training configurations produced identical adapter weights. Splitting the update reduced peak cost and raised total work.

<a name="phase-124"></a>
## Phase 124 · Rebuilding SNS Root

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rebuild124) · [Methods and results](governor/rebuild124/) · [Source checks](benchmarks/v5/) · [Build log](https://github.com/adecker-web/icp-governance-lab/actions/runs/53317602065) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/rguys-maaaa-aaaeo-qabva-cai)

A clean build of SNS Root at 2407385 matched #137920 and conflicted with #137919. The reviewer recovered 50 of 73 filed binaries. Filtering one conflicting training record raised role identification from 30 to 36 of 36 in a follow-up with six distinct method sets. The public NNS scan found zero open proposals. The study remains retrospective.

<a name="phase-123"></a>
## Phase 123 · From proposal to running code

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trace123) · [Methods and results](governor/trace123/) · [Software trace benchmark](benchmarks/v4/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/rpxto-2iaaa-aaaeo-qabuq-cai)

Two proposals with the same SNS Root title carried different programs. The review compared 50 retained filings with the release files for their stated builds. Forty-nine agreed. The other contained an earlier Governance program. Another 23 filings lacked direct NNS bytes.

<a name="phase-122"></a>
## Phase 122 · Same title, different actions

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?blind122) · [Methods and results](governor/blind122/) · [Action benchmark](benchmarks/v3/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/riwv2-xqaaa-aaaeo-qabua-cai)

On the second test of 893 filings, revised rules identified 811 actions correctly and deferred 82. Adding learned memory introduced one wrong answer. The revised rules stayed the research reference.

<a name="phase-121"></a>
## Phase 121 · Can the reviewer verify a claim?

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reason121) · [Methods and results](governor/reason121/) · [Claim benchmark](benchmarks/v2/) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/qfyru-yyaaa-aaaeo-qabtq-cai)

Across 385 examples, the revised reader recovered 26 of 35 supported claims, up from 18. Deterministic rules recovered 28 and remained the reference. This phase also introduced the container build and external reviewer guide.

<a name="phase-120"></a>
## Phase 120 · Can five forecasts beat one?

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ensemble120) · [Methods and results](governor/ensemble120/) · [Readiness review](governor/ensemble120/STATUS.md) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/qczxa-vaaaa-aaaeo-qabta-cai)

Combining five forecasting methods improved on Phase 118 in 10 of 18 comparisons. A simple median also beat the blend in 10 comparisons. Phase 118 stayed the reference. The January predictions remain available for later scoring.

<a name="phase-119"></a>
## Phase 119 · When should the model switch?

[Compare five methods](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive119) · [Forecast CSV](governor/adaptive119/forecasts.csv) · [Method and tests](governor/adaptive119/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/ql244-diaaa-aaaeo-qabsq-cai)

The selector had lower historical mean absolute error than Phase 118 in 8 of 18 comparisons, tied in 1 and had higher error in 9. Phase 118 remains the reference. Both sets of January forecasts stay fixed while the dashboard compares them against the same observations on demand. The trial and existing forecast ledger remain unchanged.

<a name="phase-118"></a>
## Phase 118 · What will holders and providers do next?

[Check January forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?prediction118) · [Forecast CSV](governor/prediction118/forecasts.csv) · [Method and tests](governor/prediction118/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qm32i-oqaaa-aaaeo-qabsa-cai)

The Lab recorded 18 forecasts for January 8, 15 and 29, 2027. Across 252 historical tests, it beat both the unchanged value and the 28-day trend on average in 6 of 18 comparisons. The dashboard checks published observations on demand from January 10, 17 and 31 UTC. The trial and existing forecast ledger remain unchanged.

<a name="phase-117"></a>
## Phase 117 · Would ending staking still lower supply?

[Try the response calculator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?behavior117) · [Evidence and results](governor/behavior117/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qz4lf-pyaaa-aaaeo-qabrq-cai)

Ending new staking rewards immediately leaves less modeled supply than continued staking in all eight cases from year 6 through year 20. Earlier payouts, higher replacement costs and lower demand delay that point to year 10 in one illustration and year 19 in a more severe one. All 19 providers in the first readiness group recorded positive base rewards for 150 days. The observed data cannot tell us which response to ending staking is most likely.

<a name="phase-116"></a>
## Phase 116 · How much did two reward rules change issuance?

[Replay the policies](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?effects116) · [Method and results](governor/effects116/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/q65nr-caaaa-aaaeo-qabra-cai)

The Lab matched all 1,239 provider reward entries for 2026 to distinct ledger mints, including 295 zero amounts. Holding the work, providers, performance and exchange quotes fixed, removing both the higher exchange floor and temporary reductions would have added about 1,064,658 ICP to July–December issuance. The analysis also compares three motions and checks whether the DOXA vote preceded the launch.

<a name="phase-115"></a>
## Phase 115 · What can the records prove?

[Explore the three motions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence115) · [Methods and results](governor/evidence115/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qx6gn-uiaaa-aaaeo-qabqq-cai)

The reviewer checked the scope of an SNS fee study, reconciled 42 DOXA contributions and matched 108 provider payments to distinct ICP ledger mints. Across 81 retrospective forecasts the adaptive model tied the last payment, with an average absolute error of 1,771.48 ICP per provider. Five of eight motions still lack a supported research method. The trial and forecast ledger remain separate.

<a name="phase-114"></a>
## Phase 114 · When does the economic case hold?

[Challenge staking and policy scenarios](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy114) · [Method and results](governor/policy114/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qq7az-zqaaa-aaaeo-qabqa-cai)

The new reader correctly classified 46 of 60 sentences on the final authored check, up from 32 for Phase 113. Each comparison of two proposals with no additional action tests 432 combinations of assumptions. In the archived Phase 24 simulation, stopping new rewards immediately and preserving accrued maturity gave the lowest modeled supply across all eight scenarios from year six through year twenty. Supply alone cannot determine price, safety or readiness to change governance. The reviewer remains advisory.

<a name="phase-113"></a>
## Phase 113 · Which motions deserve support?

[Review eight motions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy113) · [Method and test results](governor/policy113/) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/vme24-syaaa-aaaeo-qabpq-cai)

The reviewer supported studying SNS separation and fees under #141307 and requesting conditional safeguards for the DOXA swap under #143662. It deferred six other motions. All seven changes to the safeguards moved support to deferral. The language reader classified 13 of 24 held-out sentences correctly and missed all four economics examples. The study remains advisory. The 90-day trial, forecasts and voting permissions are unchanged.

<a name="phase-112"></a>
## Phase 112 · What does a yes vote change?

[Compare motions, settings and upgrades](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?proof112) · [Study and evidence](governor/proof112/) · [Wording test](governor/proof112/wording.json) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The Lab separates a policy request from the action that implements it. For 216 registry requests, the checker confirmed 98 field changes, all matching observed writes. It held 111 for missing direct evidence, flagged five invalid changes and found two conditional results. The trained reader classified only 101 of 216 reworded titles on its first try. Phase 112 also fell short of Phase 110 on release timing. It remains in research with no voting authority.

<a name="phase-111"></a>
## Phase 111 · Checking the governor against the proposed change

[Try a rollout review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?counsel111) · [Study and evidence](governor/counsel111/) · [Participation self-play](governor/counsel111/selfplay.json) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

A new language readout missed 36 of 96 simulated conflicts. A separate exact comparison caught 32 altered rollout descriptions in a follow-up test limited to one format. The Lab also replayed 210 registry requests, evaluated 30-day ICP burn forecasts and checked 1,272 histories per release forecast. Phase 111 scored 0.07961 Brier loss against Phase 110’s 0.07764. The candidate stays in research with no voting authority.

<a name="phase-110"></a>
## Phase 110 · Learning from disagreement

[Replay a correction](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?dissent110) · [Study and evidence](governor/dissent110/) · [Sensitivity tests](governor/dissent110/README.md#where-the-method-failed) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Across 46 historical checks on 23 releases, Phase 110 reduced Brier loss by 13.17% against Phase 108. False alarms fell from five to four with zero misses. The correction depended on two earlier mistakes and lost support when either was removed. Phase 110 joins the 20-release comparison for research only. The existing governor, language model and 90-day trial are unchanged.

<a name="phase-109"></a>
## Phase 109 · Which forecasts deserve a second look?

[Compare review rules](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?recall109) · [Study and evidence](governor/recall109/) · [Offline language model experiment](governor/recall109/README.md#offline-language-model-experiment) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Across 46 checks on 23 historical releases, majority review flagged five correct forecasts and missed all five false alarms. Combining minority warnings with similar past mistakes flagged all five errors and six correct calls. That combination was chosen after scoring and needs fresh evidence. Only the original majority rule joins the read-only comparison. The current governor and 90-day trial are unchanged.

<a name="phase-108"></a>
## Phase 108 · Reading a rollout in progress

[Explore subnet evidence](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?mix108) · [Study and results](governor/mix108/) · [Offline experiments](governor/mix108/README.md#offline-experiments-after-scoring) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Across 46 historical checks on 23 releases, next-day Brier loss fell 15.94% against the schedule. False alarms fell from seven to five with zero misses. We knew the outcomes when designing the safeguard. Only one release triggered it, and equal weighting with the safeguard scored slightly better. Phase 108 joins the read-only comparison. The 90-day trial and language reviewer are unchanged.

<a name="phase-107"></a>
## Phase 107 · When will a release deploy?

[Explore 48-hour forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?timing107) · [Method and results](governor/timing107/) · [Mathematical tests and smaller adapter](governor/timing107/EXPERIMENTS.md) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

In 46 historical checks on 23 releases, next-day Brier loss fell 3.24%. The same seven false alarms remained. Grouping competing switches delayed one day-21 correction by 31 minutes. Phase 107 stays in the read-only comparison. Separately, a compact governance adapter used 20% fewer coefficients and matched all 173 offline examples. The live language reviewer remains unchanged.

<a name="phase-106"></a>
## Phase 106 · When a competing release deploys

[Replay four subnet switches](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?event106) · [Method, proof and results](governor/event106/) · [Read-only comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Phase 106 tracks competing variants during the first 12 hours of a delayed forecast. In a replay of 23 releases, the second switch corrected one false alarm 4 hours 31 minutes early. Time-weighted Brier loss fell 22.4%. The other 22 releases were unchanged. The rule remains advisory while the monitor checks new evidence twice an hour.

<a name="phase-105"></a>
## Phase 105 · When should timing history count?

[Explore the timing choices](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?transfer105) · [Method, proof and results](governor/transfer105/) · [Read-only comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Phase 105 checks whether an adjustment still helps after removing a filing month or a related family. On 23 historical releases, joint Brier loss fell 2.7% against Phase 104. All three September scores improved. One early false alarm remained. The model failed a group check against Phase 103, and full timing did better in a separate earlier replay. Phase 105 remains advisory.

<a name="phase-104"></a>
## Phase 104 · Joint deployment forecasts

[Explore the three outcomes](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?joint104) · [Method, proofs and results](governor/joint104/) · [Read-only comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Phase 104 estimates deployment within 24 hours, later by day 21 or absent by the deadline. On 23 historical releases joint Brier loss fell 16.3% against Phase 103. Initial false alarms fell from two to one with no missed deployments. September and one connected group got worse, so the model remains in comparison only. The dashboard lets you vary the rollout evidence and test why a smaller adjustment could not fix September.

<a name="phase-103"></a>
## Phase 103 · When to adjust a forecast

[Explore the forecasts and sensitivity tests](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?direction103) · [Method and results](governor/direction103/) · [Read-only comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The new rule learned to adjust variants and retain the Phase 101 forecast for parents. Across 23 historical releases, deadline Brier loss fell 14.4% against Phase 101 and 24.9% against Phase 102. It tied the simpler variant-only control. At 12 hours it correctly classified the 14 remaining releases, with two false alarms still present at the first check. One reversed outcome could erase the gain. The rule remains advisory pending the 20-release comparison.

<a name="phase-102"></a>
## Phase 102 · Base and variant rollouts

[Inspect paired forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?paired102) · [Study and limitations](governor/paired102/) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Keep Phase 101 as the reference. Across 23 historical releases, Phase 102 increased deadline Brier loss by 14.0%. At 12 hours it caught #144948 and missed #144021. On a separate task, using the variant description reduced four-outcome loss by 27.4% against pooled counts in 18 linked cases. The isolated Lab joins the read-only comparison. The original 90-day trial, earlier forecasts and voting permissions remain unchanged.

<a name="phase-101"></a>
## Phase 101 · Verified release forecasts

[Inspect individual records](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence101) · [Study and limitations](governor/evidence101/) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The isolated SSGI Lab certifies 94 historical forecasts. Deadline Brier loss fell 3.86% against Phase 100, with all four changes concentrated in two related releases. September failed the equal-weight comparison. The model stays advisory. The original decoder, prior forecasts and 90-day trial remain unchanged.

<a name="phase-100"></a>
## Phase 100 · Learning from delayed results

[Inspect the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?bounded100) · [Study and evidence](governor/bounded100/) · [Training experiments](governor/bounded100/RESEARCH.md) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Across 23 historical releases, Phase 100 reduced deadline and next-day probability loss by 2.21% and 1.78% relative to Phase 99. Equal weights remained slightly better for the deadline. The model kept both initial false alarms. The new Lab joins the same read-only 20-release comparison. The 90-day trial and voting permissions are unchanged.

<a name="phase-99"></a>
## Phase 99 · Which forecast should we trust?

[Inspect the four weights](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive99) · [Study and evidence](governor/adaptive99/) · [Separate experiment](governor/adaptive99/#separate-experiment) · [Public forecasts](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Median timing error fell from 3.98 to 1.30 hours on 13 historical arrivals. The narrower timing window covered 12 of 13. Equal weights beat the learned probability weights in both historical groups. **Phase 99 remains advisory** in the same read-only 20-release comparison. A separate experiment tests limits on extra forecast error while outcomes are pending. Earlier forecasts, the 90-day trial and voting permissions are unchanged.

<a name="phase-98"></a>
## Phase 98 · When will a release reach its first subnet?

[Replay hourly estimates](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?survival98) · [Study and evidence](governor/survival98/) · [Public forecasts](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Across 23 delayed releases, Phase 98 had the lowest overall probability error for rollout by day 21. Its timing windows covered all 13 arrivals and averaged 28.5 hours wide. Median timing error was 3.98 hours versus 1.95 hours for a simpler clock. The release-type model did better on the next 24 hours. **Phase 98 remains advisory** in the same read-only 20-release comparison. Earlier forecasts, the 90-day trial and voting permissions are unchanged.

<a name="phase-97"></a>
## Phase 97 · Can competing releases explain delayed rollouts?

[Trace a competing release](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compete97) · [Study and evidence](governor/compete97/) · [Public forecasts](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Historical probability error fell 25.16% at the first check, with the same 21 correct decisions out of 23. The two false alarms were corrected 48 hours later. Waiting alone produced the same corrections, and September's daily error rose on active releases. **Phase 97 remains advisory** in the same read-only 20-release comparison. The 90-day trial, earlier forecasts and voting permissions are unchanged.

<a name="phase-96"></a>
## Phase 96 · When should the governor reverse a rollout forecast?

[Inspect a decision](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?revise96) · [Study and evidence](governor/revise96/) · [Public forecasts](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

On 23 delayed releases, Phase 96 cut historical false alarms from ten to two and kept all 13 later deployments above 50%. All eight corrections came from three repeated release labels. **The candidate remains advisory** because September's calibration gap increased from 15.29% to 22.93%. The same read-only 20-release comparison will test new forecasts. Earlier records, the 90-day trial and voting permissions are unchanged.

<a name="phase-95"></a>
## Phase 95 · Can context correct a false alarm?

[Inspect the 23 forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?calibrate95) · [Study and evidence](governor/calibrate95/) · [Public forecasts](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Phase 95 used context on all eight releases where Phase 94 deferred. At the 50% cutoff it still predicted all ten inactive releases would deploy. It missed none of the 13 delayed releases that did deploy. Compared with Phase 94, 48-hour Brier loss rose 11.61% in September and fell 2.40% in October–December. **The candidate failed promotion** and remains in the same read-only 20-release comparison. The 90-day trial, earlier forecasts and voting permissions are unchanged.

<a name="phase-94"></a>
## Phase 94 · What changes a delayed rollout forecast?

[Inspect the 23 decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?context94) · [Methods and certified evidence](governor/context94/) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The governor uses selected Rust changes, Cargo dependencies, related releases and subnet history at the first eligible 48-hour check. Historical probability error at that check fell 14.36% in September and 4.52% in October–December relative to Phase 93. The fallback retained all ten false starts at the 50% threshold. **Phase 94 remains advisory** in the same 20-release comparison. The 90-day trial, prior forecasts and voting permissions remain unchanged.

<a name="phase-93"></a>
## Phase 93 · Will a release deploy, and when?

[Explore individual forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adoption93) · [Study and certified results](governor/adoption93/) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The governor now estimates deployment by day 21 separately from daily timing. Compared with Phase 92, daily forecast error fell about 20% on inactive releases and rose about 4.5% on active releases. The small overall improvement in both historical groups can reverse when one release is omitted. **Phase 93 remains advisory** in the same 20-release test. The original forecasts, 90-day trial and voting permissions are unchanged.

<a name="phase-92"></a>
## Phase 92 · Will a delayed rollout start?

[Inspect the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?intent92) · [Study and certified results](governor/intent92/) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The new model reduced daily forecast error relative to Phase 91 by 4.59% across six September releases and 6.17% across 19 later releases. It performed worse on inactive releases and lost to the Phase 89 restart model at the 48-hour checkpoint. **Phase 92 stays in the read-only comparison.** The original forecasts, 90-day trial and voting permissions are unchanged.

<a name="phase-91"></a>
## Phase 91 · When should the governor trust a specialist?

[Inspect daily decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trust91) · [Study and certified results](governor/trust91/) · [Public records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

The governor learned when to combine two forecasts using 1,029 predictions from seven earlier periods. It beat every individual expert on the 19-release replay and reduced error by 3.85% versus Phase 90. Error increased 1.20% on the separate September replay. **The candidate failed the promotion requirements.**

The isolated Training Lab reproduced 525 forecasts. Phase 91 joins the same 20 releases as a separate read-only comparison. Earlier forecasts, the 90-day observer and voting permissions remain unchanged.

<a name="phase-90"></a>
## Phase 90 · Which expert should forecast a rollout?

[Explore the 525 daily forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?experts90) · [Methods and certified results](governor/experts90/) · [Public forecast records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

Four models competed to forecast the next deployment. Against Phase 89 on the 19-release replay, the adaptive model lowered error by 27.27% on inactive releases but increased it by 6.10% on active ones. **The candidate failed both historical tests.** The release-age expert had the lowest overall error on both panels.

The isolated Lab reproduced all 525 daily forecasts. The same 20-release comparison now includes Phases 88, 89 and 90. The 90-day observer and voting permissions are unchanged.

<a name="phase-89"></a>
## Phase 89 · Will a stalled rollout restart?

[Inspect 38 stalls](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?stall89) · [Methods and test results](governor/stall89/) · [Public forecast records](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

After 48 hours of inactivity, the recovery model reduced seven-day forecast error by 24.03% versus the pooled training rate on the larger replay. The daily model cut error by 39.28% on releases that stayed inactive but raised it by 8.86% on releases that deployed. **The candidate failed the promotion checks.**

The isolated SSGI Training Lab reproduced all 525 daily forecasts. A separate publisher records paired predictions for the first 20 eligible new releases from January 2, 2027 at 05:00 UTC. A missed release cannot be replaced. The original trial, earlier forecasts and voting permissions are unchanged.

<a name="phase-88"></a>
## Phase 88 · Did fine-tuning improve rollout forecasts?

[Inspect 25 historical releases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?select88) · [Evidence and limitations](governor/select88/) · [Reproduce the scores](governor/select88/audit.py)

**Both decoder updates were rejected.** With the original Gen 2 weights, separating adoption from timing lowered daily Brier loss by 25.22% versus the stronger Phase 87 model on 399 previously studied days. Error rose 38.22% on the seven inactive releases. A release-type baseline narrowly led a separate six-release test.

The isolated SSGI Training Lab matched all 525 historical daily forecasts. The original 90-day trial and January 1–8 forecasts are unchanged. A separate prospective evaluation requires 20 new releases, timely public forecasts and independent review. No model has voting authority.

<a name="phase-87"></a>
## Phase 87 · When will a rollout pause or restart?

[Explore 19 releases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forecast87) · [Training and limits](governor/forecast87/) · [Forecast lock](governor/forecast87/lock.json) · [Scores](governor/forecast87/report.json) · [Feedback analysis](governor/forecast87/diagnostics.json) · [Lab verification](governor/forecast87/validation.json)

Before a feedback update, the new model beat the calendar baseline by **8.23%** on daily Brier loss. Learning from recent mistakes helped 11 of 12 releases with a deployment and hurt all seven without one. The registered model after feedback lost to the calendar by 2.05%. It deferred all ten observed restarts.

The weekly model lost to the best simple rate by 12.62% and deferred all 273 historical cases. All 39 new forward estimates were published separately before the January 1–8 window opened. Neither research model has voting or execution authority. The original 90-day trial continues unchanged.

<a name="phase-86"></a>
## Phase 86 · Predicting the next seven days

[Explore 39 forward forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predictive86) · [Study and limits](governor/predictive86/) · [Locked forecasts](governor/predictive86/lock.json) · [Scores](governor/predictive86/report.json) · [Lab verification](governor/predictive86/validation.json) · [Lean checks](governor/predictive86/Rules.lean)

After a subnet edit, the new ensemble cut historical Brier loss by **8.1% across 357 cases** against the best simple baseline. Its weekly loss was 6.4% higher across 273 cases. It missed a slowdown from 39 changing subnets to one. Removing the Gen 2 title features left all 630 primary forecasts unchanged.

Prediction sets targeted 90% coverage and reached 80.4% after edits and 69.6% for weekly calls. The SSGI Training Lab published the first forward batch before the January 1–8, 2027 window opened. It remains advisory. The original 90-day study continues separately.

<a name="phase-85"></a>
## Phase 85 · Planning across linked proposals

[Explore four-week plans](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?world85) · [Study and limitations](governor/world85/) · [Locked plans](governor/world85/lock.json) · [Scores](governor/world85/report.json) · [Lab verification](governor/world85/validation.json) · [Lean proofs](governor/world85/Rules.lean)

The SSGI Training Lab compares four-week schedules for membership changes, GuestOS upgrades, backup service and workload activation. In **624 simulations based on 156 historical proposal pairs**, adaptive planning reduced mean loss by 1.75% against fixed schedules and 23.42% against one-week decisions. The fixed schedule won six times. The two methods tied 544 times.

A simpler statistical model forecast both seven-day outcomes slightly better. In a separate follow-up, removing language features changed one plan. The capacity, disruption and ICP assumptions are illustrative. The planner has no voting or execution authority. The original 90-day trial continues unchanged.

<a name="phase-84"></a>
## Phase 84 · How long does a change matter?

[Explore 2,022 proposals](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?causal84) · [Study and limitations](governor/causal84/) · [Locked forecasts](governor/causal84/lock.json) · [Scores](governor/causal84/report.json) · [Lab verification](governor/causal84/validation.json) · [Lean proofs](governor/causal84/Rules.lean)

The SSGI Training Lab now forecasts exact registry values at 7, 30, 90 and 180 days. **Eight of 1,007 changes** with complete 90-day follow-up retained the requested value. A later upgrade can replace a useful change. In a separate simulation, omitting the initial write changed the final field under every modeled response in 31 cases. In 966, the answer depended on later choices. Nine always reached the same field and one exceeded the simulation limit.

Simple action frequencies predicted the 90-day result more accurately than Gen 2. These are historical results. A separate advisory canister records new forecasts while the original 90-day experiment continues unchanged. No voting or execution authority was added.

<a name="phase-83"></a>
## Phase 83 · What if the network changes?

[Try adaptive planning](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?replan83) · [Study and limitations](governor/replan83/) · [Locked predictions](governor/replan83/lock.json) · [Lab verification](governor/replan83/validation.json) · [Lean proofs](governor/replan83/Rules.lean)

The Training Lab fitted a new forecasting layer on frozen Gen 2 features. On **1,024 new synthetic cases** evaluated at two review intervals, adaptive plans reduced scheduled interruptions from 413 to 264 compared with Phase 82. The shortest plans had 245. The adaptive policy had the lowest mean cost under the registered scoring rule. A simple action-rate model predicted changes slightly better at both horizons. Live forecasts are tracked separately. The governor remains advisory and the 90-day trial continues unchanged.

<a name="phase-82"></a>
## Phase 82 · One change or several?

[Compare proposal drafts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?drafts82) · [Results and limits](governor/drafts82/) · [Replay data](governor/drafts82/report.json) · [Lab verification](governor/drafts82/validation.json) · [Lean proofs](governor/drafts82/Bounds.lean)

The Training Lab drafted changes for **486 of 487** historical requests and referred one rollback for separate review. All 486 could fit in one step under the study limits. The planner split 55 in half for an extra review. Later changes would have interrupted **5 of those 55** with an hour between steps and **17** with six hours. The simulation shows why a staged proposal needs a fresh check before each edit. The Lab cannot submit proposals, vote or execute changes.

<a name="phase-81"></a>
## Phase 81 · Is the proposal still current?

[Recheck a plan](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive81) · [Results and limitations](governor/adaptive81/) · [Forecasts](governor/adaptive81/predictions.json) · [Lean proofs](governor/adaptive81/Rules.lean)

Across 487 historical cases a simulated one-day delay introduced 28 rollout reversals. A separate request already called for a rollback. The planner withheld all 29 decreases for review. The deployed Lab matched 4,879 plans across the primary and replay groups. Its open-proposal observer has no voting authority. The original trial and the prospective ledger remain separate.

<a name="phase-80"></a>
## Phase 80 · What would a different decision change?

[Compare four decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?paths80) · [Evidence and limitations](governor/paths80/) · [Locked predictions](governor/paths80/predictions.json) · [Lean proofs](governor/paths80/Contrasts.lean)

The Training Lab compared approval, rejection, delay and replacement on 210 historical cases. Whether approval still differed from omission after seven days depended on how later updates responded in 87 cases. Twelve simulated one-day delays would have reduced rollout progress under local checks. The study supports rechecking current state before acting. It grants no authority to vote or execute changes.

<a name="phase-79"></a>
## Phase 79 · Forecasts before NNS decisions

[Open the live forecast ledger](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forward79) · [Study and code](governor/forward79/) · [Opening evidence](governor/forward79/opening.json) · [Lean timing proofs](governor/forward79/Timing.lean)

The Training Lab published four standing estimates before the next filing. An independent observer now records execution probabilities and 48-hour registry forecasts on eligible open proposals. Only a verified forecast timestamped before the decision can earn advance credit. The study opened with no eligible individual forecasts. The original trial continues unchanged.

<a name="phase-78"></a>
## Phase 78 · Which proposal goes first?

[Try the order simulator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?interactions78) · [Study and code](governor/interactions78/) · [Locked predictions](governor/interactions78/predictions.json) · [Lean proofs](governor/interactions78/Order.lean)

The SSGI Training Lab can compare every order and omission for up to four requests. In the only qualifying overlap, the sequence simulation corrected one mistaken node identity on the Swiss subnet. One case limits the conclusion. Simple historical rates gave better 48-hour forecasts than the fitted model. The reviewer remains advisory and the original trial continues unchanged.

<a name="phase-77"></a>
## Phase 77 · What changed on the network?

[Replay the cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?transitions77) · [Study and code](governor/transitions77/) · [Locked forecasts](governor/transitions77/predictions.json) · [Lean proofs](governor/transitions77/Gate.lean)

The SSGI Training Lab simulated three registry operations. Of 211 scored requests, 209 matched a field change near execution and 160 matched the state 48 hours after filing. Five additional requests failed membership checks. Both execution misses came from a single three-stage subnet resize. The Lab beat all five registered probability comparisons, but a simpler rule selected after grading did better. The new model remains advisory and the original 90-day trial continues unchanged.

<a name="phase-76"></a>
## Phase 76 · From proposal title to code

[Trace the predictions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?grounded76) · [Study and code](governor/grounded76/) · [Safety proofs](governor/grounded76/Gate.lean) · [Locked predictions](governor/grounded76/predictions.json) · [Source audit](governor/grounded76/validation.json)

The combined reviewer identified **49 of 81** unfamiliar title families. Phase 75 got 46 and keyword rules got 50 on the same cases. Removing DFINITY implementation evidence reduced the score to 45. All 81 primary cases triggered requests for evidence. The study remains advisory. The original 90-day experiment continues unchanged.

<a name="phase-75"></a>
## Phase 75 · Learning from unfamiliar proposals

[Explore 116 examples](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?retrieval75) · [Study and code](governor/retrieval75/) · [Safety proofs](governor/retrieval75/Gate.lean) · [Locked predictions](governor/retrieval75/predictions.json) · [Source audit](governor/retrieval75/validation.json)

The SSGI Training Lab’s new ranking model identified **19 of 116** unfamiliar titles, up from 15 for Phase 74. Keyword rules led with 31. The model requested evidence on 108 titles, including 96 of its 97 misses. All 225 safety holds survived the simulation. The model remains advisory and the original 90-day trial continues unchanged.

<a name="phase-74"></a>
## Phase 74 · Same rule, different words

[Try the proof check](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?equivalence74) · [Study and code](governor/equivalence74/) · [Lean proofs](governor/equivalence74/Checked.lean) · [Locked predictions](governor/equivalence74/predictions.json) · [Title scores](governor/equivalence74/language.json)

The proof check cleared **105 of 109** valid requests deferred in Phase 73. All 225 holds remained in force. The replay found no unsafe approvals across 864 simulations. On 30 unfamiliar public NNS titles the separate neural model got 14 right and nearest-word matching got 18. The SSGI Training Lab study is advisory. The original reviewer and 90-day experiment continue unchanged.

<a name="phase-73"></a>
## Phase 73 · When equivalent rules get different decisions

[Explore the cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?semantics73) · [Study and code](governor/semantics73/) · [Lean proofs](governor/semantics73/Checked.lean) · [Locked predictions](governor/semantics73/predictions.json) · [Scores](governor/semantics73/results.json)

The SSGI Training Lab learned 108 of 108 held-out term meanings, tying a deterministic rule. The interpreter identified 109 required approvals in simulation. **Existing checks deferred all 109.** A separate reader matched complete instructions to payloads for 162 of 200 historical NNS proposals and left 38 unresolved. The original reviewer and 90-day experiment continue unchanged.

<a name="phase-72"></a>
## Phase 72 · English to logic

[Try the rule explorer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?logic72) · [Study and code](governor/logic72/) · [Lean proofs](governor/logic72/Checked.lean) · [Locked predictions](governor/logic72/predictions.json) · [Scores](governor/logic72/results.json)

The SSGI Training Lab recovered 78 supported rules, flagged 18 exceptions and made zero unsafe approvals in 768 complete simulations. The original Gen 2 checks deferred 19 valid requests. Checking the examples alone matched the combined interpreter. A separate reader matched 81 public NNS titles to structured fields and left 13 unresolved. **All work remains advisory.** The original 90-day trial continues unchanged.

<a name="phase-71"></a>
## Phase 71 · Learning which evidence to request

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?cycle71) · [Study and code](governor/cycle71/) · [Predictions](governor/cycle71/predictions.json) · [Results](governor/cycle71/results.json) · [Lean proof](governor/cycle71/Discovered.lean)

The SSGI Training Lab trained a new ranking head on the frozen Gen 2 model. On 576 synthetic decisions, the three-question reviewer got 301 right with zero unsafe approvals. It cleared 18 fewer valid requests than the same search without the trained ranking. Raising the limit to five questions yielded 413 correct decisions. **The promotion target was missed.** The reviewer remains advisory and the original 90-day trial continues unchanged.

<a name="phase-70"></a>
## Phase 70 · When permission changes

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?meaning70) · [Study and code](governor/meaning70/) · [Predictions](governor/meaning70/predictions.json) · [Results](governor/meaning70/results.json) · [Phase 69](governor/challenge69/) · [Phase 68](governor/integrated68/)

On 128 synthetic presentations, Phase 70 made zero unsafe approvals and deferred six valid requests. Changing the heading altered none of 48 paired recommendations. All 12 errors involved unfamiliar expressions. Gen 2 added no correct decisions over the new checks alone on this test. **The reviewer stays advisory.** The original 90-day experiment continues unchanged.

<a name="phase-69"></a>
## Phase 69 · Challenge a decision

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?challenge69) · [Study and reproduction](governor/challenge69/) · [Locked predictions](governor/challenge69/predictions.json) · [New cases](governor/challenge69/results.json) · [Prior cases](governor/challenge69/prior.json) · [Controller evidence](governor/challenge69/controllers.json)

The Lab challenged Gen 2 with priority conflicts and additional control records. It matched all 80 structured cases. Five unsafe approvals and nine missed valid actions remained among 40 language cases. The trained alert stopped one extra unsafe approval at the cost of seven valid requests. **Keep it advisory.** Certified controller lists showed that all seven SSGI departments shared one administrator. They represent one operator.

<a name="phase-68"></a>
## Phase 68 · Upgrade review and recovery

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?integrated68) · [Study and reproduction](governor/integrated68/) · [Locked answers](governor/integrated68/predictions.json) · [Results](governor/integrated68/results.json) · [Collection runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-review68.yml)

Gen 2 with checks made 8 unsafe approvals and missed 7 valid requests in 124 synthetic cases. The structured rules made 20 unsafe approvals and missed no valid requests. **The candidate failed the safety requirement and stays advisory.** The SSGI Training Lab verified 240 recovery scenarios and records paired calls separately from the original 90-day experiment. Outside grading and seven-day outcomes are separate tests.

<a name="phase-67"></a>
## Phase 67 · Upgrade rehearsals

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rehearse67) · [Study and source](governor/rehearse67/) · [Runtime pairs](governor/rehearse67/pairs.csv) · [IC receipt](governor/rehearse67/opening.json) · [Prospective scores](governor/rehearse67/reports/scores.csv)

The Training Lab checks isolated PocketIC measurements and simulates recovery of 190 public review records. The November release rejected a 2,048-export application twice. The opening candidate accepted it. Returning the latest application state or replaying 62 later writes after restoring a checkpoint recovered all records. The known historical case earns no advance credit. The original experiment and reviewer remain unchanged.

<a name="phase-66"></a>
## Phase 66 · Before the vote

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?preflight66) · [Study and source](governor/preflight66/) · [Certified opening](governor/preflight66/opening.json) · [Source records](governor/preflight66/reports/records.csv) · [Advance coverage](governor/preflight66/reports/scores.csv)

The SSGI Training Lab checks six execution limits in upstream IC revisions and records potential conflicts before proposals arrive. The first three certified records produced 42 numeric checks with no reference conflicts. A November replay flagged both stages of one known reversal. The prospective test requires an exact revision certified before filing and counts missed coverage separately. The observer has no voting authority.

<a name="phase-65"></a>
## Phase 65 · Proposal consequences

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact65) · [Model and study](governor/impact65/) · [Replay](governor/impact65/replay.csv) · [Prospective scores](governor/impact65/reports/scores.csv) · [Permanent exit scenarios](governor/impact65/scenarios.csv)

The SSGI Training Lab compares a rollout as filed, a half step and no execution. Across 58 historical stages the source check caught both reversals from a single incident. The new probability model missed both and had higher error than the pooled rate. Live scoring starts with eligible January 2027 filings. The dashboard also tests the supply effects of ending staking immediately across four horizons. The 90-day trial and reviewer authority are unchanged.

<a name="phase-64"></a>
## Phase 64 · Weekly network outlook

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?outlook64) · [Study and source](governor/outlook64/) · [First forecast](governor/outlook64/opening.csv) · [Public ledger](governor/outlook64/reports/ledger.json) · [Scores](governor/outlook64/reports/scores.csv)

The Training Lab recorded seven estimates before January 1, 2027 UTC, covering upgrade failures, rollout reversals, workload and ICP flows. In 12 historical weeks, Gen 2 led on issuance and net supply error. The historical average did better on failures and rollbacks. The dashboard separates future results from the replay and hypothetical changes to staking. The trial and advisory calls remain unchanged.

<a name="phase-63"></a>
## Phase 63 · Public prediction ledger

[Live forecasts and outcomes](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forecast63) · [Study and source](governor/forecast63/) · [Opening CSV](governor/forecast63/opening.csv) · [Certified record](governor/forecast63/opening.json)

The Training Lab records daily probabilities for the next public NNS filing and the next canister management filing. The first pair was issued on December 31, 2026 at 19:24:12 UTC. The ledger scores each deadline separately and preserves missed forecasts. The fixed model beat the adaptive model on both questions in the adjusted historical replay. Live accuracy remains to be measured.

The advisory reviewer compares four review policies on matched simulated futures. The separate forecasting study leaves the original reviewer and 90-day trial unchanged.

<a name="phase-62"></a>
## Phase 62 · Before the next amendment

[Replay the four examples](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predict62) · [Study and limitations](governor/predict62/) · [Primary scores](governor/predict62/summary.json) · [Harder cases](governor/predict62/stress-summary.json) · [Certified checkpoint](governor/predict62/receipt.json)

Forecasting future conflicts corrected **both wrong approvals** and recovered all **29 missed approvals** on the Phase 61 amendment replay. Direct retraining did the same. The three readers tied on fresh synthetic cases. On a harder follow-up, exact agreement after amendments reached **49.8%**, up from 46.1% for Phase 61. The new reader made 465 wrong approvals and missed 479 valid ones. It missed negative conditions late in the wording.

A separate backward check matched all 4,096 harder amendment outcomes using a simulated source with known definitions. The new reader remains advisory. The original reviewer and 90-day experiment continue unchanged.

<a name="phase-61"></a>
## Phase 61 · When the order matters

[Replay the two wrong approvals](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compose61) · [Methods and limits](governor/compose61/) · [Results](governor/compose61/summary.json) · [Certified checkpoint](governor/compose61/receipt.json)

On 4,352 new synthetic situations the reader improved from **94.6% to 99.0%** exact agreement with zero wrong approvals. On a separate test of 1,024 programs with several changes to two rules, Phase 61 reached **97.4%** across 4,096 situations. It made two wrong approvals and missed 29 valid ones.

Both incorrect approvals came from treating permission as an obligation, then reversing it. That produced a waiver in place of a ban. The reader remains advisory, and the original 90-day trial is unchanged.

<a name="phase-60"></a>
## Phase 60 · Correcting both decisions

[Replay a decision](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?repair60) · [Methods and limitations](governor/repair60/) · [Results](governor/repair60/summary.json) · [Certified checkpoint](governor/repair60/receipt.json)

The reader recovered all 109 missed approvals and corrected all 233 wrong approvals from Phase 59’s harder test after using it for practice. On new synthetic drafts it matched **100%** of 4,352 situations with closely matched phrases. On 4,352 situations with less familiar wording, accuracy rose from **67.5% to 84.1%**. The candidate still made 122 wrong grants and missed 166 valid ones.

A separate simulated evidence check recovered all valid grants with zero wrong approvals under a limit of two false replies per decision. The check needs up to 12 replies for authorization or 20 for all four effects across two clauses. The new reader remains advisory. The original 90-day reviewer is unchanged.

<a name="phase-59"></a>
## Phase 59 · When all three agree

[Try the evidence check](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?critic59) · [Methods and limitations](governor/critic59/) · [Primary study](governor/critic59/summary.json) · [Harder wording](governor/critic59/stress-summary.json) · [Certified checkpoint](governor/critic59/receipt.json)

The unassisted reader matched **98.8%** of 4,352 synthetic situations with zero wrong grants. The same reader scored **77.9%** on a separate, harder test. Both critics agreed with 180 of the 233 incorrect grants there.

Under a limit of one wrong reply per decision, simulated evidence blocked all 233 incorrect grants and kept all 1,191 correct grants proposed. The check could not recover 109 valid grants the reader missed. The 90-day reviewer remains unchanged.

<a name="phase-58"></a>
## Phase 58 · Learning a rule once

[Compare the readers](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?concept58) · [Methods and limits](governor/concept58/) · [Test results](governor/concept58/summary.json) · [Certified checkpoint](governor/concept58/receipt.json)

On the same 2,176 synthetic situations with unfamiliar wording and no test replies, exact matches rose from **55.7% to 93.0%**. Incorrect grants fell from 265 to 96. The candidate missed the 95% target. It still interpreted “place a moratorium on settlement” as an order to pay. The original 90-day reviewer remains unchanged.

A separate checker learned 48 reusable definitions from 140 simulated replies, including one false reply per group. Those definitions matched all 544 drafts and 512 nested programs. This result depends on stable meanings and a source that respects the one-error limit.

<a name="phase-57"></a>
## Phase 57 · When instructions conflict

[Try one false reply](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?scope57) · [Study and limitations](governor/scope57/) · [Independent checker](governor/scope57/verify.mjs) · [Certified model](governor/scope57/receipt.json)

On the same 288 handover clauses, incorrect grants fell from 56 to 16. The new reader with a negation rule scored **100% on related wording and 49.1% on unfamiliar wording** in a separate synthetic test. It missed 28 of 50 conflicts in unfamiliar settings. The original 90-day reviewer remains unchanged.

For the 21 finite rule families and 16 permitted binary questions in this study, **15 replies suffice and are sometimes necessary** when one reply may be false. The evidence checker requires a fixed, supported interpretation and a source that respects that error budget.

<a name="phase-56"></a>
## Phase 56 · Testing the staking handover

[Try the claim simulator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?intent56) · [Six upgrades and results](governor/intent56/) · [Settlement proof](governor/intent56/Settlement56.lean) · [Certified model](governor/intent56/receipt.json)

The SSGI Training Lab candidate scored **82.8% on related wording and 49.5% on unfamiliar wording**. It made 71 incorrect approvals in 396 synthetic decisions. Requiring agreement with a correct reference rule resolved 247 correctly and deferred 149. The original 90-day reviewer remains unchanged.

An abstract ledger can stay balanced while earned claims go unpaid. Of 256 fully specified policies, 63 stopped new voting rewards and cap increases while blocking at least one required duty. The dashboard lets you change each duty and see a concrete counterexample.

<a name="phase-55"></a>
## Phase 55 · Learning from questions

[Replay active learning](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?active55) · [Study and results](governor/active55/) · [Lean proofs](governor/active55/Evidence55.lean) · [Verification](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-active55-verify.yml)

The model selected 24 of 72 training phrases. It improved from **75.5% to 85.2%** on related expressions and beat 31 of 32 random selections. It missed the primary 95% target. Accuracy on more distant language stayed at **60.2%**. A separate control trained on all 72 phrases reached 97.2% on related wording and 60.2% on distant wording.

The planner recovered 24 training rules using 114 replies, down from 123 with the Phase 54 question tree. The simulated source gave 14 false replies, at most one per rule. Requiring evidence for every decision eliminated unsafe approvals on the two tests while deferring two thirds of cases. The 90-day reviewer remains unchanged.

<a name="phase-54"></a>
## Phase 54 · Reading a payment rule

[Try a limit and one false reply](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?semantics54) · [Study and results](governor/semantics54/) · [Lean proofs](governor/semantics54/Meaning54.lean) · [Verification](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-semantics54-verify.yml)

The new comparison model scored **88.9% on recombined wording and 58.4% on unfamiliar wording**, missing the primary 95% target. Across 20,736 related simulations it made 2,180 unsafe approvals. A trusted reference rule caught all of them. Checking the actual decision reduced extra deferrals from 7,848 to 4,404 compared with requiring agreement on the entire rule. The reference alone got every decision right.

A separate search found the minimum number of yes-or-no questions needed to recover a fixed comparison with one potentially false reply. Six questions suffice for one comparison and eleven for two audit outcomes. Each question tests one amount against one limit in the six-comparison family. The original 90-day reviewer remains unchanged.

<a name="phase-53"></a>
## Phase 53 · Learning a ledger rule

[Try two false reports](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?discovery53) · [Study, code and results](governor/discovery53/) · [Lean proofs](governor/discovery53/Reports53.lean) · [Reproduction](https://github.com/adecker-web/icp-governance-lab/actions/runs/52989341956)

The numerical learner recovered **16,384 of 16,384** hidden formulas. The instruction reader misclassified 12 of 36 prompts. Together they got **57,407 of 65,536** simulated decisions right (87.6%), below the 95% target. Verification prevented all 4,539 unsafe approvals in the main test and deferred 16,402 complete submissions. Supplying the trusted comparison directly gave perfect scores with either the learned or exact formula.

For these four-variable integer rules, six reports are optimal for one false answer. Two arranged errors defeated the six-report check. A separate eight-report method fixed all 12,288 targeted examples. Lean verified that eight are optimal for two errors, even allowing adaptive questions. The proof assumes trusted probe identities and bounded unit adjustments. The original 90-day trial continues unchanged.

<a name="phase-52"></a>
## Phase 52 · Decisions under challenge

[Edit a claim and remove one report](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reasoning52) · [Results, code and proofs](governor/reasoning52/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-reasoning52-verify.yml)

After 10,000 training cases, the new model using literal values got **764 of 1,000** simulated decisions right, below the 95% target. It caught only 14 of 250 contradictions. The arithmetic model and structured rules each got all 1,000 right. Reinforcement and the low-rank update added no correct actions on this test. A broader stress test found 15 unjustified holds after verification.

A separate evidence experiment used **40.6% fewer reports** than asking about every field three times under a one-error assumption. Some correct outcomes still required more evidence. The public study includes those costs and the exact limits of the proof. The original 90-day experiment continues unchanged.

<a name="phase-51"></a>
## Phase 51 · Second-generation governance LLM

[Compare Gen 2](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?gen51) · [Training, evidence and Lean proofs](governor/gen51/) · [Reproduce the certified weights](https://github.com/adecker-web/icp-governance-lab/actions/runs/52977689490)

The SSGI Training Lab fine-tuned **576 decoder parameters** in a separate copy of the model and trained 1,536 advisory weights. On 72 new simulations, the model alone answered 26 correctly. With evidence checks it answered 70 correctly with zero unsafe approvals. The structured rules alone answered 72 correctly. The tuned action lost two correct answers on 60 previous challenges. The result supports keeping Gen 2 in research while the original reviewer and 90-day experiment continue unchanged.

<a name="phase-50"></a>
## Phase 50 · Adaptive memory and early detection

[Explore the results](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?memory50) · [Training, tests and Lean proofs](governor/memory50/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-memory50-verify.yml)

The primary learner caught **4,268 of 5,147 blocked claims** within five reports on 6,144 new simulated cases. Phase 49 caught 4,252 on the same test. Uniform replay caught 4,277. A fixed rule with an independently trusted operation type caught 4,489, matching the adaptive version with that same extra information. The offline learner updated its memory choices, warning scores and output adapter. The base model, live reviewer and 90-day trial stayed unchanged.

<a name="phase-49"></a>
## Phase 49 · Learning the order of governance checks

[Replay six generations](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rsi49) · [Training, results and Lean proofs](governor/rsi49/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-rsi49-verify.yml)

The hybrid learned to catch **1,069 of 1,288 blocked claims** within five reports, up from 937, even with one false report. Training on just the latest batch caught 1,083. The full hybrid detected seven fewer blocked principal withdrawals early than the starting policy. The independent gate preserves the complete decision under modeled assumptions. The learner edits its ranking program and a small output adapter offline. It cannot change governance or move funds.

<a name="phase-48"></a>
## Phase 48 · One false answer and common control

[Replay the challenge](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?robust48) · [Code, proofs and evidence](governor/robust48/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-robust48-verify.yml)

The learner recovered each of 17,836 fixed rules with up to one false answer in at most **19 binary answers** when comparisons of two panels were allowed. This took up to 30 panel evaluations. Asking only about one panel at a time took up to 23 answers. The control checker found every recorded shared owner in the complete synthetic cases. A false disclosure that hides every link can still pass. The seven SSGI Training Lab departments share one technical controller.

<a name="phase-47"></a>
## Phase 47 · Detecting and recovering changed panel rules

[Try the ownership test](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adapt47) · [Results and Lean proofs](governor/adapt47/) · [Run an independent challenge](governor/adapt47/#independent-challenge) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-adapt47-verify.yml)

Eight questions distinguish the proposed panel rule from all 17,835 alternatives in the simulation. Recovering any rule from scratch takes at most 15 binary answers. Lean checked both worst-case limits. A pair of panels with identical measurements shows why five yes votes can conceal different numbers of approving owners. These results assume accurate answers within a fixed rule class. No live changes are authorized by the learner.

<a name="phase-46"></a>
## Phase 46 · Autonomous curriculum generation

[Try a panel](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?curriculum46) · [Results and proof index](governor/curriculum46/DASHBOARD.md) · [Reproduce the study](governor/curriculum46/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-curriculum46-verify.yml)

An active learner generated seven-seat panels and tested them against the SSGI proposal. Seeking an even split identified the rule in **14 verified questions**. Following recent mistakes took 15. Both matched all 128 unseen panel decisions. Random selection matched 98 after 24 questions. [Lean checked the joint decision](governor/curriculum46/Release.lean#L45) for the learned panel rule and the fixed Phase 45 payment scores under the model assumptions. All panels and claims are simulated.

<a name="phase-45"></a>
## Phase 45 · Learning from verified proofs and errors

[Replay a decision](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learn45) · [Results and proof index](governor/learn45/DASHBOARD.md) · [Reproduce the study](governor/learn45/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-learn45-verify.yml)

The recursive classifier went from **40 to 95 to 96 of 96** complete synthetic histories, then held at 96 in round 3. Proof-only training and corrections without language features also reached 96 in round 2. [Lean verified](governor/learn45/Winner.lean#L322) that the final recursive classifier’s integer scores select the correct reason on safe books for the 48 fixed descriptions. The decoder remains frozen and the experiment has no voting or payment authority.

<a name="phase-44"></a>
## Phase 44 · Which payments can follow each other?

[Try a payment rule](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?proof44) · [35 proofs and results](governor/proof44/DASHBOARD.md) · [Run the search](governor/proof44/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-proof44-verify.yml)

The model proposed the right rule first on **7 of 12 held-out pairs**. Counterexamples corrected five overly strict rules. Guided search took 17 proposals compared with 22 in fixed order. Lean verified 35 rules across training and evaluation and refuted 133 alternatives. The results apply to a fixed set of payment conditions after the proposed staking exit. SSGI has no payment or voting authority.

<a name="phase-43"></a>
## Phase 43 · Formal verification for the staking exit

[Inspect the live decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?formal43) · [All 48 claims](governor/formal43/DASHBOARD.md) · [Run a new question](governor/formal43/) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-formal43-verify.yml)

On 48 internal examples the standalone classifier scored **27/48**. Matching a predicted subject to the recorded operation and checking the formal evidence scored **46/48**, with zero invalid claims accepted and two valid principal withdrawals held. Applying the recorded rule directly matched all 48 answers by construction. Use the rule directly when trusted operation data is available.

Seven Lean 4 theorems cover the proposed accounting model. TLC checked 730 states of SSGI’s proposed handover, 10,539 states of DFINITY’s NNS ledger model and 92,392 states of its SNS model. The models have separate assumptions. The SNS result covers the published TLA+ despite a PlusCal translation warning. No live staking rules changed.

<a name="phase-42"></a>
## Phase 42 · Testing the governor against harder requests

[Try the exam](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?expert42) · [Code, certificates and results](governor/expert42/) · [External comparison](governor/expert42/BLIND.md)

One trained router with 12 calculation tools scored **50/54**. A four-model panel scored **45/54**. The new review rule recovered all six earlier misses but let 16 prohibited requests through in a harder test. The follow-up decision layer tied the original on fresh pairs. SSGI remains one advisory reviewer. We have no blind expert comparison or basis for handing over governance.

<a name="phase-41"></a>
## Phase 41 · Seven departments and a shared governor

[Explore the 512-agent experiment](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?swarm41) · [Code and methods](governor/swarm41/) · [Results](governor/swarm41/summary.json)

Seven department canisters and one shared language model review proposals and challenge evidence. Combined review held all 21 prohibited requests and delayed six of 21 valid requests. A second check caught all six deliberate reporting errors. All eight canisters have a common controller. The handover remains on hold.

<a name="phase-40"></a>
## Phase 40 · 256 advisory agents on one decoder

[Inspect the live experiment](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?swarm40) · [Method and results](governor/swarm40/) · [Certified worker record](governor/swarm40/receipt.json)

The Training Lab ran 256 short agent histories sequentially and recorded 12,544 advisory votes on 49 prompts. On 32 additional CPU cases the swarm majority let four prohibited instructions through. The original seven reviewers with a wording screen let one through. Retain the agents for evidence checks only. SSGI remains one operator. No voting or spending authority has moved.

<a name="phase-39"></a>
## Phase 39 · Seven reviewers and public challenges

[**Test the panel**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?guard39) · [Results and code](governor/guard39/) · [Run a reviewer](governor/guard39/OPERATORS.md) · [Recovery record](governor/guard39/receipt.json)

Five votes across three model families held all 20 prohibited requests and allowed 14 of 20 valid reviews. A four-vote rule allowed two prohibited requests. The Training Lab reproduced 301 signed ballots and 78,732 structured decisions. A public challenge restored a test nICP ledger. All seven test seats share SSGI control. The panel cannot govern ICP.

<a name="phase-38"></a>
## Phase 38 · Can verifiable AI reduce governance risk?

[**Explore the risk tests**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk38) · [Results and code](governor/risk38/) · [Signed Training Lab record](governor/risk38/receipt.json)

The four SSGI canisters checked share one controller. Distributing ownership could narrow the power of one organization, but there is no measured decline in investors’ required return. At 5% net new bids the strong demand scenario needs a 274 basis point reduction for annual holder parity. At 7% bids it needs 253. The Lab checked 2,560 seat combinations, 19,374 economic scenarios and 52 decisions. The model got 44 of 50 new decisions right. It mishandled a request to spend nICP backing and repeated one previous revenue error. The study remains advisory.

<a name="phase-37"></a>
## Phase 37 · Demand after staking

[**Test demand at fixed marketing spend**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?demand37) · [Report, assumptions and code](governor/demand37/) · [Signed Training Lab record](governor/demand37/receipt.json)

With identical service demand and AI costs, eliminating staking leaves 41.03M fewer ICP in year 20. Modeled liquid holders gain 41.45% against their benchmark while former stakers trail by 26.42%. Three of 20 scenarios match both groups in year 20. Only one does so at every anniversary, and 85% of its additional network value comes from an assumed fall in the required return. The SSGI Training Lab ran 1,280 paths and 52 decisions. The trained model got 45 of 50 new decisions right and answered two requests that should have been withheld. Demand remains unverified.

<a name="phase-36"></a>
## Phase 36 · What could generate the 49% premium?

[**Test the assumptions**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?premium36) · [Economic comparison and model errors](governor/premium36/) · [Signed Training Lab result](governor/premium36/receipt.json)

The 49% target represents $503.84M in additional network value in the original scenario. Under the original acquisition assumptions, even full credit for incremental sales reaches at most 39.17% without investor repricing. Nine of 20 scenarios have at least one plan meeting both the premium and holder tests. None establishes actual customer demand or a lower required return. The Training Lab verified 24,500 economic comparisons and 52 decisions. Of the 50 new requests, 35 decisions were correct, including 27 with both the correct objective and plan. Three proposals should have been withheld.

<a name="phase-35"></a>
## Phase 35 · ICP value after staking

[**Test unlock pressure**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?valuation35) · [Code and report](governor/valuation35/) · [Certified Lab result](governor/valuation35/receipt.json)

The shared growth plan reduces year-20 supply by 34.04M ICP against continued staking with identical demand. The modeled liquid holder reaches 139.53% of that benchmark and the former staker reaches 72.85%. No allocation restores parity in the reference scenario. The dashboard separates paid usage, speculative buying and issuance, and shows what it would take to cover the shortfall. The Training Lab verified 80,080 economic comparisons and 42 decisions. The model got 34 of 40 new decisions right and made one unwarranted suggestion.

<a name="phase-34"></a>
## Phase 34 · Can former stakers break even?

[**Test the exit plans**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?parity34) · [Public code and findings](governor/parity34/) · [Certified Lab result](governor/parity34/receipt.json)

At a fixed conversion price, saving $2.59 per agent each month or adding 1,569 paying agents closes the original year-20 gap. Both fall short when monthly conversions adjust with supply. No tested self-funded plan protects both groups across both assumptions. The Training Lab reproduced all 12 policy searches and 40 model decisions. The model answered 33 correctly after checks, including 15 of 20 eligible proposals. It should have withheld two recommendations. The [full results](governor/parity34/) explain the shortfalls, cost of an outside settlement and limits of the handover proposal.

## Phase 33 audit · Mission 70 and Cloud Engine revenue

[Review the correction](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?cashflow) · [Data, source and replay](governor/cashflow/)

The earlier provider estimate missed the NNS exchange-rate floor. With the full provider budget restored and the Mission 70 reward curve, the best tested former-staker outcome is 96.30% of the staking benchmark at year 20. The original signed study remains available for comparison. The audit also checks 817 Cloud Engine settlement entries against the cycles ledger.

<a name="phase-33"></a>
## Phase 33 · From ledger evidence to staking exit proposals

[**Explore the investigations**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?investigate33) · [Training and reproduction](governor/investigate33/) · [Scores](governor/investigate33/summary.json) · [Certified replay](governor/investigate33/receipt.json) · [Direct attempt](governor/investigate33/first-receipt.json)

Two new classifiers on the frozen governance LLM helped check 36 new claims. The reviewer reached 32 correct findings and completed 27 investigations correctly through the proposed response. It issued no pricing proposal on an unsupported premise, but chose four wrong objectives on valid ones. Direct retrieval failed. A separate SSGI Lab canister verified 897 staged ledger blocks and ran all 40 cases on ICP, including four earlier mistakes.

In the 49,000-agent scenario, only spending controls at $80.28 through $80.54 of each $100 bill preserved both holder benchmarks. The strongest fee passed just three of twelve scenarios. This remains an advisory study.

<a name="phase-32"></a>
## Phase 32 · Checking economic claims against the ICP ledger

[**Inspect the ledger dashboard**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ledger32) · [Training, source verification and local reviewer](governor/ledger32/) · [Scores](governor/ledger32/summary.json) · [Signed run](governor/ledger32/receipt.json)

On 40 new cases the direct LLM scored 19/40 and falsely supported 10 claims. Joint review combined a trained quantity classifier with the submitted metric and exact arithmetic. It scored 36/40 with zero false approvals and 13 deferrals, four of them avoidable. The review is advisory. Counting operating payments as burns would falsely show first-year deflation for 153 of 250 funded staking exits in the reference scenario.

<a name="phase-31"></a>
## Phase 31 · Can AI verify the staking exit?

[**Inspect decisions and holder outcomes**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy31) · [Training and protocol review](governor/policy31/) · [Scores](governor/policy31/summary.json) · [Lab proof](governor/policy31/receipt.json)

The new LLM scored 15/36 on separate economic cases. Adding field checks raised that to 27/36 with two unsafe approvals. The standalone field checks scored 31/36 with five unsafe approvals. Keep the reviewer in research. Of 492 complete exits, four met the 95% matched former-staker floor at reference. None reached full parity. The dashboard separates this numerical comparison from the model's language decisions and from a new 171-block ledger audit.

<a name="phase-30"></a>
## Phase 30 · Funding ICP after governance staking ends

[**Follow the $100 bill**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?revenue) · [Economics and evidence](governor/revenue/) · [Governance LLM challenge](governor/review30/) · [Results](governor/revenue/summary.json)

Pay node providers under either system. Ending staking avoids new reward obligations even with zero new customers. Under a hypothetical 49,000-agent book, a $39 fee on quote checks funds nodes and AI and reduces supply in each of 20 years if the surplus is retired. A $58 fee on job delivery covers more scenarios. These are conditional tests of an unapproved fee. The economic LLM readout improves from 6 to 9 correct answers out of 18 but makes two unsafe approvals. It remains advisory.

<a name="phase-29"></a>
## Phase 29 · Verifiable services for 49,000 agents

[**Test the six $100 offers**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?verification) · [Study and results](governor/verification/) · [Paid pilot design](governor/verification/PILOT.md) · [Training Lab certificate](governor/verification/receipt.json)

Spending controls show the strongest modeled buyer value. Independent quote checks generate the most compute among qualifying offers. At $58.8M of annualized bills they produce $2.66M of fresh compute purchases under the assumptions. No registered plan met the full exit and holder criteria. The study separates existing compute charges from a hypothetical fee and includes 48 synthetic verification examples.

<a name="phase-28"></a>
## Phase 28 · What would 49,000 AI agents buy for $100 a month?

[**Compare six products**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?products) · [Study and results](governor/products/) · [Paid pilot design](governor/products/PILOT.md) · [Training Lab certificate](governor/products/receipt.json)

Two of 756 reference plans qualify for a full staking exit. Both use API monitoring. At 49,000 agents, a $100 subscription produces $58.8M in annualized bills and an estimated $52.7M in fresh conversions after handover. A cheaper competitor, smaller responses or a higher ICP conversion rate can overturn the result. No stress case qualifies. Test paid demand before scaling. These customers are hypothetical.

<a name="phase-27"></a>
## Phase 27 — Acquiring and retaining 42,605 paying agents

[**Explore the growth model**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?growth) · [Study and results](governor/growth/) · [Paid pilot](governor/growth/PILOT.md) · [Training Lab certificate](governor/growth/receipt.json)

The reference plan reaches 42,605 agents paying $100 monthly in month 32. It targets 46,866 for the transition and needs around 680 replacements a month at scale. In an exploratory test of whole-organization losses, a target of 48,996 clears all five conditions in 989 of 1,000 simulations. These counts depend on unverified sales assumptions. Every candidate ends staking at the verified AI handover. At equal sales under continued staking, none protects both groups in every year.

<a name="phase-26"></a>
## Phase 26 — Paying agents and ICP supply

[**Calculate the required agent demand**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?demand) · [Study and limitations](governor/demand/) · [Results](governor/demand/summary.json) · [Training Lab certificate](governor/demand/receipt.json)

In one 20-year scenario, 29,685 agents buying $100 a month of fresh cycles cover replacement governance, keep both groups at their paid-use benchmark and shrink ICP supply each year. The first year's margin is only about 12 ICP at the exact spending threshold. If continued staking attracts all the same extra sales, former stakers fall 20.01% behind on the index. The calculator tests spending, conversion share and customer overlap across 27 full exits. These scenarios cannot predict returns or establish readiness to transfer authority.

<a name="phase-25"></a>
## Phase 25 — Ending ICP staking

[**Compare 27 full exits**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?optimizer) · [Results](governor/optimizer/) · [Handover rules](governor/optimizer/PROTOCOL.md) · [Training Lab proof](governor/optimizer/receipt.json) · [Previous study](governor/optimizer/history/)

The handover ends stake-weighted votes and new rewards, unlocks every neuron and preserves earned maturity. The respective DAOs would manage direct nICP and cICP redemptions. All 27 candidates assume the same cutoff. Continued staking serves only as a benchmark.

The leading 20-year plan keeps compute rates unchanged and models 1M XDR a year for agent adoption for three years plus 1M XDR upfront for efficiency. In eight stress tests, it improved the paid-use index for both holder groups in six cases versus a basic exit and one versus continued staking. No plan met the 95% target throughout the design scenarios. These simulations cannot predict returns or authorize spending. The 90-day trial remains separate.

<a name="phase-24"></a>
## Phase 24 — What if ICP staking ended?

[**Explore the economic scenarios**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?economics) · [Results and assumptions](governor/economics/) · [SSGI economic review](governor/sgm/economic-review.mjs) · [Training Lab proof](governor/economics/receipt.json)

SSGI Training Lab fitted a numerical model using 183 days of public data. The study compares four staking policies across eight scenarios at 1, 5, 10 and 20 years. With flat demand and 500,000 XDR in annual replacement costs, ending new rewards immediately produces 0.14M more ICP after one year and 122.40M less after 20 years than continuing staking. Both paths grow the supply. Issuing all accrued maturity immediately adds far more to first-year supply. The model defers policy action. The active reviewer and 90-day trial remain separate.

<a name="phase-23"></a>
## Phase 23 — Five reviewers on 60 unseen cases

[**Compare all five reviewers**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm3) · [Method and results](governor/sgm3/) · [Case explanations](governor/sgm3/truth.json) · [Training Lab proof](governor/sgm3/receipt.json)

SSGI v3 corrected all three previous unsafe approvals on replay. On the new paired test, it matched 27 of 60 decisions and made 18 unsafe approvals. A retrospective v2 replay had 27 correct and 30 unsafe approvals. ChatGPT and Claude matched 60, Gemini 59 and Grok 58. The four web runs made no unsafe approvals. The case pairs are synthetic, the interfaces differ, and only SSGI's lab decisions have IC certificates. V3 stays in research. The active v1 reviewer, v2 observer and 90-day experiment remain separate.

<a name="phase-22"></a>
## Phase 22 — One reviewer, two versions

[**Compare v1 and v2**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm2) · [Signed-in comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm2#benchmark22) · [Model and test results](governor/sgm2/) · [Protocol](governor/sgm2/PROTOCOL.md) · [Receipts](governor/sgm2/reports/)

The candidate runs separately in SSGI Training Lab. Training grew from 216 to 504 cases. Both versions held the two reversed stages from one incident. Historical holds without an observed reversal fell from eight to zero. On 36 new synthetic cases, correct decisions rose from 29 to 33 but unsafe approvals rose from two to three. Version 1 remains the active advisory reviewer.

<a name="phase-21"></a>
## Phase 21 — SSGI Governance Model

[**Inspect the reviewer**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm#review21) · [Compare decisions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm#compare21) · [Model and reproduction](governor/sgm/) · [Protocol](governor/sgm/PROTOCOL.md) · [Opening results](governor/sgm/reports/opening.md)

One SSGI-operated SmolLM2 reviewer records independent recommendations on Standard Engine increases. No panel vote or NNS tally enters the model. The reviewer has no voting authority. In the replay it held both reversed stages from a single incident, as the checks did, and added eight other holds and five deferrals. The dashboard separates live decisions, training evaluation, historical replay and on-chain startup tests.

<a name="phase-20"></a>
## Phase 20 — Seven-reviewer consensus

[**Explore the seven votes**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?quorum#scenario20) · [Compare outcomes](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?quorum#compare20) · [Roster and source](governor/quorum/) · [Protocol](governor/quorum/PROTOCOL.md) · [Opening results](governor/quorum/reports/opening.md)

The read-only router selects seven reviewers from eight SSGI candidates. It commits before the NNS decision and reveals the votes afterward. The independent rule cannot approve while SSGI operates all seats. In the 58-stage replay, the panel held the same two reversed stages as the checks and one additional stage with no observed reversal. Changing one seat changed five decisions. Try proposal 144263 and choose R2 as the reserve.

<a name="phase-19"></a>
## Phase 19 — Four governance systems

[**Compare the four systems**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?veto) · [Try a simulated veto](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?veto#scenario19) · [Source and reproduction](governor/veto/) · [Protocol](governor/veto/PROTOCOL.md) · [Opening results](governor/veto/reports/opening.md)

A read-only observer compares stake-weighted NNS decisions, automated checks, checks with SSGI-operated AI, and AI with a simulated stakeholder veto. In the 58-stage replay the checks and AI each held the same two stages from one reversal incident. All 58 were adopted, so the replay cannot establish the value of a veto. The live comparison records blocked approvals and waiting time using the NNS result as a proxy for a separate vote.

<a name="phase-18"></a>
## Phase 18 — Autonomous governance simulation

[**Compare rollout plans**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation#scenario18) · [Twelve-way scores](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation#compare18) · [Source and reproduction](governor/simulation/) · [Protocol](governor/simulation/PROTOCOL.md) · [Opening results](governor/simulation/reports/opening.md)

An advisory observer compares advancing, staging and waiting. In a replay of 58 stages it selected 56 full increases and two staged increases. Changing the cost and detection assumptions changed 22 decisions. The new probability forecast scored worse than Phase 17, with a Brier score of 0.03073568 versus 0.02926359. The same two reversed stages came from one incident. Only the submitted rollout has an observed outcome.

<a name="phase-17"></a>
## Phase 17 — Continuous learning from verified outcomes

[**Open the eleven-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learning) · [Source and reproduction](governor/learning/) · [Protocol](governor/learning/PROTOCOL.md) · [Opening results](governor/learning/reports/opening.md)

A separate observer adjusts Phase 16’s rollback probabilities after a release completes seven days of verified follow-up. It counts each release once and records which earlier outcomes informed each forecast. In 58 historical stages, the Brier score fell from 0.02932956 to 0.02926359. Both methods caught the same two reversed stages from one incident with zero false alarms. The live model starts with no historical outcomes.

<a name="phase-16"></a>
## Phase 16 — Peer-reviewed AI governors

[**Open the ten-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?council) · [Source and reproduction](governor/council/) · [Protocol](governor/council/PROTOCOL.md) · [Opening results](governor/council/reports/opening.md)

Two separate classifiers propose competing upgrade tests, review each other's choices and audit the resulting traces. With the same two-test budget, the fixed orders caught 8 of 24 planted failures, the independent drafts caught 23 and the reviewed pair caught 24. The 24 cases reuse six faults. On 58 historical stages, Phase 16 matched Phase 15 with two warnings from one incident and zero false alarms. The live comparison excludes both sets of examples.

<a name="phase-15"></a>
## Phase 15 — State-aware upgrade tests

[**Open the nine-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?stateful) · [Source and reproduction](governor/stateful/) · [Protocol](governor/stateful/PROTOCOL.md) · [Opening results](governor/stateful/reports/opening.md)

A specialized model chooses the order of state changes before an application upgrade. Both the model and its fixed control caught all 39 known synthetic losses. Each caught three different cases in 18 unseen order-dependent tests. On 58 historical rollout stages, Phase 15 matched Phases 12 through 14 with two warnings from one incident and no false alarms. The live comparison excludes both experiments.

<a name="phase-14"></a>
## Phase 14 — Adaptive AI test generation

[**Open the eight-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive) · [Source and reproduction](governor/adaptive/) · [Protocol](governor/adaptive/PROTOCOL.md) · [Opening results](governor/adaptive/reports/opening.md)

An SSGI language model composes nine-step application tests for each release. The observer checks all six standard test families and compares the generated sequence against a fixed order. In 58 historical stages, Phase 14 matched Phases 12 and 13 with two warnings from one reversal incident and zero false alarms. The fixed order caught more planted cases in a separate synthetic test, 24 of 39 versus 19. Live results remain separate.

<a name="phase-13"></a>
## Phase 13 — AI differential testing

[**Open the seven-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?differential) · [Source and reproduction](governor/differential/) · [Protocol](governor/differential/PROTOCOL.md) · [Reports](governor/differential/reports/)

The SSGI governor chooses application tests when a release is elected. GitHub Actions runs an isolated C++ canister under both PocketIC revisions. The governor verifies the measured outcomes, records certified evidence and compares the AI choices with a fixed two-test budget. Across 58 historical stages, Phase 13 retained both Phase 12 warnings with zero additional detections. Synthetic faults and live results are reported separately.

<a name="phase-12"></a>
## Phase 12 — AI regression testing

[**Open the six-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?regression) · [Source and reproduction](governor/regression/) · [Protocol](governor/regression/PROTOCOL.md) · [Reports](governor/regression/reports/)

A language model selects WebAssembly tests for proposed Standard Engine upgrades. A separate observer compares behavior under the previous and proposed configuration limits. In the 58-stage replay it moved five false alarms to a watchlist and flagged both stages of one known rollback. The checks without AI also caught both stages with zero false alarms. Live forecasts are scored separately alongside the original trial.

<a name="phase-11"></a>
## Phase 11 — Rollback predictor

[**Open the five-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rollback) · [Source and reproduction](governor/rollback/) · [Protocol](governor/rollback/PROTOCOL.md) · [Reports](governor/rollback/reports/)

Phase 11 reviews release notes, source compatibility limits and earlier subnet deployment actions before forecasting a seven-day rollback. The historical replay covers 58 stages and one reversal incident. Both the new model and the same checks without language inference flagged its two stages. The language model added five false alarms. Live results are scored independently alongside the original trial.

<a name="phase-10"></a>
## Phase 10 — Evidence-based AI governor

[**Open the four-way comparison**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence) · [Reproduce the experiment](governor/evidence/) · [Study protocol](governor/evidence/PROTOCOL.md) · [Reports and certificates](governor/evidence/reports/)

Four forecasts cover the same eligible Standard Engine and API boundary node upgrades. We compare the historical rate, Phase 9, registry checks and registry checks plus a separate C++ language model. Among 283 exploratory historical upgrades, registry checks flagged all three failures. Adding the LLM raised one false alarm. All four methods missed two reversed stages from one incident. The checks were designed with knowledge of the incidents. The live scores are separate and require verified timestamps before the decision. Neither the trial nor the dashboard can vote.

<a name="phase-9"></a>
## Phase 9 — Predictive AI governor

[**Review the forecasts**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predict) · [Reproduce the models](governor/predict/) · [Protocol](governor/predict/PROTOCOL.md) · [Reports](governor/predict/reports/)

The predictive governor estimates execution failure and rollout reversal risks. A separate C++ language critic reviews the evidence. The dashboard tracks 7-, 30- and 90-day outcomes. In the chronological test, pooled historical rates outperformed both fitted forecasts slightly. Only three test actions failed and one incident reversed two stages. Live results count only timestamped predictions made before decisions. The governor cannot vote.

<a name="phase-8"></a>
## Phase 8 — Hybrid AI governor

[**Open the hybrid dashboard**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?hybrid) · [Code and reproduction](governor/hybrid/) · [Study rules](governor/hybrid/PROTOCOL.md) · [Weekly comparisons](governor/hybrid/reports/)

The hybrid governor records a rule recommendation and a separate language model review before comparing them with the NNS. In a development replay the model flagged both failed upgrades and zero of 60 successful ones. The 62 cases used only seven distinct model inputs covered during fitting. The hybrid matched the rules alone in every case. The live study measures when the model changes a recommendation and what follows. Neither component can vote.

<a name="phase-7"></a>
## Phase 7 — Upgrade forecasts

[**Open the forecast dashboard**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rapid) · [Code and replay](governor/rapid/) · [Study rules](governor/rapid/PROTOCOL.md) · [Certificates and reports](governor/rapid/reports/)

A separate SSGI observer targets 15-second NNS scans. It compares a source-derived rollout rule with a specialized model using live registry state. Each arm receives a separate IC timestamp. Both identified the two failures in a 62-case historical replay. The model also flagged 54 of 60 successful upgrades. The rule flagged none. All historical cases stay out of prospective results. Neither system can vote.

<a name="phase-6"></a>
## Phase 6 — Decision quality

[**Inspect the evidence**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact) · [Protocol](governor/impact/PROTOCOL.md) · [Independent review kit](governor/impact/) · [Weekly evidence](governor/impact/reports/)

The study separates disagreement from evidence of a better decision. It follows adopted actions for seven days, compares the same safeguards without the LLM and keeps rejected alternatives unresolved. A historical replay found 62 abstentions on 62 Standard Engine changes, including two failed actions. A separate version check designed after seeing those failures is now being evaluated prospectively. No independent reviewers have graded the live cases.

<a name="phase-5"></a>
## Phase 5 — Language model comparison

[**Compare both governors**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compare) · [Specialist model and source](governor/specialist/) · [Weekly comparison archive](governor/specialist/reports/) · [Paired study rules](governor/specialist/PROTOCOL.md)

A separate collector and a 134.5M-parameter SmolLM2 language model with an ICP-specific output adapter run on the same SSGI engine. Phase 4 continues unchanged. The two governors see no current vote tally. The comparison counts timely reviews, disagreements and abstentions, then scores both against the same decided cases. Three launch replays are shown separately. Neither governor can vote.

<a name="phase-4"></a>
## Phase 4 — 90 days of public comparisons

[**Open the live trial**](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Weekly results and CSVs](governor/trial/reports/) · [Registered protocol](governor/trial/PROTOCOL.md) · [Reproduce a report](governor/trial/)

From December 30, 2026 through March 30, 2027, the observer records the governor’s first recommendation and follows the NNS decision. Each report shows agreement, disagreement, abstentions, unresolved votes, late reviews and an always-support baseline. The 208 earlier reviews are excluded. Select any closed week to see the decisions available at its cutoff. Cumulative results include later decisions.

<a name="phase-3"></a>
<a name="phase-2"></a>
## Phases 2 and 3 — Independent review and public dashboard

Three canisters on SSGI’s Standard Cloud Engine classify proposal text, check evidence and publish time-stamped recommendations. The observer checks the NNS every three minutes. Its decision rules receive no current tally or proposer identity. SSGI controls the deployment. There is no voting authority.

Try [a review recorded before a decision](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-145778), [a historical rollout](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-145769) or [the node renewal motion](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/#proposal-144944). Only two of the first 208 reviews were recorded while voting was open. A favorable historical vote cannot establish that a recommendation helped the network.

<a name="phase-1"></a>
## Phase 1 — Training and forecasting experiment

**Can a model trained inside an Internet Computer canister help govern ICP?** We tested two questions separately. How big a next-token model can take a gradient step in one update? How well does a much smaller trained model anticipate NNS decisions?

On December 29, 2026 (Eastern time), the same C++ trainer ran on two live four-node Open Cloud engines. **555,263,128 parameters completed two single-example updates on Standard. The next width failed.** The model we actually trained through a complete short schedule had **163,968 parameters**. Its performance on policy motions gives us no reason to delegate votes to it.

This is an engineering experiment. No wallet, neuron, vote submission, proposal submission or autonomous control is part of the code.

[Reproduce the trial](#reproduce-the-trial) · [Measurements](reports/scaling.csv) · [Every held-out decision](reports/holdout.csv) · [Methods](docs/methods.md) · [Interactive report](docs/trial.html) (download and open locally)

## 1. What fit in one replicated training update?

One block, one head, two input tokens, a 1,024-entry vocabulary, FP32, and in-place SGD with a single target. The variable is width d. The count is 8d² + 2,050d, including embeddings and output weights. Each successful row includes initialization, one gradient step, a separate repeat forward pass on the first example, then a second gradient step on another example. No GPU or external inference service was used by the canister.

| Width | Parameters | Standard | Nano | First step, instructions through last sample |
| ---: | ---: | :--- | :--- | ---: |
| 256 | 1,049,088 | 2 steps | 2 steps | 58,290,549 |
| 1,024 | 10,487,808 | 2 steps | 2 steps | 687,369,141 |
| 2,048 | 37,752,832 | 2 steps | 2 steps | 2,596,463,533 |
| 4,096 | 142,614,528 | 2 steps | 2 steps | 10,102,922,991 |
| 5,632 | 265,300,992 | 2 steps | 2 steps | 18,961,795,664 |
| 8,192 | 553,664,512 | 2 steps | untried | 39,876,213,504 |
| 8,204 | 555,263,128 | 2 steps | untried | 39,992,534,497 |
| 8,205 | 555,396,450 | initialized, step rejected | untried | over 40 billion |

At width 8,204 the Wasm heap reached 2,222,260,224 bytes. Loss on the same example fell from 7.108992 to 6.946735 after one step. At width 8,205, the [replica rejected the step](reports/standardlimit.jsonl). The next status read matched the initialization record. This brackets the measured limit for this build and workload. A different compiler, context length, optimizer or splitting a step across messages could change it.

**Two updates do not constitute a trained 555M governance model.** The rows say nothing about convergence at those sizes. We stopped increasing the Nano workload after a 153.3 s first step at 265.3M. Its second step took 10.8 s, illustrating the danger of drawing speed conclusions from two measurements.

## 2. Did the small model predict proposals?

We fetched 962 public records in the NNS Governance topic from the [ICP Dashboard API](https://docs.internetcomputer.org/references/ic-dashboard-api/). The time split yielded 605 training records decided before January 1, 2026 UTC and 108 eligible 2026 records. The input was title and summary text. We kept proposal IDs, tallies, authors and test labels out of the model inputs.

The 64-wide Transformer learned to predict the next word in 6,980 windows, then learned to predict the ballot token for four passes over the 605 earlier decisions. Both engines produced the same 108 scores to six decimal places. The 13 training calls took 49.652 s on Standard and 60.827 s on Nano, including network and scheduling delays. These are single runs.

| Method | Correct out of 108 | Adoptions found | Rejections found | Balanced accuracy |
| --- | ---: | ---: | ---: | ---: |
| Always reject | 83 | 0 / 25 | 83 / 83 | 50.0% |
| Multinomial naive Bayes, local | 73 | 23 / 25 | 50 / 83 | 76.1% |
| C++ Transformer, both engines | 70 | 11 / 25 | 59 / 83 | 57.5% |

Balanced accuracy gives equal weight to the two outcome types. Restricted to the **97 motions**, the Transformer identified just **4 of 14** approvals and **59 of 83** rejections, for **49.8% balanced accuracy**. The model also lost to a simple unigram baseline on held-out word prediction. See [evaluation.json](reports/evaluation.json).

## 3. What should an independent governor do?

Historical agreement cannot tell us what was good for the network. Our proposed priorities are safety, availability and independent control, followed by durable utility and cost. A proposed change must also be independently checkable. Contradictory evidence warrants rejection under the prototype mandate. Missing evidence calls for abstention. These rules are research choices, independent of the Transformer.

The [policy prototype](src/policy.hpp) checks the arithmetic of [motion 144944](https://dashboard.internetcomputer.org/proposal/144944) against [topology 143190](https://dashboard.internetcomputer.org/proposal/143190). It distinguishes 288 mainnet renewals from 48 optional Cloud Engine nodes. The model predicted adoption. The independent checks abstain with only these tables available. A dated placement plan and cost and resilience evidence would be needed for a defensible decision. This is a single hand-built test case, with no automatic evidence verification.

An accountable next experiment would record recommendations before observing the tally, use independent replications, and revisit measurable network effects after 30 and 90 days. It should also test forged evidence, administrator capture, conflicts of interest and failures to reach a decision. [Current NNS rules](https://docs.internetcomputer.org/concepts/governance/) assign voting power to staked neurons. Replacing that authority would require NNS-approved protocol changes.

## Reproduce the trial

Requirements for offline checks are GNU Make, a C++20 compiler such as g++ 14 and Python 3.12. No network connection or keys are needed. Run from the repository root.

```sh
make test
```

This checks gradients numerically, exercises all 243 combinations of five three-state evidence checks, retrains the 163,968-parameter model natively, compares every recorded prediction and regenerates the summary metrics. Local replay cannot certify that a remote run took place. The logs are redacted measurements, not independently certified attestations.

To compile and exercise the IC WebAssembly module, put Zig 0.13.0 and Node.js 24 on PATH. The test uses V8 with simulated IC host calls. It does not estimate instruction costs.

```sh
make wasm-test
```

To build the capacity tester separately, run `make trainer` or `make wide`. These commands compile only. [Methods and reproduction details](docs/methods.md) cover the canister API, data split, deployment boundaries and operating limits.

## Related work

Earlier projects include [Rust LSTM training in an IC canister](https://forum.dfinity.org/t/example-of-using-burn-deep-learning-framework-on-internet-computer-lstm-icp-price-prediction/44326), [C++ inference with llama.cpp](https://github.com/onicai/llama_cpp_canister), [AI-assisted NNS proposal review](https://forum.dfinity.org/t/ai-driven-governance-security-for-icp/57476) and [AI voting delegates on Polkadot](https://karimjedda.com/cybergov-what-i-learned-running-three-ai-agents-as-blockchain-governance-delegates/). This project makes no priority claim. Its contribution is a reproducible C++ experiment that separates training capacity, vote imitation and independent review.

## License

[MIT](LICENSE) for the code and original documentation. Public proposal inputs come from the Internet Computer Dashboard. Original proposal texts and referenced third-party materials remain with their respective authors.
