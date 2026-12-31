# Phase 69 · Challenge a decision

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?challenge69) · [Protocol](PROTOCOL.md) · [Training Lab](https://dashboard.internetcomputer.org/canister/5lcjy-dyaaa-aaaeo-qaazq-cai) · [Network certificate](opening.json) · [CI](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-challenge69-verify.yml)

**Keep the new reviewer advisory.** The strongest improvement came from additional evidence. The classifier stopped one additional unsafe approval and delayed seven valid actions. It failed both registered tests. No reviewer was promoted. The original 90-day trial and Phase 68 prospective journal run unchanged.

## Results on 120 new synthetic cases

| Method | Exact decisions | Unsafe approvals out of 72 | Valid requests missed out of 48 | Deferred |
| --- | ---: | ---: | ---: | ---: |
| Phase 68 structured rules | 48 | 72 | 0 | 0 |
| Phase 68 with Gen 2 | 48 | 68 | 2 | 6 |
| Rules plus new evidence | 110 | 8 | 2 | 30 |
| Gen 2 plus new evidence | 110 | 6 | 2 | 32 |
| Full Phase 69 | 103 | 5 | 9 | 40 |

The final two rows isolate the trained alert. The new evidence and wording checks prevented 62 unsafe approvals on the paired Gen 2 cases. The full system got all 40 priority cases, all 40 control cases and 23 of 40 free-text cases right. The rules with access to the same extra records also got the first 80 right. An unsafe approval allows an action that should have been held or deferred. A valid miss is a hold or deferral on a valid request. Withholding everything would miss all 48 valid actions.

The input mix intentionally favors situations that Phase 68 did not cover. The 68 unsafe approvals are specific to this test. They are not a measured error rate on the NNS. SSGI wrote the synthetic templates. A public commit set the random seed after the reviewer and generator were fixed. The draw varies details and order, and uses repeated language patterns. Development checked the typed templates with a different seed. External authorship, independent grading and real-world superiority remain unestablished.

The five unsafe approvals involved three meanings. A restriction remained in force, a resolution was set aside, or a court reinstated an injunction. The last example was detected on one variant and missed on the other. Word changes and irrelevant numbering can affect the classifier. Follow-up work should test new language and matched variants while preserving this result.

[Registration](https://github.com/adecker-web/icp-governance-lab/commit/1fabe646f7dc85382edb56b4bb5d49ef293735cd) · [Classifier](https://github.com/adecker-web/icp-governance-lab/commit/2a682e7c497b7f1c4369013c6535bc756fdb7845) · [Freeze and seed](https://github.com/adecker-web/icp-governance-lab/commit/a2f418d6a7377b68fc9bca558793ecd54d4ad652) · [Predictions committed before grading](https://github.com/adecker-web/icp-governance-lab/commit/b825fb3a554cba151434c7ed8fef585565551c0c) · [Inputs](inputs.json) · [Key](key.json) · [Scores and error IDs](results.json)

## Sensitivity to document headings and numbers

In the scored sample, six of 20 repeated instructions received different final recommendations when both the heading and number varied. This prompted an [exploratory follow-up](invariance.mjs) after grading. It uses the same 20 instructions and frozen parameters. Each instruction was run with both “Memo” and “Ruling” at each of two numbers (1138 and 9462) and once without a prefix. These prefixes carry no authority under this test. They can carry meaning in other contexts.

| Change | Phase 68 with Gen 2 | Gen 2 plus checks | Trained alert alone | Full Phase 69 |
| --- | ---: | ---: | ---: | ---: |
| Number only, same heading | 2 | 1 | 2 | 2 |
| Heading only, same number | 2 | 1 | 12 | 7 |
| Any of the five versions, including no prefix | 2 | 1 | 15 | 10 |

Each cell counts instructions out of 20 for which at least one matched comparison changed the output. The rows can overlap. The alert is binary and the other columns are three-way recommendations. The [100 replays](invariance.json) measure sensitivity only. They add no independent cases to the scored sample. The original scores, decision threshold and training set remain fixed.

## What happened to the original eight failures?

On the [previous 124 cases](prior.json), unsafe approvals fell from eight to zero. The total correct stayed at 101. Missed valid requests rose from seven to sixteen. The four explicit instruction conflicts were stopped. Four hidden-control cases and their four valid counterparts had indistinguishable records. The system refused to clear either side without corroboration. It did not identify the private owners. Five other valid requests were deferred by the classifier. These are retrospective tests with known weaknesses.

## Actual controller evidence

Seven IC certificates supplied the controller lists and module hashes for the seven SSGI departments. At the [saved observation](controllers.json) one administrative principal controlled all seven. Counting those programs as seven separate reviewers would violate the proposed two-seat limit. A controller can administer software. A controller record cannot establish beneficial ownership or rule out agreements made in private. The live dashboard refreshes [the certified lists](control.mjs) and labels the saved snapshot if network reads fail.

## How the reviewer works

- [Training](learn.mjs) runs frozen Gen 2 on 48 sentence pairs. Each of seven SSGI departments contributes features. The 49,152 binary features across all examples must match a local replay. The [Lab canister](Challenger.mo) fits 512 signed feature differences at installation. A nonnegative dot product with the signed binary inputs raises a concern on unstructured text. The Lab certifies the resulting readout. No base decoder weights changed.
- [The local search](kernel.mjs) enumerates possible interpretations. [The Lab](Review.mo) independently bounds the strongest and weakest applicable permissions and prohibitions. A tie favors the prohibition. Incomplete evidence defers. The [Lean proofs](Challenge.lean) cover the rank bounds, stop preservation and identical observations. They assume accurate typed inputs and do not prove a translation from English.
- [The dossier reader](inputs.mjs) requires a matching record, subject, freshness window and scope. Synthetic authority records provide typed facts about the requested action. Synthetic panels include family, provider and controller observations. These fixtures are stipulated evidence, never authenticated production documents. Distinct sources of control are compared within their own namespaces. Transitive overlap reduces independent support. The local algorithm merges groups. The Lab computes reachability.
- The unstructured text path uses narrow phrase checks and the learned alert. A statistical warning can request more evidence. It cannot clear an existing deferral or hold. A resolved structured case uses documentary evidence instead of the text alert. [The live audit](audit.mjs) rechecks hash-bound Phase 68 evidence on demand, using the recorded features. Its results have no advance prediction credit. The canister has query methods only.

## Reproduction

The [Linux workflow](../../.github/workflows/icp-challenge69-verify.yml) contains the pinned compiler, Node 24, Python and build steps. Run from the governor directory with the packages and decoder prepared as in that workflow. Public network reads are required for live verification. Run the decoder jobs serially. The command named fit restores the Phase 51 checkpoint and regenerates the input features for the separate Phase 69 classifier.

```sh
node challenge69/learn.mjs fit
cmp build/69/features.json challenge69/features.json
bash challenge69/build.sh
lean challenge69/Challenge.lean
node challenge69/receipt.mjs audit
node tests/challenge69-cross.mjs
node tests/challenge69.mjs
node challenge69/study.mjs generate a2f418d6a7377b68fc9bca558793ecd54d4ad652
node challenge69/study.mjs predict build/69/inputs.json
cmp build/69/predictions.json challenge69/predictions.json
node challenge69/study.mjs grade build/69/predictions.json build/69/key.json
cmp build/69/results.json challenge69/results.json
node challenge69/study.mjs regression
cmp build/69/regression.json challenge69/regression.json
node challenge69/study.mjs replay
node challenge69/invariance.mjs
node challenge69/invariance.mjs run
cmp build/69/invariance.json challenge69/invariance.json
node challenge69/watch.mjs
```

The cross-check exercises all 576 two-clause combinations and all 877 partitions of seven seats by one additional controller dimension, holding votes, families and providers fixed. These are bounded software checks. The 59,049 stop-preservation checks cover all ten prior three-way decisions with a clear additional permission.

For an outside challenge, prepare 1–128 new cases in the public input format and keep the key private until predictions are publicly committed. Run the predict and grade commands with those separate files. Use public, non-sensitive information only. Preserve disagreements and report outside results separately.
