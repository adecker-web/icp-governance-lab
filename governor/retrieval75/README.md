# Phase 75 · Learning from unfamiliar proposals

[Explore the 116 cases](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?retrieval75) · [Registration](PROTOCOL.md) · [Scoring](SCORING.md) · [Results](results.json) · [Source check](validation.json) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/45jrt-wiaaa-aaaeo-qaa4q-cai)

**The new ranking model lost to keyword rules on the registered test, 19 to 31 out of 116.** It beat the frozen Phase 74 network by four titles. Keep it advisory. The original reviewer and the [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) continue unchanged. Recognizing the operation is a language task. The experiment makes no judgment about the merits of the proposals.

## What changed

The [Lab canister](Learner.mo) trains a separate [averaged perceptron](Rank.mo) from 153 exercises on initialization. Each title gets nine candidate operations from earlier examples and a [fixed DFINITY schema](catalog.json). The new model ranks them with 30 features, including four based on frozen Gen 2 representations. The program exposes three query methods. It cannot vote, submit a proposal or modify the trial.

Training used 118 distinct earlier titles across 34 operations, including 16 Phase 74 errors that received extra weight. During fitting, each example loses access to itself and 35 exercises hide every example of the correct operation. The [input data](training.json), [training traces](models.json) and [certified checkpoint](opening.json) are public. The seven Lab departments confirmed the decoder outputs. The local and Lab rankings matched for all 147 distinct titles in the later windows.

The original 88-example variant recognized 23 of the previous 30 test titles. Those examples informed this design, so this is development feedback only. The later evaluation determined the result.

## What counted

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/9a1351dba508a8b1104c2d419ea402de7e01c81a) came first. The [fitted model and grader](https://github.com/adecker-web/icp-governance-lab/commit/3466eff778491342f04135007d23130c7233f946) preceded collection of the later windows. The [locked predictions](https://github.com/adecker-web/icp-governance-lab/commit/51b136f2637ea4e134ed307f60bfc893b20e01d1) preceded opening the [answer file](targets.json) for scoring. The public API returns both titles and actions. The downloader separated them automatically. This is a historical evaluation, with no claim that the records had never been public or used in other Lab studies.

We examined 2,600 IDs in 142801–143600 and 143801–145600, skipping the intervening Phase 73 window. We excluded 478 neuron-management records. No IDs or public titles were missing. We found no conflicting operations for identical normalized titles. Each new normalized title contributed once, at its earliest ID. Every request for evidence still counts in the denominator.

| Group | Titles | Phase 75 | Phase 74 | Keyword rules | Evidence requested |
| --- | ---: | ---: | ---: | ---: | ---: |
| **New titles, primary** | **116** | **19** | **15** | **31** | **108** |
| Below 80% word overlap with development | 114 | 17 | 13 | 29 | 108 |
| Operations absent from development | 11 | 3 | 0 | 0 | 11 |
| Earlier title already known | 1,908 | 1,908 | 1,902 | 1,902 | 0 |
| Later copies of new titles | 98 | 3 | 3 | 3 | 95 |
| All public records | 2,122 | 1,930 | 1,920 | 1,936 | 203 |

The two rows immediately below the primary row are overlapping subsets. Overall accuracy of 91.0% mostly reflects familiar titles. On new titles it was 16.4%. The correct answer appeared in the top three 26 times and in the nine candidates 107 times. Of nine missing answers, five were outside the fixed catalog. Several titles follow the same template. These are descriptive counts, with no independence or significance claim.

| Primary comparison | Correct | Phase 75 wins | Losses | Ties |
| --- | ---: | ---: | ---: | ---: |
| Without Gen 2 | 20 | 0 | 1 | 115 |
| Equal mistake weights | 20 | 0 | 1 | 115 |
| Original examples only | 21 | 3 | 5 | 108 |
| Phase 74 network | 15 | 8 | 4 | 104 |
| Most common operation | 0 | 19 | 0 | 97 |
| Exact lookup | 0 | 19 | 0 | 97 |
| Nearest words | 19 | 7 | 7 | 102 |
| Keyword rules | 31 | 7 | 19 | 90 |
| Naive Bayes | 17 | 9 | 7 | 100 |
| Schema only | 12 | 10 | 3 | 103 |
| Fixed retrieval combination | 25 | 3 | 9 | 104 |

A win means only Phase 75 was right in that pair. A tie includes two wrong answers. The models without Gen 2 features or without extra mistake weighting each gained one match. The variant without the extra examples gained two. None of those additions earned credit under the registered test. The closest-word method tied the new model despite making different mistakes.

## What went wrong

The [post-scoring breakdown](diagnosis.json) groups [the public titles](public-titles.json) by recorded operation. This analysis did not change the model, scores or thresholds.

- **Canister settings** accounted for 57 of 97 misses. The correct operation appeared in all 57 shortlists but never in the first three. Of 43 reserved cycles limit changes, the model chose Motion 40 times and InstallCode three times. It called all 14 memory allocation changes SetFirewallConfig. The keyword method also missed all 57.
- **Node operator configuration** accounted for 11 more misses. The ranker chose SetSubnetOperationalLevel ten times. Keyword rules recognized all 11, accounting for 11 of their 12 net extra matches.
- **Requests for evidence** flagged 96 of 97 errors and 12 of 19 correct predictions. Eight titles received no request. The one mistake was [proposal 144508](https://dashboard.internetcomputer.org/proposal/144508). Its title concerned adding a node provider. The model chose AssignNoid and ranked AddOrRemoveNodeProvider ninth. No action occurred.

The [score breakdown](diagnose.mjs) separates each winning score minus the correct score into Motion-specific, Gen 2 and remaining terms. Across the reserved cycles examples, Motion-specific terms more than offset the other terms combined. Across the memory allocation examples, Gen 2 terms contributed most of the wrong choices’ aggregate advantage. These are arithmetic contributions from a frozen model. They do not establish what a new fit would do.

For a next test, retrieve the parameter definitions and implementation that govern an operation, including reserved cycles limits, memory allocation and node operator fields. Compare with keyword rules on fresh windows and hold out entire wording templates. Keep the submitted action name out of every input. Measure how often the model requests help alongside how often it is wrong.

## Source audit

The [archive](https://ic-api.internetcomputer.org/api/v3/proposals?limit=1) supplied the historical records. After scoring we [queried NNS governance](nns.mjs) for all 116 primary IDs. All 99 returned records matched the ID, exact title hash and operation. The other 17 were unavailable for direct confirmation and remain in the denominator. On the 99 matches alone, Phase 75 scored 18, Phase 74 scored 14 and keyword rules scored 30. To decode one numeric function tag during this audit, we used [DFINITY’s later definition of MergeSubnets](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/nns/governance/proto/ic_nns_governance/pb/v1/governance.proto#L519). This did not change the training catalog. Live queries may return fewer records in future.

## Independent checks

The [Lean theorems](Gate.lean) establish that the abstract gate preserves holds and deferrals, requires ten complete passes to proceed and can only tighten a result when evidence is requested. The proof covers the gate specification. The title model can still be wrong. The [JavaScript replay](audit.mjs) and [Motoko tests](../tests/Gate75.mo) checked all 59,049 signal vectors with and without a request, or 118,098 decisions per implementation. With a request the result was always hold or defer. The live program matched on 216 original input combinations and 45 additional probes. We also checked 24 malformed combinations locally.

The [Phase 74 replay](safety.json) reproduced 864 complete cases, 2,052 partial cases and 3,767 challenges, with all 225 holds preserved, 105 valid deferrals resolved and zero unsafe approvals in the complete simulation. No live proposal received a simulated decision.

## Reproduce the study

Use the [Phase 74 Linux setup](../equivalence74/README.md) through the decoder build with Node 24, Lean 4.19.0 and Motoko 2.3.1. Run the following from the governor directory. The full check requires the public archive, GitHub and the Lab. It rebuilds in local output directories and performs read-only network checks. It does not deploy.

```sh
bash retrieval75/verify.sh
# Optional current NNS availability check
node retrieval75/nns.mjs
```

With the JavaScript dependencies installed, use these checks for the saved evidence and dashboard without refreshing the historical archive.

```sh
node tests/retrieval75.mjs --results
node tests/retrieval75-ui.mjs
```
