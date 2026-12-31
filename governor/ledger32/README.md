# Phase 32 · Can AI spot a false burn?

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ledger32) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/yz36v-taaaa-aaaeo-qaaha-cai) · [Frozen test](https://github.com/adecker-web/icp-governance-lab/commit/c77970b8b53580d42f4840ca561240a01285d82a) · [Scores](summary.json) · [Signed run](receipt.json)

The goal is to end ICP governance staking at a verified handover and protect long-term holder value. A credible exit budget must distinguish transfers from burns, accrued maturity from minting and speculation from actual protocol receipts. **The direct neural verdict is unreliable. Use the arithmetic and keep decisions advisory.** No proposal, vote, asset movement or binding governance change occurred.

## Training and evaluation

The [preregistered protocol](PROTOCOL.md), parameters, cases, answers and decision rules were committed before evaluation. The frozen four-bit SmolLM2-135M-Instruct decoder produces both predictions in one pass. We fitted two separate linear readouts on its 576-dimensional states, leaving the base weights fixed. The first identifies the quantity before it sees the claimed value. The second attempts a verdict after seeing the figure and normalized receipt facts. Neither sees the submitter's field or the scoring key. The [training code](fit.py) centers each feature matrix, solves ridge regression with a penalty of 1% of the mean Gram diagonal and saves nine rows of 577 coefficients including intercepts in [weights.csv](weights.csv). Each stored integer represents a coefficient times ten million.

The 144 [training rows](train.json) use 84 distinct stems and evidence drawn only from the first 480 heights. Each of five quantities has 12 matched pairs. Another 24 examples ask for conclusions outside the ledger. The 40 [new cases](claims.json) cite 34 distinct in-range blocks, with one intentionally out-of-range reference. They exclude the entire fit interval and the 171 Phase 31 heights. The [key](key.json) covers 15 true, 16 invalid and nine inconclusive claims. Matched pairs and recurring blocks make examples dependent. A single project authored both splits. This challenge cannot estimate the error rate of a production governor.

| Reviewer | Right / 40 | False support | False rejection | Deferred | Both right / 15 pairs |
|---|---:|---:|---:|---:|---:|
| Direct LLM | 19 | 10 | 10 | 6 | 1 |
| LLM quantity + arithmetic | 36 | 0 | 4 | 7 | 13 |
| Submitted metric + arithmetic | 32 | 8 | 0 | 1 | 15 |
| Joint review | 36 | 0 | 0 | 13 | 13 |

False support includes accepting unsupported interpretations. False rejection includes rejecting a claim that should have been deferred. The LLM assigned the same direct verdict to both members of 11 pairs. The quantity readout got 36 of 40 right. Joint review required agreement with the submitted field, catching 14 of 16 invalid claims, supporting 13 of 15 true ones and deferring all nine inconclusive cases. It unnecessarily deferred L11–L12 and L21–L22. The first pair asked for gross issuance but the model selected fees. The second asked for fees but the model selected burn principal.

**Two separate regressions** reuse the original P22 and P24 text with added synthetic exhibits. The numeric checks rejected both. Joint review deferred the 52 ICP transfer in L41 because the model selected insufficient scope. It rejected the duplicate $350 allocation in L42. The $250 provider payment and $100 reviewer payment exhaust the budget. No currency conversion is assumed. Neither regression counts toward the 40 new cases.

## What is authenticated

[ICP ledger](https://dashboard.internetcomputer.org/canister/ryjl3-tyaaa-aaaaa-aaaba-cai) · [Network economics](https://docs.internetcomputer.org/concepts/network-economics/) · [Ledger interface](https://github.com/dfinity/ic/blob/master/rs/ledger_suite/icp/ledger.did) · [Wire schema](https://github.com/dfinity/ic/blob/master/rs/ledger_suite/icp/proto/ic_ledger/pb/v1/types.proto)

1. The [historical certificate](ledger-proof.json) binds the ledger canister's certified data to the last encoded block hash. We validate the IC signature against the SDK mainnet root. Historical replay intentionally allows an old timestamp. [Chain verification](ledger.mjs) fetches the encoded bytes again, compares SHA-256 hashes along all 1,365 internal parent links and checks the projection against [blocks.json](blocks.json). The absolute heights come from the API index and order. Only the tip hash is certified directly. The [second decoder](capture.mjs) uses the ledger's typed query to check heights, whole-second times, operations, amounts and fees. Both APIs read the same ledger. Future archive retrieval is supported but was not needed in this run.
2. The [worker](lab.cpp) consumes a fixed projection. It does not fetch ledger data or perform signature validation inside the decoder. Native training and evaluation use the public SSGI build process. The deployed worker runs the actual decoder, both readouts and exact integer checks on the SSGI Training Lab subnet. No answer key is compiled in. Its bounded timer stops at completion and its only public application method is a query. The worker has no signing power or governance authority.
3. A separate [verification](receipt.mjs) checks the Lab module hash, the signature covering its certified record and the independent [replay](replay.mjs). The 148 bytes contain 32 bytes for the ordered [input root](manifest.json), 32 for the ledger tip and 42 little-endian 16-bit results. Each nonzero result encodes one plus the route and four verdicts at bit offsets 0, 3, 5, 7 and 9. Zero means unfinished. Runtime telemetry, the test key, prose and economic scenarios are outside this record. Check the frozen source, rebuild the executable and compare hashes to audit the worker's interpretation of the inputs.
4. In offline mode the archived signatures and local inputs can be checked. Only a full retrieval validates every block against the historic tip. The dashboard distinguishes these states and never sends account information to the Lab. The projection contains no account identifiers, memos, approvals' allowances or credentials.

## Supply and holder impact

The 1,366 blocks at heights **41,215,000–41,216,365** contain 1,295 transfers, 25 approvals, 32 mints and 14 explicit burns. The signed change for this window is **179.12291481 minted − 277.14856186 explicitly burned − 0.13200000 in fees = −98.15764705 ICP**. The 312,066.62586546 ICP of transfer volume is excluded. Approvals move zero principal. Mint causes, buyer motives, agent sales, governance readiness and annual deflation cannot be inferred from these records.

The [holder comparison](economics.mjs) separately replays the [Phase 30 ledger](../revenue/) and checks its published digest. All 492 candidates fully end staking. The reference case assumes 49,000 agents paying $100 monthly, a $5 minimum monthly seller remainder per agent, and the same demand, fee and settlement rule in the staking comparison. These are assumptions. The study does not measure paying customers. Prices and conversion rates are inherited scenario inputs. The 12 scenarios produce 5,904 rows.

Among 250 funded reference plans, 97 reduce supply in year one and in all 20 years. Misclassifying operating payments as burns would falsely add 153 year-one passes. This diagnostic subtracts the same annual node and AI payments in ICP at the scenario conversion rate without changing any real cash flow. It never enters the ranking.

| Illustrative reference policy | Correct year-one change | With the false burn | Liquid at year 20 | Former staker at year 20 |
|---|---:|---:|---:|---:|
| $38 quote checks, retire surplus | +273,456 ICP | −13,002,551 ICP | 150.38% | 68.16% |
| $39 quote checks, retire surplus | −145,975 ICP | −13,421,982 ICP | 150.74% | 68.60% |
| $80 spending controls, retire surplus | −16,234,211 ICP | −28,913,356 ICP | 184.53% | 99.56% |

These are modeled claim ratios against matched continued staking at equal network value. The former-staker comparison includes lost awards. Only four reference exits clear funding, annual deflation, liquid parity and a 95% former-staker floor. None reaches full parity for both groups. A higher market valuation could change the outcome. Neither valuation nor speculative buying is guaranteed. Avoided future awards do not generate cash. A safe handover must preserve earned maturity, release principal, reconcile nICP and cICP separately and end new locks, extensions, stake-weighted votes and awards together. Independent control, limits on issuance and spending, recovery tests and NNS authorization remain open.

## Reproduce

From `governor/` use Node 24 and `npm ci --ignore-scripts`. The [workflow](../../.github/workflows/icp-ledger32-verify.yml) replays the pinned checks. Live checks require IC connectivity.

- `make test32` checks the splits, arithmetic, prior overlap, 42 archived decisions, tampering, UI states and 5,904 economic comparisons. The additional 13,660 exact and one-e8 perturbation checks are software tests only.
- `make verify32` checks the historical bytes, typed ledger response, live Lab result and live UI states.
- `make refit32` fits both heads, compares every parameter and native prediction, builds the worker, executes the actual Wasm under simulated timers and compares the certified payload. Use Linux x86-64 with SSE4.1, G++ and OpenMP, Python, NumPy, curl and Zig 0.13.0. The [checkpoint packer](../specialist/pack.py) pins the public upstream model revision and file hashes. See the [license](../specialist/Apache-2.0.txt) and [notice](../specialist/NOTICE). The repository includes source, compact learned weights and manifests. Rebuild the large binary locally.
- `node ledger32/report.mjs` writes the machine-readable summary plus claim, block and policy CSVs under `build/32/`.

### Review a new claim locally

After the native build, use a single certified height, integer e8s, and a short English quantity phrase. Choose `burn`, `mint`, `send`, `fee` or `net`. The optional `--recent` flag [fetches](recent.mjs) a recent suffix with a fresh certificate and validates its links. The default validates the frozen interval. An unknown height defers. This extension runs on your machine, does not send the claim text to ICP, and is outside the signed benchmark. The command trusts the native executable you built.

```sh
node ledger32/claim.mjs burn 34773142103 41215805 'The principal destroyed by burning tokens was'
node --input-type=module -e 'import {recent} from "./ledger32/recent.mjs"; console.log((await recent()).entries.slice(-5))'
```

Use `node ledger32/claim.mjs --recent fee AMOUNT HEIGHT 'The transaction fee paid is'` with a current entry. The reported quantity, route, direct verdict and exact arithmetic remain visible. The reviewer handles one structured quantity at a time. A fluent sentence can still mislead the classifier. It should never authorize a proposal.
