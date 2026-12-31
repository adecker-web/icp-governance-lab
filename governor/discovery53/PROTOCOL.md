# Phase 53 · Can a model learn a new ledger rule from examples?

This isolated study leaves the public 90-day trial, reviewers, earlier checkpoints and all voting and payment paths unchanged. Only an advisory Training Lab checkpoint and the existing dashboard are in scope.

## Commitments before fitting

A scenario has an unknown integer change for each unit of four measured quantities. The result is the sum of each change times its quantity, without an intercept. Coefficients range from −4 through 4. A probe changes each quantity by −1, 0 or 1, with one exact integer result. One entire result among the six may be arbitrary. This is a synthetic accounting problem with a specified rule family, trusted probe identities and trusted proposal fields. It does not describe current NNS policy.

The fixed design below was selected by a search for well-conditioned matrices with every four rows independent. The two contributions to test are learned coefficient recovery and the worst-case number of reports.

| Probe | Receipts | Refunds | Service | Retired |
| --- | ---: | ---: | ---: | ---: |
| A | 1 | −1 | 1 | 1 |
| B | 1 | 1 | −1 | 1 |
| C | 1 | 1 | 0 | 1 |
| D | 1 | 1 | 1 | −1 |
| E | 1 | −1 | −1 | −1 |
| F | 0 | 1 | −1 | −1 |

- Train on 12,288 episodes drawn from rules with at least one zero coefficient. Hold out **all 4,096 rules** with four nonzero coefficients, including every permutation and sign choice. The rules and design are public. There is no claim that the formula class or the experiment design was learned.
- Fit a full linear readout and six masked readouts on clean example results. Learn a forward map from coefficients to reports. Use reconstruction error on the five included reports to choose a masked readout before rounding. No enumeration, exact solver, query verdicts or held-out coefficients may select a learned formula. Compare the full readout, masked model and independent exact recovery. The learned weights may depend on the fixed probe layout.
- Train a new language component on the Phase 52 branch of the Gen 2 decoder to read equality, ceiling and floor instructions. Use seven SSGI Lab departments, a fresh low-rank update and a control without that update. The language model reads the instruction. A schema parser reads named numeric fields. A learned numerical module infers the four coefficients. Exact integer execution applies a proposed formula. Report component scores and evaluate the combined path separately from verification.
- Freeze and publish the model, generator and evaluation code on main before deriving the test seed from that commit. Generate four report conditions per held-out rule, covering clean, one-unit, plausible alternate and larger errors. Test a valid claim, an invalid claim past the boundary by one, an incomplete form and a harmless rephrasing with reordered fields. Use new instruction strings, two held-out serialization formats, distracting notes and larger proposal amounts. Score all 65,536 related decisions, as well as exact recovery out of 16,384 sets of reports. Compare with a simple missing-field shortcut. Report unsafe approvals, correct complete groups and unnecessary deferrals. The goal is at least 95% correct combined decisions before verification and zero unsafe approvals after verification.
- The verifier receives an independent authoritative comparator. Require agreement with the exact formula and the mandate before a positive decision. Show how lack of a trusted mandate, unsupported inputs or ambiguous evidence can prevent approval. Also stress two faulty reports outside the guarantee. Never tune on these results or promote the model to the trial.
- Check the six-report claim separately. Examine every four-row subset and every permitted three-probe prefix, including repeated questions. Test whether an adaptive rule with five probes can always distinguish two laws with one erroneous response. Publish the precise assumptions, formal arguments and independently executable finite checks. Use a direct twelve-report control that checks four unit changes three times each. This is a different task from Phase 52's certification of a submitted verdict.

The data are generated, the departments share infrastructure and the instructions share a small vocabulary. This study cannot establish safe autonomous governance, unrestricted scientific discovery, a new result in mathematics or better economic outcomes.
