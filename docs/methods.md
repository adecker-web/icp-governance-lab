# Methods and reproducibility

## Model

The canister runs a miniature causal Transformer trained from scratch. At the last position, a scaled dot-product attention head reads two positions. There are learned token and position embeddings, Q, K, V and output projections, a scaled input residual, a leaky ReLU MLP with hidden dimension 2d and a residual, and an untied output projection. There is no normalization, dropout, bias, momentum or external pretrained model. Weight initialization is deterministic with seed 1701.

For language training, two vocabulary IDs predict a third ID. For outcome prediction, the positions instead hold pooled title and summary embeddings. Each field contains up to 24 distinct recognized tokens in first-seen order. Token vectors are summed and divided by the square root of their count. An empty field uses the unknown token. Only two reserved output logits are active for a ballot. The score is an uncalibrated historical adoption score. It is never submitted as a vote.

The dense parameters consist of four d by d attention matrices, two MLP matrices totaling 4d², two 1,024 by d vocabulary tables and a two-position table. No padding or optimizer state is counted. All layers participate in backpropagation. A given example touches only the corresponding embedding rows, and the ballot loss uses only two readout rows. Shared K and V accumulate both positions before changing a weight. Stochastic gradient descent consumes each old weight before the in-place update. Learning rates are 0.34/d and 0.20/d for language and outcome training, respectively. FP32 operations use contraction disabled. The small math routines are tested against the host math library.

## Dataset

The [Dashboard API](https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&include_topic=TOPIC_GOVERNANCE) snapshot was collected on December 30 UTC, still December 29 in New York. Only TOPIC_GOVERNANCE is included. The 962 unique proposals are ordered by creation timestamp and proposal ID.

* Exclude 9 statuses other than EXECUTED and REJECTED, including failed executions, and 8 cases with no ASCII word or number tokens.
* Use decisions known before 2026 UTC for training. Keep the earliest occurrence of each normalized title and summary pair, removing 232 duplicate training examples. Shuffle with a fixed seed. The remaining 605 include 290 approvals.
* Hold out all 108 eligible proposals filed in 2026. Among them, 25 were executed. No test input is an exact training input. Near-duplicate families and repeated proposers can still affect results. A sensitivity check retains only the first occurrence of each test feature pair.
* The vocabulary is built only from training titles and the first 256 summary words. ASCII words and digit runs are lowercased. The most frequent 1,021 tokens join three reserved entries. The simple tokenizer and bag of words lose long-range structure and penalize non-English text. Only text-derived IDs are in model features. No live vote signal, proposer identity field or proposal ID field is used as a feature. Text itself can contain names or IDs.
* Select up to 12 evenly spaced three-token windows per proposal across title and truncated summary. Train on 6,980 windows once, then four repeats of the same shuffled training decision order. There is no optimization against the 2026 test labels. We used a 0.5 classification cutoff. The interactive cutoff is exploratory only.
* The canister includes training labels and test input features. Held-out labels stay in the offline evaluator. All 108 scores are returned by forecast in millionths. evaluate takes held-out windows from the client and returns aggregate query metrics. The 1,293 test targets include 377 unknown tokens. After both training stages, the language task achieved 346 correct and loss 4.864 nats. A training-only add-one unigram baseline achieved 377 correct and loss 4.791. All of its hits were unknown tokens.
* The separate multinomial naive Bayes baseline uses the same pooled feature IDs as a bag of tokens, Laplace smoothing across 1,022 possible IDs and empirical class priors. Its high adoption recall comes with 33 false approvals. It is a comparator, not a governance policy.

The files in data are sufficient for the offline tests. To investigate a newer dataset, run these in a separate copy, since new dashboard pages will change the expected test counts and fingerprints.

```sh
python3 tools/fetch.py cache
python3 tools/prepare.py cache
python3 tools/renewal.py cache
```

For changed inputs, update the pinned counts and replay assertions explicitly. No raw private corpus, user mail or linked accounts are required.

## Canister builds

The live experiment used ICP CLI 1.11.0, Zig 0.13.0 targeting wasm32-freestanding, and two remote Cloud Engines. Final reporting uses single runs, with no claims of typical latency, statistical significance or independent certification. Read [ICP resource limits](https://docs.internetcomputer.org/references/resource-limits/) before testing.

* `make demo` builds a controller-only, width-limited viewer that deterministically retrains the small model in its init or post-upgrade hook. The hook uses the separate install/upgrade instruction budget. It checks the expected fingerprint and exposes the historical policy example through review. Reinstalling or upgrading replaces the experiment state. It does not schedule any jobs.
* `make trainer` builds the manual benchmark through width 5,632. `make wide` raises the ceiling to 8,256. Neither starts a training run. Both omit review. The Candid definitions are in builds/train.did. The default icp.yaml points to build/trainer.wasm, whichever build was last selected.
* The original live benchmark permitted a temporary authenticated runner to operate only this test in addition to its controllers. The release removes that runner and all deployment mappings. Rebuilds can vary slightly in instruction totals. Both final live viewers were verified with the runner disabled. No run bundles, production canister IDs or authentication material are required here.
* Memory is held in the Wasm heap between messages. There is no durable upgrade checkpoint. A larger reset can grow the heap, and shrinking the width does not return already allocated pages. Use a disposable isolated canister under your own control. The measured peak heap was about 2.07 GiB. A large update can affect other workloads on the same engine. Do not use production infrastructure. Deployment can incur charges. No command in make test or make wasm-test deploys anything.

The manual workflow requires your own canister with the trainer installed on the IC network. The driver signs updates with the controller identity named in LAB_IDENTITY. It never imports a key, manages an engine, submits a vote or deploys. Choose unused alphanumeric log tags. The driver appends to reports. A reset replaces the current model. Keep the training and scoring calls in order.

```sh
export LAB_IDENTITY='your-controller-identity'
export CANISTER_ID='your-own-test-canister-id'
python3 tools/live.py "$CANISTER_ID" myrun train 64
python3 tools/live.py "$CANISTER_ID" mywords lm-test
python3 tools/classify.py "$CANISTER_ID" public-proposal.json
python3 tools/live.py "$CANISTER_ID" myscale scale 256 1024
```

The local JSON for classify should contain title and summary. Only public text should be used. It sends word IDs to the specified canister. Typical calls return a JSON text value in Candid.

| API | Meaning |
| --- | --- |
| run(0, width, 0, 0) | Initialize or replace the model with deterministic weights |
| run(1, width, expected, count) | Train on up to count language examples |
| run(2, width, expected, count) | Train on up to count proposal labels |
| run(3, width, expected, 1) | Re-evaluate the first language example with no weight changes |
| status() | Most recent update record and temporary-runner state |
| forecast() | Query all test inputs for models up to width 256 |
| classify(blob) | Query one pair of pooled vocabulary fields |
| evaluate(blob) | Score up to 96 language triples at width up to 128 |
| seal() | Compatibility method for disabling the lab runner. Public builds have no runner and retain controller access. |
| review() | Demonstration build only. Checks two fixed historical tables and reports missing evidence. |

Expected is the number of language plus ballot updates already committed. Retry an interrupted training schedule with the resume option only after inspecting status. Batches end at a full example after roughly four billion work instructions or when count is reached. A single example may exceed that soft target. The replica enforces the hard message limit. The model architecture, loop unrolling, token count and compiler matter. The 8,204/8,205 result applies to the observed workload, with no assumption that every other implementation fails at the same point.

## Reading the evidence

The JSONL records are redacted CLI observations. Time fields and dates in the files are UTC. elapsed_s includes request, queueing, execution and response. time_ns is canister time, not an execution stopwatch. The instructions counter is sampled before serializing the final reply. work_instructions isolates computation. A fingerprint is a diagnostic sampled-weight checksum, not a security proof. The first-step loss and the repeat forward loss use the same example. Both are in millionths of a nat in raw records. The status record shows unchanged local model state.

* standard and nano hold the complete training runs and 108 historical scores each.
* standardlm holds the Standard model's held-out language evaluation.
* standardscale and nanoscale hold the five paired sizes. standardwide and standardedge contain the two larger widths on Standard. standardlimit records the rejected call.
* verifyStandard and verifyNano record final model replays, read-only review output and a repeat of all 108 predictions.
* tests/verify.py checks that every prediction matches the local replay within rounding tolerance. Test labels and voting preferences are never sent to a governance canister.

## Mandate and failure modes

The policy example uses only numeric entries in the two public motion tables. It checks per-rack allocations, totals, subnet counts and the non-SEV per-provider ceiling. For a non-DFINITY Gen1 provider, simultaneously assigning 36 rewarded nodes would use 36 of 38 possible non-SEV placements under the stated one-per-provider rule. This is conditional. Nodes can be spares. A provider's country is not necessarily a node's physical location. These tables alone cannot certify availability or decentralization.

Only independently established facts should satisfy the five evidence checks. The model cannot mark its own claims verified. This prototype does not verify evidence provenance. It leaves the fields unknown for the historical case. A policy that abstains on everything can look superficially safe, so any prospective evaluation must track coverage, false approvals, false rejections, selective abstention, manipulation resistance and measured outcomes against the status quo. Different operators should be able to reproduce each recommendation and challenge upgrades before activation.
