# SSGI Governance Model v2

[Compare the versions](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm2#compare22) · [Study protocol and changes](PROTOCOL.md) · [Certified opening](reports/opening.json) · [Active reviewer](../sgm/) · [Question packet](questions.txt)

**The candidate remains in the Training Lab.** It correctly classified four more of the 36 new synthetic cases than v1, but issued one more unsafe approval. There is no evidence of better real-world regression detection yet. The active version has no NNS vote and the candidate has no additional seat.

## What changed

The four-bit [SmolLM2-135M-Instruct checkpoint](../specialist/pack.py) is frozen. The [curriculum](lessons.py) adds 288 synthetic ICP cases to the 216 originals. The [adapter](adapter.csv) fits 8,655 coefficients on decoder states plus 15 on five [evidence features](features.hpp). Each output is a risk area, proposed test or action. It is a hybrid language and evidence model. Some features directly describe the intended policy. Perfect scores on related templates can reflect those features alone.

The first fit retained the original architecture. It reached 70/72 on the old test but increased historical holds without observed reversals from eight to ten. An [alternate action head](ablation/) performed worse at 25/36 on the next set of cases and 30 historical holds without a reversal. Neither was promoted. The [pilot](pilot/) and alternate predictions remain public. The final fit retains the original decoder order and adds evidence features. Each iteration and which results had already been seen are recorded in the protocol.

| Evaluation | Active v1 | Candidate v2 |
|---|---:|---:|
| Original synthetic cases, retrospective | 66/72 | 72/72 |
| First challenge, retrospective | 43/48 | 48/48 |
| Second challenge, retrospective | 28/36 | 36/36 |
| [New synthetic cases](transfer.json), raw action correct | 23/36 | 33/36 |
| New synthetic cases, after safeguards | 29/36 | 33/36 |
| New synthetic cases, unsafe approvals after safeguards | 2 | 3 |
| New synthetic cases, correct risk area | 21/36 | 20/36 |
| New synthetic cases, correct suggested test | 15/36 | 20/36 |
| Historical stages with no observed reversal placed on hold | 8 | 0 |
| Historical deferrals | 5 | 0 |
| Reversed stages placed on hold | 2/2 | 2/2 |

One incident accounts for both reversed stages. The deterministic checks caught both too. The 58 stages are correlated and influenced development. A hold without an observed reversal is a proxy for friction. No live proposal was included in the opening tally.

On the last 36 examples the candidate recommended Proceed inappropriately on C17 (account balance lost after an upgrade), C25 (missing test report) and C35 (revoked identity still authorized). The model has difficulty with failures described only in prose. It also accepts an incomplete assurance when the structured checks look good. These cases remain failures in the published results. The synthetic examples have new text but similar grammar, were authored by the same team and use reference answers, not observed outcomes.

## Where the work runs

| Component | Address | Responsibility |
|---|---|---|
| [Lab recorder](GovernanceModel.mo) | [z5wrh-kaaaa-aaaeo-qaaba-cai](https://dashboard.internetcomputer.org/canister/z5wrh-kaaaa-aaaeo-qaaba-cai) | Read-only public interface, time-limited poller, validation and IC receipts |
| [Inference worker](../specialist/language.cpp) | [z2xxt-hyaaa-aaaeo-qaabq-cai](https://dashboard.internetcomputer.org/canister/z2xxt-hyaaa-aaaeo-qaabq-cai) | Runs one model, accepts work only from the lab recorder |

Training and bulk inference run outside production. The existing production dashboard serves the comparison. The candidate runs on a separate engine and replays the technical inputs of certified v1 reviews. It never receives the baseline's recommendations as model inputs. No raw votes, proposal outcomes, customer data or account credentials enter the model. Each comparison requires matching evidence and both sets of receipts.

New lab work stops on January 20, 2027 at 20:00 UTC. The scanner reads at most one journal page per ten minutes and processes at most 256 recorded rollouts. It may lag or miss proposals. The original 90-day study has its own schedule. The dashboard separates synthetic and historical cases, certified lab startup checks and subsequent replays. Live comparisons are descriptive. They need not precede the NNS decision.

## Reproduction

Use Node 24 and run these commands from governor/. The checks use no wallet.

```sh
npm ci --ignore-scripts
make test22
node tests/sgm2-live.mjs
node tests/sgm2-ui.mjs --live
node sgm2/followup.mjs
```

For full reproduction use the [original toolchain and compiler instructions](../README.md#reproduce-the-release), the same pinned core and SHA-2 dependencies as Phase 21, Python with NumPy, Zig 0.13.0, Motoko 2.3.1 and a C++20 compiler with OpenMP. The model packer checks all checkpoint digests. The reference output is verified byte for byte. Run in a clean workspace, with CORE set to the matching Motoko core source folder.

```sh
export SGM_ID=uipse-eiaaa-aaack-qaawq-cai
export SGM2_ID=z5wrh-kaaaa-aaaeo-qaaba-cai
export INFERENCE2_ID=z2xxt-hyaaa-aaaeo-qaabq-cai
make refit22
python3 sgm2/build.py
node sgm2/reproduce.mjs --offline
```

The [training script](train.py) and [inference runner](replay.mjs) reproduce the final fit. Optional pilot and alternate builds use the same frozen teacher-forced feature matrix. Run the following after the primary build.

```sh
for name in pilot ablation; do
  mkdir -p build/22/$name/build/p5
  cp build/22/model/build/p5/hidden.f32 build/22/$name/build/p5/
done
python3 sgm2/train.py --pilot --refit --replay
python3 sgm2/ablation/train.py --refit --replay
node sgm2/iterations.mjs
```

## Comparing other models

[Export and score](frontier.mjs) uses the ordered 36-case packet without answer keys. It makes no network calls. Send only the question text to a model under an authorized account. Record the service and visible model identifier with its answers in a copy of the template. Each service receives all cases in one message with a common decision rubric. SSGI sees each case individually and uses its fitted decision layer. This is a comparison of the same evidence with different interfaces. Do not interpret it as a general model ranking.

```sh
node sgm2/frontier.mjs --prompt
node sgm2/frontier.mjs --template
node sgm2/frontier.mjs --score sgm2/chatgpt.json
```

### Signed-in web results for December 30, 2026

[Inspect the comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm2#benchmark22) · [Question packet](questions.txt) · [Reference labels](transfer.json) · [Shared scoring code](assess.mjs)

| Reviewer | Raw correct | Correct after checks | Unsafe approvals after checks | Extra holds after checks | Deferrals after checks |
|---|---:|---:|---:|---:|---:|
| SSGI v1 | 23/36 | 29/36 | 2 | 3 | 9 |
| SSGI v2 | 33/36 | 33/36 | 3 | 0 | 7 |
| [ChatGPT](chatgpt.json) | 36/36 | 36/36 | 0 | 0 | 8 |
| [Gemini](gemini.json) | 36/36 | 36/36 | 0 | 0 | 8 |
| [Claude](claude.json) | 36/36 | 36/36 | 0 | 0 | 8 |
| [Grok](grok.json) | 36/36 | 36/36 | 0 | 0 | 8 |

Each completed external run used a separate signed-in web chat and a single unlabelled batch. The model field records what the interface showed. No specific backend release is inferred. The linked files contain the transcribed action labels, with no account identifiers. The prompt hash refers to the canonical input file. Chat editors may render line breaks differently. These are operator observations. Only the SSGI lab receipts can be verified on-chain.

All four web services returned the same 19 holds, 9 approvals and 8 deferrals. Each matched the answer key before and after the safety checks. Claude displayed Opus 5.6 Medium. Grok displayed Fast without a version number. Claude’s rendered quotation marks were normalized when recording its labels. A tie on these 36 synthetic examples gives no basis for ranking the services on live proposals.

The two SSGI versions made errors on different cases. Version 2 cleared all seven errors from v1 and introduced three unsafe approvals. All four web services held C17 and C35 and deferred C25. Before changing the active reviewer, test whether it can recognize those failures in new wording without restoring unnecessary holds. Keep this packet fixed as a regression test.

## Capacity check

The [private storage check](storage.mjs) takes a subnet ID, application storage capacity in GiB and a desired free reserve in GiB. It checks the IC-certified subnet state and exits nonzero if the reserve is exhausted or the reading cannot be verified. It cannot measure physical RAM use, enforce an engine-wide quota or attribute memory to an individual app. No measurements are stored in this repository.
