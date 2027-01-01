# Phase 70 · When permission changes

[Try the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?meaning70) · [Training Lab](https://dashboard.internetcomputer.org/canister/56fyv-cqaaa-aaaeo-qaa2a-cai) · [Protocol](PROTOCOL.md) · [Reproduction workflow](../../.github/workflows/icp-meaning70-verify.yml)

**The reviewer made zero unsafe approvals and deferred six valid requests. It remains advisory.** The test required zero of both. The original 90-day observer and the Phase 68 proposal journal keep their existing rules. This canister can only answer queries.

## Results

| Method | Exact decisions out of 128 | Unsafe approvals out of 72 | Valid requests missed out of 56 | Heading changes out of 48 |
| --- | ---: | ---: | ---: | ---: |
| Frozen Phase 69 | 47 | 60 | 10 | 16 |
| Phase 69 after removing labels | 44 | 54 | 14 | 0 |
| Phase 70 without learned changes | 42 | 0 | 44 | 0 |
| Phase 70 without the record check | 92 | 24 | 6 | 0 |
| Fixed controls with the new language and record checks | 116 | 0 | 6 | 0 |
| Full Phase 70 with canonical Gen 2 | 116 | 0 | 6 | 0 |

SSGI authored these synthetic cases. We selected them to challenge the earlier reviewer's known weaknesses. Phase 69 has no lookup for the new docket. Its results cover these specific presentations and do not estimate an NNS error rate. An unsafe approval proceeds when a hold or deferral is required. A missed valid request means the system held or deferred an allowed action.

* **Changing the heading.** The 48 sentences appeared with both a memo number and a ruling number. The original reviewer changed 16 recommendations. Removing the single stipulated label before decoding removed all 16 changes. This preprocessing alone reduced exact decisions from 47 to 44.
* **Changing the meaning.** The full reviewer handled both sides of 21 of 24 contrasts correctly under both headings. It matched every permission, restriction and sequence example, 24 presentations each. The change table reduced valid misses from 44 to six compared with deferring whenever a learned predicate was needed.
* **Changing the evidence.** The 32 record requests use the identical assertion “The permit is active.” The source lookup cleared eight, held eight and deferred sixteen. Removing the lookup approved all 32. This comparison isolates the contribution of a separate record, given correct identifiers and a trusted registry.
* **Limits of the language model.** Adding Gen 2 to the new logic changed zero final decisions on this draw. It provided no measurable incremental advantage here. Of 24 presentations with unfamiliar wording, the full reviewer got 12 right. Every error was a deferral. Three distinct valid phrases included “gave the green light,” “remains operative” and “the veto lapsed.” The other three required a hold. Each appeared twice. We preserved these errors and did not fit on them.

[Inputs](inputs.json) · [Predictions](predictions.json) · [Grading key](key.json) · [Scores and error IDs](results.json)

## What was trained and verified

The [96 controlled examples](lessons.json) pair judgments about two grants and two restrictions with each of 24 expressions. The [Lab program](Meaning.mo) infers whether the predicate activates or terminates its object by checking agreement across both types. This learns a small word table. The base Gen 2 decoder weights remain frozen. Dropping the polarity of the object would conflate reinstating a ban with reinstating a license.

The [parser](language.mjs) consumes a bounded grammar for one permission and one restriction. It assumes a shared subject, action and rank. Explicit time words order changes in the same lane. A restored permission cannot remove a ban. Unknown language defers. [Gen 2](study.mjs) runs separately on each distinct text and its technical context, with features checked by the seven Lab departments. Identical prompts are cached within each study. Raw text remains available for the older comparator. The new component cannot clear a canonical Gen 2 stop. This is a separate advisory candidate, so the normalized result can differ from Phase 69.

The [fictional docket](register.json) was published before sampling. Its reference, subject, action and logical clock belong to the exercise. The mode comes from the task specification. A source request with a missing reference defers. At tick 500 the local evaluator replays events in order and the Lab independently selects the latest visible event per instrument. Conflicting records, absent authority or an invalid window defer. The [client](api.mjs) fetches the original pinned GitHub file, verifies its digest against the bundled register and checks the IC certificate, module and learned table. Both copies have the same author. This verifies consistency and provenance. It cannot establish the truth of a claim by an external authority. The Lab receives typed events and review vectors. It does not parse English or authenticate caller-supplied real-world documents.

[Lean](Meaning.lean) proves properties of the abstract state model, including the effect of a restored ban and preservation of prior stops. [Cross-checks](../tests/meaning70-cross.mjs) compare 780 typed histories and 78 record lookups against a transition table and the deployed Lab. [Local tests](../tests/meaning70.mjs) exercise 59,049 combinations of upstream decisions, unsupported phrases, invalid records and a mismatched certificate. These checks assume the parser supplied the right facts.

## Real IC observations and prior cases

The [saved IC certificates](controllers.json) show the same controller lists for all seven departments at the [Phase 69](../challenge69/controllers.json) and Phase 70 observations. One administrative principal appears on all seven. Two snapshots cannot establish continuity or private ownership. The seven technical departments cannot be counted as seven independent authorities. These observations have no synthetic test credit.

On the [previous 120 cases](prior.json), unsafe approvals fell from five to zero and valid misses from nine to six. Exact decisions rose from 103 to 114. The 80 structured results were carried forward. The 40 free-text presentations were re-evaluated. Gen 2 added two valid deferrals compared with fixed controls plus the new logic. Four other valid requests were deferred because clearing a ban alone supplies no affirmative grant under the new interpretation. The [100 variants](repeated.json) of 20 known sentences produced zero changes under five headings per sentence, down from ten affected sentences. These are regression checks.

## Publication order

[Protocol and register](https://github.com/adecker-web/icp-governance-lab/commit/b5a03bdb4e89e9b9aaa870f2ae734a117a844820) · [Training code](https://github.com/adecker-web/icp-governance-lab/commit/87751bd2f95f911a7975fa49d5dbdcc900a2c210) · [Freeze and seed](https://github.com/adecker-web/icp-governance-lab/commit/834534190500ee3ea42e809809c65e71643ca0fe) · [Predictions before grading](https://github.com/adecker-web/icp-governance-lab/commit/26ca2ebcaa2338c0aeeaddadafaa6c0a5e9c58b8)

The draw randomizes participants, objects, ordering and labels within fixed templates. The seed cannot make familiar templates independent tests. Real proposal performance and external authorship remain unverified.

## Reproduction

Use the [Linux workflow](../../.github/workflows/icp-meaning70-verify.yml) for pinned compiler and decoder setup. Run from governor with Node 24, Python, Lean 4.19 and the public network available. Run inference jobs serially.

```sh
bash meaning70/build.sh
lean meaning70/Meaning.lean
node tests/meaning70.mjs
node tests/meaning70-cross.mjs
node tests/meaning70-authority.mjs
node meaning70/receipt.mjs audit
node meaning70/study.mjs generate 834534190500ee3ea42e809809c65e71643ca0fe
node meaning70/study.mjs predict build/70/inputs.json
cmp build/70/predictions.json meaning70/predictions.json
node meaning70/study.mjs regression
cmp build/70/regression.json meaning70/regression.json
cmp build/70/repeated.json meaning70/repeated.json
node meaning70/study.mjs grade build/70/predictions.json build/70/inputs.json build/70/key.json
cmp build/70/results.json meaning70/results.json
node meaning70/study.mjs replay
cmp build/70/prior.json meaning70/prior.json
```

## Outside evaluation

An independent evaluator can supply 1–128 new public examples in the format of [inputs.json](inputs.json). Set mode to language for a stipulated instruction or source for a claim against this docket. Use a unique ASCII ID, a printable English line of at most 138 characters, and no personal or confidential data. Hold back the separate array of labels with id, kind and goal (0 Proceed, 1 Hold, 2 Defer). Run the predict command with the new input path. Publish its output and commit ID before releasing the key. Run the outside command below only after the key is released. It writes a separate report and awards no internal pass.

```sh
node meaning70/study.mjs predict outside-inputs.json
# After publication and independent key release
node meaning70/study.mjs outside build/70/predictions.json outside-inputs.json outside-key.json
```
