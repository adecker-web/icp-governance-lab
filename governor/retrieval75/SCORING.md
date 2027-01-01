# Phase 75 scoring freeze

The [protocol](PROTOCOL.md) defines the population and the success criteria. The old Phase 74 results informed this design. Only the new windows count as the later evaluation. A result on the earlier 30 titles is development feedback.

## Inputs and evidence

Normalize titles with the unchanged Phase 74 function. Phase 74 supplied 88 original distinct training titles and 30 new ones, including 16 misses. Development has 34 labeled operations. The June 26 governance schema supplies 77 public operation names after dropping the private action, generic function wrapper and unspecified enum. The names are case-converted from the schema. The line numbers and tags are retained in the [catalog](catalog.json). A historical match is evidence about language alone.

For every operation compute word, word pair, character and action-name similarities. Retrieve the highest matching prior examples. The lexical shortlist starts with the nearest-word label, best schema match and Motion, then fills nine places in descending order of the fixed combined score. That combination takes the stronger of the schema and historical example scores plus 30% of the weaker. The decoder never chooses the shortlist. Use the same shortlist in the comparison without Gen 2. Ties go to the first item in deterministic order.

## Learning

Fit an averaged structured perceptron on title and candidate pairs. The 30 features include four similarities or indicators from the frozen Gen 2 decoder and seven Lab departments. The decoder contributes both centered hidden-vector proximity and agreement of the department responses. This is a learned ranking layer on frozen representations. The base decoder receives no weight updates.

For each of 118 development titles retrieve neighbors without that title. For every third example with another example of the same class, make a second exercise withholding the entire class. That adds 35 exercises. Fitting compares the correct candidate with eight high-scoring alternatives, inserting the correct candidate during fitting only. Test scoring never inserts a correct answer. Record shortlist and top-three coverage to distinguish retrieval failures from ranking errors.

Train for 12 passes with a margin of 192 on integer features from 0 to 16. Give a prior miss up to three updates per exercise instead of one. The no-Gen-2 fit zeros the last four weights. The equal-weight fit gets one update per exercise. The initial fit and its retrieval index use the original 88 titles only. All use the same feature design, which was refined with development feedback. The initial comparison isolates the contribution of extra examples within that design.

## Scoring and requests

Compare the ranking with the frozen Phase 74 network, the three separate fits and seven deterministic baselines. The majority uses all development labels. The other text baselines use the 118 unique examples where applicable. The exact method abstains on unfamiliar titles. Count only the first occurrence of each new normalized title on the primary measure. A subgroup has maximum raw word-set Jaccard below 0.8 to all development titles. A target absent from the 34 development classes is unfamiliar, even when present in the schema.

Request independent evidence when any condition holds.

- The leading operation has no historical example.
- The closest development title has raw word-set Jaccard below 0.4.
- The leading operation disagrees with both nearest words and fixed combined retrieval.
- The top two readout scores differ by less than 500,000 in the summed integer weights.

These are fixed heuristics. Scores are uncalibrated. Retain the top prediction for grading even when evidence is requested. No request still requires every original check. A request can add a deferral, never override a hold. Nothing here sends a governance action.

Each prediction records the public ID and text hash, operation indices, example pointers, score gap, reason codes, its nine-candidate shortlist and row-major feature bytes. The label order is the catalog order. Minus one means abstention. For each baseline, wins count primary cases where only the new ranker in the pair was correct. Losses count the reverse. The public historical API carries both fields, so the downloader separates the titles and targets mechanically. The predictor reads only the titles and the grader opens targets after publication.
