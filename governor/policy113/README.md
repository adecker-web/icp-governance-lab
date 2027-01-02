# Phase 113 · Which motions deserve support?

[Open the review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?policy113) · [Training Lab canister](https://dashboard.internetcomputer.org/canister/vme24-syaaa-aaaeo-qabpq-cai) · [What adoption changes](../proof112/)

**Research only.** The reviewer supported a design study and a conditional protection request. It deferred six further motions. It cannot vote, change the experimental router or execute any of these policies.

## Two cases where the limits matter

| NNS motion | Phase 113 recommendation | Actual NNS decision | What remains open |
|---|---|---|---|
| [#141307 · SNS separation and service framework](https://dashboard.internetcomputer.org/proposal/141307) | Support the study | Rejected, 14.69% yes | Compare operating costs, potential lost usage and simpler ways to clarify accountability before considering a fee. A later decision would be needed to implement it. |
| [#143662 · DOXA swap](https://dashboard.internetcomputer.org/proposal/143662) | Support conditional safeguards | Adopted, 73.65% yes | Request disclosure, pursue a pause or restriction only if lawful and feasible, and warn users if the parameters cannot be changed. Verify any later action separately. |

Percentages are yes voting power divided by yes plus no voting power. Agreement with a vote measures neither policy quality nor technical correctness. [Phase 112](../proof112/) separately traces the warning introduced by the NNS app upgrade. No implementation evidence enters this reviewer.

The [six other motions](key.json) concern the forum, Bitcoin SV, provider penalties, subnet topology, ckDOGE retirement and Gen1 renewals. A deferral means the request fell outside the two limited forms of support or lacked the required evidence. The reviewer considers the operative text alone, so a plan described only in background material may warrant further review. The [notes](notes.json) are analyst commentary for each of the six questions. They never enter the scoring program.

## What the system learned

1. [Fetch](fetch.mjs) reads eight motions from NNS Governance with query signatures checked. Its Candid projection excludes authors, voting history, dates and status. The [masker](mask.py) follows an explicit reference to the motion section in the DOXA summary. It masks the project name and sponsor, lists of provider names, proposal numbers and identifying metadata. The signed record digest uses the ID, title, summary and motion text. The separate [input](masked.json) contains only redacted passages and their content hash. Some project references remain recognizable.
2. A [frozen Gen 2 decoder](encode.cpp) produces 576 activations per passage. [Feature selection](features.py) uses 60 authored lessons across six categories. It keeps 144 coordinates with high variation between classes relative to total variation. The [Lab](Lab.mo) fits six class centroids from these saved integer features on installation. There is no update to the base weights.
3. The reader assigns each sentence to its nearest centroid. A written term list independently identifies possible evidence in each category. Among those candidates, relative distance to the relevant centroid ranks the excerpts. A category marked “Reader + terms” has at least one matching classification. The excerpt with the strongest relative score may differ from that matching sentence. These are references for human inspection.
4. [Written limits](model.mjs) determine the available recommendations. A study requires a limited mandate, later review, public purpose and references to costs, alternatives and network benefit. A protection request requires an advisory scope, feasibility and legal limits, disclosure, a fallback, public purpose and coverage of four relevant categories. At least one clause must match the term filter and the reader’s unique first choice in the same category. Explicit harm can trigger opposition. Conflicting instructions and inadequate evidence trigger deferral.
5. [The lock](lock.json) records the source digests, model digest and results. The ID key, analyst notes and [voting history](history.json) are separate. The [reveal](reveal.mjs) checks the decision seal before requesting tallies. Both lead cases appeared in the earlier project and the designers knew their outcomes. Treat this as a masked historical replay. A new, prospectively selected cohort is needed to measure generalization.

The [certified checkpoint](opening.json) binds the decision seal, trained centroids and all eight outputs. The browser compares the expected program and certified data, checks the masked text hashes and asks the Lab for the original result. The Lab exposes four [read-only methods](policy113.did). Saved replay and live availability have distinct labels. The certificate covers the stored calculation. The ID mapping, voting history, authored explanations, interpretation of words, edited examples and assumptions in the hypothetical scenario require separate verification.

## How well the approach worked

| Test | Observation |
|---|---|
| Passage classification | 13/24 correct on separate authored sentences. A simple single-match term filter got 10/24, counting ties and abstentions as misses. |
| Economics, feasibility, conflicts, legal, alternatives, network interest | 0/4, 3/4, 3/4, 2/4, 3/4 and 2/4 respectively. |
| Constructed policy examples | 16/16 matched the design expectations. These are small, authored checks. |
| Changes to the two motions | All seven moved to deferral. Three alter the study limits. Four change advisory status, feasibility, counsel or the fallback warning. |
| Isolation and reproducibility | Python reproduced the eight results and all passage rankings. Sixteen metadata substitutions preserved input hashes. Motoko and JavaScript produced the same checkpoint. |
| Arithmetic | 400 scenarios passed exact rational comparisons, including zero discount and boundary costs. |

The [evaluation](evaluation.json) reports every expected and observed probe outcome. The amended wording and input vectors are in [challenge.json](challenge.json). Passing the narrow checks does not demonstrate an ability to identify all harmful paraphrases. Both the term list and the scope rules are language sensitive. The weak economic classification is a reason to keep the system advisory. No autonomous policy optimization, legal determination or estimate of future ICP prices follows from these results.

## Economic sensitivity

The [calculator](calculator.mjs) asks how much annual gross benefit is needed to justify a cost. Enter a horizon of 1–20 years, a discount rate of 0–100%, a one-time cost, yearly operating cost and yearly value of the best alternative forgone. The example inputs are illustrative. No values are inferred from the motions.

For annual discount rate r and horizon n, the annuity factor A is the sum of (1+r) raised to the power −t for years t from 1 through n. The minimum whole annual benefit equals annual cost plus annual value forgone plus the ceiling of upfront cost divided by A. The implementation uses exact integer arithmetic with the rate in basis points. [Lean proofs](Rules.lean) establish the minimum whole-unit bound and necessary conditions for support in the abstract decision rules. They assume correct inputs and do not prove the parser or the entire implementation.

## Reproduce

Follow the [toolchain setup](../bounded100/README.md#reproduction) for Node 24, Python 3.11 or newer, Motoko and Lean 4.19. Run these commands from the governor directory.

```sh
npm ci --ignore-scripts
bash policy113/verify.sh
```

Use `--live` to refetch the signed NNS records, compare input hashes, check the historical tallies and query the deployed Lab. A historical record may eventually leave the governance endpoint. Use `--native` to regenerate the vectors from the original decoder on an SSE4.1 machine with GCC and OpenMP. First follow the [original weight setup](../specialist/README.md#public-deployments-and-reproducibility) and run `python3 specialist/pack.py`. The two options can be combined. The script makes no deployments or votes.
