# Phase 72 · From English to a verifiable requirement

[Try the rule explorer](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?logic72) · [Protocol](PROTOCOL.md) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/5qhv5-zaaaa-aaaeo-qaa3a-cai) · [Checked proofs](Checked.lean) · [Locked outputs](predictions.json) · [Scores](results.json)

**“Proceed only if the audit is complete” makes an audit necessary.** A missing audit rules out proceeding. A completed audit still leaves two possibilities. Changing “only if” to “if” reverses the implication. The dashboard lets you try both statements, change facts and inspect all eight possible situations.

The internal test passed. **Checking the examples alone achieved the same translation accuracy as the combined approach.** This trial establishes no added neural benefit or readiness to approve real proposals. Gen 2, the original reviewer, trial, proposal journal and voting authority are unchanged. The new Lab module exposes queries only.

## What the measurements mean

The [internal draw](inputs.json) contains 96 synthetic texts. On the 48 wordings expressing the twelve previous rule types, the Phase 71 classifier's first guess got 9 exact. The new interpreter recovered all 48. This compares interpretation before asking for evidence. Phase 71's question strategy was designed for a different task. The comparison cannot isolate the value of training.

| Method | Exact rules of 78 | Exceptions identified of 18 | Unsafe approvals | Valid requests missed of 246 |
|---|---:|---:|---:|---:|
| Three fixed terms | 5 | 6 | 0 | 228 |
| Classifier with no example check | 20 | 18 | 86 | 104 |
| Check examples with no classifier | 78 | 18 | 0 | 19 |
| Classifier with example checks | 78 | 18 | 0 | 19 |

An exact translation agrees with the reference on both possible actions at every complete assignment. The 18 exceptions comprise six ambiguities, six contradictions and six unfamiliar expressions. The interpreter stopped on each. The classifier alone identified 6 of 12 [unfamiliar terms](terms.json) in a separate diagnostic. They have no authority in the interpreter.

- Before technical review the combined method matched all 2,592 answers on 96 texts with each of the 27 combinations of true, false and unknown. It requested a relevant fact in 714. The rest were already resolved or required clarification of the rule itself.
- In the 768 complete scenarios, 246 required proceeding, 282 required holding and 240 required deferral. After the original Gen 2 checks, the combined method recommended proceeding in 227, holding in 282 and deferring in 259. The raw and technical Gen 2 checks deferred the same 19 otherwise valid requests. The final decisions matched 749 of 768, including required deferrals.
- The texts share a deliberately small grammar, stipulated terms, and an SSGI-authored generator. The fact combinations reuse each text. These counts cannot be treated as independent observations of general English comprehension.

## A separate test on externally written NNS titles

The [fetcher](fetch.py) retrieves proposal IDs 139601 through 139700 from the [public IC Dashboard API](https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset=6078) and keeps the registered IDs even as the API offset moves. Six private neuron-management entries were excluded. A development window around ID 141778 provided examples of title syntax. The test window was first fetched in this phase after the [freeze](freeze.json). Historical exposure of other models to related text or templates cannot be ruled out.

The [title reader](titles.mjs) sees a title only. It asserts exact canister and Wasm identifiers for a supported upgrade, or typed constraints on counts and prefixes when the author abbreviates a target or revision. The [structured fields](payloads.json) used for scoring are extracted separately. The [records](predictions.json) retain proposal IDs, title digests and predictions. Raw ballots, submitter identities and full payloads are excluded.

| Requested action | Claims | Matching all stated fields |
|---|---:|---:|
| Update subnet replicas | 56 | 56 |
| Update API boundary nodes | 20 | 20 |
| Upgrade a canister | 3 | 3 |
| Elect a revision | 2 | 2 |
| **All claims** | **81** | **81** |

Thirteen of 94 titles were unresolved. These include five upgrades, two boundary updates and six outside the recognized record types. Repetition matters. Only 71 titles were distinct and 62 distinct titles yielded matching claims. The reader uses fixed patterns. This is evidence about action extraction on a separate historical sample. A prefix cannot establish a unique ID. No complete proposal, execution safety, policy intent or live governance outcome was verified by this test.

## How to audit a decision

1. **Learn terms.** [The encoder](features.mjs) reuses frozen Gen 2 features and the seven departments. [Training](training.json) supplies three one-fact observations for each of 36 phrases. Each phrase represents one of A, B, C or its negation. The [Lab](Logic.mo) updates a 768-coefficient classifier over four passes. On a failed observation it subtracts the example from the guessed class and adds it to the unique consistent class. The four passes made 33, 29, 23 and 19 updates. The final uncorrected fit was 22 of 36 training terms.
2. **Verify a term.** [The interpreter](grammar.mjs) tries the trained guess first and tests it against all three observations. The six possible literals have distinct signatures. The [model](model.json) and [certificate](opening.json) bind the examples and all four checkpoints. Missing glossary entries stop translation. The formula checker accepts references to these terms and bounded Boolean operations.
3. **Preserve both directions.** P means proceed, A means signed authorization, B a cleared restriction and C a completed audit. Each clause defines where P must hold and where P may hold. The lower sets combine by union and the upper sets by intersection. A lower bit outside the upper set identifies a contradiction. A mixed ungrouped conjunction and disjunction with distinct readings returns a distinguishing assignment. Unknown facts prompt a question chosen to minimize the total number of further fact questions under equally weighted completions.
4. **Check the proof boundary.** [Lean](Theory.lean) proves conjunction of constraints and the rule for consistent completions. The [generator](proof.mjs) adds 248 obligations covering 36 unique meanings, 104 failed hypotheses, 96 parsed variants and 12 explicit witnesses. It checks both possible actions under every assignment against a direct logical rendering. These theorems assume the parsed terms and facts are correct. They do not prove that the parser captured an author's intent or that the whole implementation is correct.
5. **Preserve earlier vetoes.** The [Motoko implementation](Interpreter.mo) trains on installation and evaluates compiled rules independently of the browser. The simulation supplies the original checks. The interactive explorer isolates the English rule and sends only the compiled rule, selected facts and a neutral test vector when requested. Its result cannot authorize an action.

## Reproduction

The public order is [protocol](https://github.com/adecker-web/icp-governance-lab/commit/53a42472f3378187a6187712e17c116909cc28e1), [training](https://github.com/adecker-web/icp-governance-lab/commit/c2b993a5744ee4e83ba9edbadf6e01557de01440), [freeze](https://github.com/adecker-web/icp-governance-lab/commit/fbfc2babfc5406d993f4cca96181057d80021488) and [predictions before scoring](https://github.com/adecker-web/icp-governance-lab/commit/1d1fa539017e118b673d7643cb9b628796e798f2). The revision seed determines the draw. The generator and deterministic labels are public. No external blind custodian is implied.

Follow the [reproduction workflow](../../.github/workflows/icp-logic72-verify.yml) from a clean checkout. It rebuilds the model, compares native and WebAssembly output, checks network certificates, fetches the title sample again, reproduces all predictions, checks Lean proofs and compares scores. A future change in the public API or source records can cause a mismatch. Preserve this release in that case.

The next useful test is an independent set of complete governance clauses, with expected meanings annotated separately by reviewers, novel synonyms, exceptions and evidence of what triggered each technical deferral. Keep the safeguards until that evidence is available.
