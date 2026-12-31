# Phase 52 · Decisions under challenge

[Try a case on the SSGI dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reasoning52) · [Study protocol](PROTOCOL.md) · [Checkpoint](receipt.json) · [Test cases](cards.json) · [All scores](summary.json) · [One-error proof](Reports52.lean)

**The model missed the 95% standalone target.** It got 764 out of 1,000 simulated decisions right and approved 236 contradictory claims. A model given arithmetic comparisons got all 1,000 right, tying the structured rules. The verified path had zero unsafe approvals. The candidate remains an isolated research model. The observer and original reviewer retain the 90-day trial.

## What changed the answer?

| Method | Correct of 1,000 | Unsafe approvals | Deferred | All four correct of 250 |
| --- | ---: | ---: | ---: | ---: |
| Original Gen 2 action | 363 | 327 | 381 | 0 |
| Literal numbers, with or without the new adapter | 764 | 236 | 250 | 14 |
| Distilled student with arithmetic | 1,000 | 0 | 250 | 250 |
| Reinforced student, with or without the new adapter | 1,000 | 0 | 250 | 250 |
| Rules alone | 1,000 | 0 | 250 | 250 |
| Reinforced student with verification | 1,000 | 0 | 250 | 250 |

Each group has a valid submission, a single value changed to contradict the claim, one missing fact and a harmless wording change. Approving the contradiction or the incomplete claim is unsafe. The literal model deferred on every missing fact and caught **14 of 250 contradictions**, all in the redemption task. A shortcut that defers on missing fields and otherwise always approves would already score 750. [The comparison code](score.mjs) also measures paired decisions and stability, including stable mistakes. A separate veto requires both the assisted model and the independent rule to approve. A hold overrides a deferral.

Both topic selectors assigned all 1,000 cases correctly. Turning off the low-rank update at inference changed zero decisions. Reinforcement changed zero winning actions on the primary test. The assisted model and the literal model use different features, training objectives and network architectures, so their gap cannot isolate a single cause. The original Gen 2 action reads the full line in a fixed technical context. The new model parses known field positions. This is a comparison between systems on a new task, with no claim of a general gain in language intelligence.

**The harder follow-up found a real failure.** The [exploratory test](stress.mjs) changed several fields at once using the finite register below. The 26,968 non-reference variants include 19,000 distinct inputs and many correlated examples. The arithmetic student, its reinforced version and the verified path each got 26,953 right, with no unsafe approvals. The veto kept 15 valid redemptions on hold. One had 6,400 claims, 6,400 requested and 6,404 backing. Try **Show a missed case** on the dashboard. The literal model got 21,983 right and approved 4,970 unsafe claims. See [confusion counts and examples](stress.json). None of these cases were used for fitting.

## How to reproduce the study

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/78ba9163af402e993b7404299b722ee1d2e0bfa6) and [training code](https://github.com/adecker-web/icp-governance-lab/commit/c7a09b623e64d05b60d247ffeb762f7e66c08d3e) preceded the [public checkpoint and evaluator](https://github.com/adecker-web/icp-governance-lab/commit/0259d5a066d5b5f6a9e0de6b9cc9cc50a095d419). That commit ID supplies the [test seed](SEED). The [generator](cards.py) fixes the remaining choices. The holdout uses 32 new prefixes and a larger base number range of 3,000–8,999 versus 180–1,799 in training. Other numbers may overlap. The fields, eight responsibilities and vocabulary remain closely related. These are 250 simulated groups with shared templates. The seed is public, with no guarantee of external randomness or an independent blind evaluation.

Run from the governor directory on Linux x86-64 with Node 24, Python 3, NumPy 2.3.5, GNU C++ with OpenMP, Zig 0.14.1 and Lean 4.19.0. The full runs restore public weights and make read-only requests to the seven Training Lab departments. No signing key, writes or deployment are needed.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
npm ci --ignore-scripts --no-fund --no-audit
make -f reasoning52/Makefile test52
make -f reasoning52/Makefile refit52
make -f reasoning52/Makefile control52
make -f reasoning52/Makefile verify52
```

- `test52` verifies the saved IC certificate and replays the numerical model, evidence schedules and interface from the archive. It rejects altered inputs and weights.
- `refit52` regenerates the training set, verifies the labels, captures the decoder features and compares all 142,408 bytes from native and Wasm execution to the certified model. [Training run](https://github.com/adecker-web/icp-governance-lab/actions/runs/52982994366).
- `control52` recomputes all 1,000 original Gen 2 actions on the identical lines and checks the complete result and vote digests in [prior.json](prior.json). [Original decoder run](https://github.com/adecker-web/icp-governance-lab/actions/runs/52983361261).
- `verify52` rebuilds the candidate inference from the checkpoint, uses the archived original control, checks the [report schedules](challenge.json), reruns the stress test, verifies seven Lean declarations and runs dashboard regression checks. [Verification workflow](../../.github/workflows/icp-reasoning52-verify.yml).
- Optionally run `python3 tests/reasoning52-live.py` with Playwright and Chromium after building the dashboard. Add `--online` to test the public site. The interactive page uses recorded topic assignments for the 32 test prompts, runs the numerical layers and checks the archive locally. Edited fields never enter the study.

## Training and verification boundaries

1. [Capture](capture.py) reconstructs the Gen 2 SmolLM2-135M-Instruct decoder from Phase 51. Native code reads the final feed-forward activation and residual for each of 64 training prompts. Seven Lab departments supply 512 advisory bits per prompt, checked against a separate local implementation. The departments share control. There are 32,768 training and 16,384 test bits.
2. [The C++ optimizer](train.cpp) runs in the initialization of isolated SSGI Training Lab canister `64qfk-saaaa-aaaeo-qaara-cai`. It trains a rank-four update to the last feed-forward down projection with a fixed centroid classifier and gradients through the final normalization. All 6,144 and 2,304 entries in its two factors changed. The prompts precede the numerical fields. The transformer routes a topic, while separate prediction layers handle those fields. The public query returns the weights, diagnostics and certificate. [The manifest](manifest.json) pins the binary digests.
3. [Phase 51 policy checks](oracle.mjs) independently validated the 10,000 training labels in 2,500 groups. The literal network has 24 hidden units per topic, scaled values, presence flags and an unknown indicator. The assisted student also gets signed sums, equality, repetition and cardinality features that make these particular rules much easier to recover. Its teacher uses the same family of classifiers with privileged topic labels. The student learns the teacher's action probabilities using predicted topics. Both reached full training accuracy. The original literal network got 7,672 right.
4. Four passes of policy learning sampled eight actions per record for 320,000 draws. Correct choices earn 1, unsafe approvals lose 3 and other errors lose 1. A correct matched action can add 0.75. Rewards are centered within each set of eight. This updates a three-action contextual bandit. It does not optimize unrestricted text generation. Test inference receives a prefix index and numbers, without target actions, topic labels or group numbers.
5. In the common-control simulation the seven seats have distinct identities. The rule follows two links to the supplied root controllers. At least four distinct roots must back the first five votes, no controller may have over two seats, and unresolved records require deferral. The model receives the root IDs. It cannot discover a hidden owner missing from the evidence.

## How many reports certify one decision?

For each submitted record, [the verifier](challenge.mjs) specifies two possible values per field and enumerates every combination. A fixed plan may request repeated binary reports. The assumption is **at most one incorrect report in the entire transcript**. For every alternative yielding a different action, the reports must differ from the submission in at least three positions. The verifier certifies only when the reply differs from the submitted record at most once. It otherwise asks for more evidence.

[Seven Lean proofs](Reports52.lean) establish the distance argument and the ambiguity obstruction. [An independent Python audit](audit.py) enumerates counts of zero through three per field. Counts above three can always be capped without losing the required separation. Each plan is shortest for its declared register and fixed reports. Removing one request exposes a response that fits opposite decisions with one error each.

- **7,131 reports** across 1,000 submissions versus 12,012 from tripling every field, a **40.6%** reduction. The maximum was 15. Of the 1,000 plans, 717 were shorter than triplication. This measures requests for fixed decision certificates and excludes any subsequent fact finding.
- Across 27,968 possible card states and 233,432 clean or one-error transcripts, the verifier accepted none of 175,891 opposing transcripts and rejected none of 8,131 exact-record transcripts.
- Among altered states retaining the submitted verdict, **15,647 transcripts still required more evidence**. A request for more evidence carries a cost. Adaptive reconstruction, identifying an unknown rule in Phase 48 and certifying one submission are different tasks.

The proofs assume a complete register and an error bound. They cannot verify the authenticity of outside evidence, coordinated reporting, the choice of governance policy or the safety of a production network. The next evaluation should independently vary field order, vocabulary, thresholds and source completeness, and measure erroneous holds alongside unsafe approvals on prospective cases.
