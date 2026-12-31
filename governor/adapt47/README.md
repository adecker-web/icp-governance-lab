# Phase 47 · How many questions reveal a rule change?

[Interactive test](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adapt47) · [Recorded protocol](https://github.com/adecker-web/icp-governance-lab/commit/3e3b6b15f1aeb83b6a96a21b2dd065f8393728d8) · [Machine-readable evidence](results.json) · [Verification runs](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-adapt47-verify.yml)

The SSGI proposal asks seven reviewers to check a release. We studied how to tell when a simulated reviewer has changed its acceptance rule. We also tested whether a learner can recover a replacement using only binary decisions. No live policy, ballot, payment or observer changes in this experiment.

## Results

| Task | Result | Evidence |
|---|---|---|
| Detect a change from the Phase 46 rule | Eight checks catch all 17,835 alternatives. Every set of seven misses at least one. | [Sufficiency and lower bound](Watch.lean) |
| Detect with eight uniform random profiles | Mean 5,123.09 changes detected (28.7%). Range 798–14,204 across 256 samples. | [Sampling code](experiment.py) and all 256 counts in [results.json](results.json) |
| Recover any of 17,836 targets from scratch | 12–15 answers. The worst case of 15 is optimal. | [Tree size bound](Limits.lean), [strategy and exact recovery](Optimal.lean), [concrete questions](Rosters.lean) |
| Monitor, then recover on the first mismatch | 8 distinct questions when unchanged and 13–22 when changed, with cached answers | [Complete distribution](results.json) under `combined` |
| Require four different owners among those voting yes | All eight fixed probes miss this example. A second roster with the same counts exposes it. | [Collision, hold and preservation theorems](Authority.lean) |

A count of 15 applies to identification alone. Monitoring and identification are two different tasks. The combined experiment stops monitoring at the first disagreement and counts a repeated profile once in the same stationary run. The more conservative `investigate` procedure always asks the full eight plus one ownership control before deciding whether to recover. It is separate from that timing experiment. We make no optimality claim for the combined schedule.

| Recovery questions | 12 | 13 | 14 | 15 |
|---|---:|---:|---:|---:|
| Hidden rules | 148 | 1,992 | 7,920 | 7,776 |

All targets have equal weight. The results describe this exact finite class under truthful, stationary yes/no answers. They give no estimate of frequencies in live governance. These targets are a designed benchmark. The tree construction was explored before the protocol was published. Phase 46 studied one target and asked an even-split strategy to identify it in 14 queries. The new result covers every target, including ones that require 15.

## What was proved

The [panel definition](../curriculum46/Panel.lean) measures evidence, mandatory checks, seats outside the largest provider, seats outside the largest owner, total model families, yes votes and families voting yes. A candidate accepts when each count reaches its lower bound. The [current proposal](../../MISSION.md) uses `[1,1,5,5,4,5,3]`. These are proposed research rules. They do not describe the NNS voting algorithm.

The first two thresholds are binary. Each concentration threshold ranges from 0 to 6. For the last three, let `f` be total families, `y` approvals and `g` supporting families. The 91 triples have `1 ≤ f ≤ 7`, `0 ≤ y ≤ 7`, `0 ≤ g ≤ min(f,y)`, `f − g ≤ 7 − y` and `g = 0` exactly when `y = 0`. This gives 2 × 2 × 7 × 7 × 91 = 17,836 canonical rules. Lean works over the explicit [list of triples and queries](Plans.lean). Python and JavaScript independently enumerate it.

1. **Monitor.** Ask about the current threshold vector and seven neighbors that fall short by one in exactly one field. Matching the positive and seven negative answers forces equality with the current rule. The lower bound uses eight particular alternatives. Each question can distinguish the current rule from at most one of those eight. This also constrains an adaptive monitor on its unchanged path.
2. **Identify.** [The search](strategy.py) recursively splits remaining possibilities, pruning branches that exceed their remaining binary capacity. It holds unrelated counts at their maximum. Two flags take two queries, the two concentration limits take at most six and the triple takes at most seven. Lean checks the emitted trees, the upper cost, every candidate's recovery, and the lower bound for binary trees. Fourteen answers have only 16,384 possible transcripts. [The roster proofs](Rosters.lean) verify 112 distinct question profiles, including a seven-seat witness for every possible internal query on either branch.
3. **Check authority.** The simulator requires a matching, authorized, newer specification and no contradiction or weakening of safeguards. The Lean gate models the reference as an optional index into the finite class. A successful gate implies every panel allowed by the candidate also meets the old policy. A separate theorem composes exact recovery with the earlier safe-book payment result. The software assumes authorization and ownership data are supplied accurately. It does not authenticate a signer, establish beneficial ownership or authorize changes to ICP.
4. **Try to break the assumptions.** Keep all seven features equal. Five yes votes come from owners A,A,B,B,C on one panel and A,A,B,C,D on another. Both pass the old policy. Any deterministic function of those features must return the same decision for both. A hypothetical four-owner minimum requires different decisions, so it cannot be represented. The extra check catches this witness. Other unseen requirements can still escape it.

## Independent challenge

Before running, record your intended decision rule privately. Keep it fixed during the run. For a blinded test give the learner only yes/no answers. An independent party can publish a commitment before the run and reveal the original, the salt and the complete transcript afterwards.

From `governor/` with Python 3.12, run `python3 adapt47/challenge.py`. Each line contains a question number and a panel. Each seat is `[provider,owner,family,yes]`. Respond on standard input with `true` to accept the panel or `false` to reject it. The tool prints a candidate and a SHA-256 digest of the ordered panel/answer pairs, using the compact JSON encoding with one final newline. Save the actual exchanges for replication. The tool never sends data over the network or approves a rule.

Run `python3 adapt47/challenge.py --audit` to append the eight fixed questions and the extra ownership control after recovery. These nine additional answers count separately. A missing answer, malformed input or an observed disagreement with the candidate causes a hold. Consistent answers can still conceal a policy outside the class. Include a withheld test suite and report both missed discrepancies and unnecessary holds. The local challenge harness uses self-authored tests. External replication remains open.

## Reproduction

From `governor/` use Node 24, Python 3.12, NumPy 2.3.5 and Lean 4.19.0. The [workflow](../../.github/workflows/icp-adapt47-verify.yml) records the Lean distribution checksum. A full rebuild needs network access for public model files and read-only Training Lab queries.

```sh
npm ci --ignore-scripts --no-audit --no-fund
python3 -m pip install numpy==2.3.5
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
make test47
make verify47
```

- `test47` runs the Python negative controls, an independent JavaScript replay of every target, tamper tests and interactive page tests with the pinned evidence.
- `refit47` rebuilds the seven-department inputs, checks all 24,576 outputs against the frozen local calculation, replays 1,344 earlier payment decisions, regenerates questions and recompiles proofs. Generated data and Lean files must match the committed bytes. The Lean audit rejects proof placeholders, native evaluation shortcuts, warnings and unexpected axioms.
- `verify47` includes both targets, builds the dashboard and exercises the bundled Phase 47 and 46 pages and the trial interface. The browser validates the artifact digest and reconstructs the full target-by-target result digest. Lean compilation takes place in verification.
- [results.json](results.json) contains the eight monitors, decision trees, panels, histograms, outcomes, omission counts, random coverage and a digest of the 17,836 rows. Each row records the first disagreement (zero if unchanged), standalone recovery cost and combined distinct cost in lexicographic target order. The random seed is 470046. Each comparison draws eight different profiles without replacement.

The new learner is symbolic. The previous frozen decoder and classifier supply a separate regression check. The 512 advisory classifiers share infrastructure and do not constitute independent owners. This study does not establish an improvement in general language reasoning, readiness to replace staking or the legitimacy of any policy.

## Context

Identifying concepts from selected examples and balancing binary queries have a long history. See [Goldman and Kearns, On the Complexity of Teaching](https://doi.org/10.1006/jcss.1995.1003) and [Nowak, Noisy Generalized Binary Search](https://papers.nips.cc/paper_files/paper/2009/hash/556f391937dfd4398cbac35e050a2177-Abstract.html). The contribution here is an executable, machine-checked case study of these specific panel rules. Noise tolerance is outside its guarantees.
