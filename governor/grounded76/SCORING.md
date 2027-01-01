# Frozen design

The [registered protocol](PROTOCOL.md) governs the decision. Nothing in this test can authorize an NNS operation.

## Inputs and independence

The [normalizer](../equivalence74/features.mjs) masks identifiers, numbers, revisions and links. All other inputs to the decoder are the same constants for every title. The [encoder](encode.mjs) processes distinct titles in sorted order. Labels, metadata and proposal IDs never enter the model. Reference IDs are used to link evidence. The fixed source index includes the names of all candidates, never a signal telling the reader which candidate was submitted.

The [grouping code](family.mjs) computes transitive components across the 234 earlier normalized titles and the test titles without labels. The prefix uses the first three words after dropping the fixed filler and placeholder list. The Jaccard rule uses all normalized words, including placeholders. The primary group takes the earliest ID of each new component. Every other distinct new title belongs either to a component linked to development or to an already represented new family. The first occurrence of each unfamiliar title forms the distinct group. Later copies go to the repeat group. All occurrences of a previously familiar title go to the familiar group. Empty titles only count toward overall and empty scores. Operations not seen in training are a subset of the primary group.

## Source and training

The [source extractor](sources.py) verifies Git blobs at the pinned revision. It reads 79 schema operations, 65 Rust dispatch arms and 71 selected field references across 22 actions. A field reference means the identifier occurs in the implementation. It cannot show that the proposal supplied that field. Missing Rust handlers have no implementation evidence. A shared field such as rewardable nodes cannot uniquely determine an operation.

[Development](development.mjs) checks the archived decoder vectors and uses the 118 original records and all 99 directly verified feedback records. Of the latter, 81 were mistakes. Every record is available to the similarity search. For training, keep one exercise per family and operation, preferring a verified mistake. This gives 105 exercises, including 22 error exercises. Exclude all same-family records from each exercise's retrieval index. Only the keyword rule from the text controls participates in model features. No answer is inserted at test time.

The [canister](Learner.mo) fits the [same averaged perceptron algorithm](../retrieval75/Rank.mo) from scratch using new features and training data. Twelve passes train a 30-weight reader. Its last four inputs capture similarities from the frozen decoder. The [other fits](train.mjs) drop Rust evidence, drop the extra feedback and its examples, or remove Gen 2 features. The version without Rust retains schema operation names. The feature design used development feedback. Its replay is diagnostic.

## Decisions and checks

The [retriever](evidence.mjs) builds nine candidates using the prior examples, field and handler matches, keyword choices, Motion and a fixed weighted score. Fixed rules use the strongest example, schema, Rust match and keyword features. They select exact matches first and unique complete field matches next. The hybrid prefers exact examples and sole complete multiword fields. For shared fields it accepts a matching keyword choice. It also accepts the fixed decision when a supported Rust match agrees or a specific non-Motion keyword rule agrees. Otherwise it uses the trained ordering. The other eight candidates retain their learned order. The unassisted learned choice is scored separately. The historical Phase 75 control uses its frozen parameters and reference titles. Missing results and abstentions count as wrong.

The [predictor](predict.mjs) carries forward every Phase 75 evidence request. It adds a request for unsupported sources, disagreement with either the raw learned choice or fixed method, multiple fully matched fields across operations, or a learned score gap below 300,000. The source check requires a matching revision, file, Git blob, operation, symbol and line range. It checks consistency with the pinned index. Live payloads need separate verification. An earlier hold always takes precedence. All historical cases are scored even if evidence is requested.

The [grader](grade.mjs) checks the complete ID partition, name hashes, grouping, ranking, score differences and request accounting. Wins count cases where Phase 76 alone was correct in the pair. Ties include both wrong. Each exact gain is the combined score minus the comparison score. The test is descriptive. No statistical independence or autonomous decision authority is assumed.
