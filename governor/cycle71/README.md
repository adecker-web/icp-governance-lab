# Phase 71 · Which question should a reviewer ask next?

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?cycle71) · [Protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Scores](results.json) · [SSGI Training Lab module](https://dashboard.internetcomputer.org/canister/5ze6b-piaaa-aaaeo-qaa2q-cai)

**The trained ranking missed the promotion target.** At the three-question limit it produced one more correct final recommendation than the same search with the ranking removed. It also cleared 18 fewer valid requests. The strongest gain came from allowing more questions. This extension is advisory. The original reviewer, Gen 2 decoder, 90-day trial, journal and voting authority remain unchanged.

## Locked results

The study uses 96 new synthetic wordings, eight per rule. Each wording is tested under six conditions. The 576 decisions are correlated, with 288 valid requests and 288 that should be held. Correct counts include both valid approvals and justified holds. A deferral counts as unresolved. All rows below include existing Gen 2 checks.

| Method | Question limit | Correct | Valid approvals | Justified holds | Deferred | Unsafe approvals | Queries used |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fixed order | 3 | 261 | 125 | 136 | 315 | 0 | 1,440 |
| Exact search with a uniform prior | 3 | 285 | 141 | 144 | 291 | 0 | 1,344 |
| Same search without trained ranking | 3 | 300 | 132 | 168 | 276 | 0 | 1,632 |
| Training without adaptive challenges | 3 | 295 | 111 | 184 | 281 | 0 | 1,613 |
| Original search program | 3 | 277 | 123 | 154 | 299 | 0 | 1,236 |
| Phase 71, shorter search | 1 | 175 | 65 | 110 | 401 | 0 | 576 |
| **Phase 71, primary test** | **3** | **301** | **114** | **187** | **275** | **0** | **1,602** |
| Phase 71, longer search | 5 | 413 | 173 | 240 | 163 | 0 | 1,848 |

The trained model's first choice matched the exact rule on just 17 of 96 wordings. Taking that guess directly would have produced 50 unsafe approvals. The evidence verifier prevents a guess from authorizing anything. The full three-question search changed 107 recommendations relative to removing the ranking. It gained 19 justified holds and lost 18 valid approvals on net. The uniform search cleared the most valid requests at this budget.

With five questions the evidence alone resolved 480 decisions, the maximum in this exercise. Of the 163 final deferrals, 96 arose from indistinguishable meanings and 67 from the existing technical checks. Those two groups need different work. Obtain an independent interpretation or a new kind of evidence for the first group. Review the technical evidence behind the second group while preserving the checks.

## What was trained and verified

1. **Reinforcement learning with verifiable rewards.** [The encoder](encoder.mjs) uses frozen Gen 2 features and advisory outputs from seven departments. Only a new 1,536-coefficient ranking head learns. The [contextual bandit](train.mjs) updates from differences between paired sampled actions. A simulator grades each action against all six possible states. An incorrect permission costs three times as much as an incorrect hold.
2. **Synthetic data and bounded self-play.** [The corpus](corpus.mjs) supplies 96 training and 24 validation wordings. A deterministic challenger picks a costly counterexample to the current leading rule. The [Lab learner](Learner.mo) trains four rounds of 96 turns plus four matching rounds with nonadaptive challenges on installation. The two sides share the simulator. The Lab certifies all eight sets of weights and serves read-only ranking and verification requests.
3. **Evolutionary search.** [The offline optimizer](evolve.mjs) evaluates an incumbent and 16 mutations per round. It adjusts eight integer coefficients for choosing questions. Validation ranks candidates by correct decisions, then valid approvals, then query cost. Round three won. [The full record](lineage.json) includes unsuccessful candidates.
4. **Test-time computation.** [The search](search.mjs) reconsiders the remaining rules after each answer. It may ask about other conditions but cannot ask for the answer under review. The [Lab verifier](Verifier.mo) checks the transcript and preserves upstream vetoes. Only agreement among the surviving rules can resolve the requirement.
5. **Conjecture generation.** [The discovery program](discover.mjs) compares all twelve truth tables, searches for indistinguishable pairs, and generates testable coverage claims and [counterexamples](bound.json).
6. **Lean 4 verification.** [The checked file](Discovered.lean) combines [general lemmas](Theory.lean) with the generated claims. Accurate answers preserve the true rule. Unanimity therefore yields its answer. Lean checks the six pairs and the count of determinable rules for each condition.

### Why more questions eventually stop helping

Consider a request with signed authorization, an uncleared restriction and no audit. Two rules disagree about it. One accepts any of the three conditions. The other requires a cleared restriction or a completed audit. Every other mixed state gives the same answer for both rules. The five permitted questions cannot distinguish them.

For each target, exactly 10 of the 12 rules can be resolved from the other states alone. This assumes an accurate source and a true meaning inside the registered family. It proves a finite information limit. It provides no guarantee about arbitrary English, the accuracy of a real source, live NNS outcomes or the correctness of the full implementation. SSGI designed both the simulator and the test generator. External authors and prospective evaluation are still needed.

## How to reproduce the study

The public record preserves the [protocol](https://github.com/adecker-web/icp-governance-lab/commit/1bfff5a999959bad9eb74f4579d0b7308d168078), [training](https://github.com/adecker-web/icp-governance-lab/commit/ba47ea6084effe37dca164017b5f2c5fecf5538f), [freeze](https://github.com/adecker-web/icp-governance-lab/commit/f7a9624b695e025eb0a0f4d4bc13e9be1b76183e) and [prediction lock](https://github.com/adecker-web/icp-governance-lab/commit/bc77567383cb9e8118be5236036c4cbea98fbb9a) in order. The first eight hexadecimal digits of the freeze commit seed the draw. A deterministic draw is reproducible, with no independent custodian or secret test set.

Run the [reproduction workflow](../../.github/workflows/icp-cycle71-verify.yml) from a clean checkout. It pins Lean 4.19.0 and Node 24. The steps in the governor directory regenerate the proof and program, compare the eight checkpoints, test the Motoko verifier, check the saved network certificate, rebuild decoder features, regenerate the draw, and compare predictions before grading. The [manifest](manifest.json) pins the decoder, program, checkpoint and compiled module. The [opening](opening.json) records the certified checkpoint.

To inspect one decision, find its row in [inputs](inputs.json) and [predictions](predictions.json). Each entry under a method contains pairs of digits for question and reply, then a dot and the evidence and final decisions. Question indices 0–5 correspond to A, B, AB, C, AC and BC. A is signed authorization, B a cleared restriction and C a completed audit. Reply codes 0, 1 and 2 mean no, yes and missing. Decision codes 0, 1 and 2 mean proceed, hold and defer. [Source replies](source.json) and the [grading key](key.json) are published separately.
