# Which payments can follow each other?

[Interactive lab](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?proof44) · [Method](README.md) · [Frozen predictions](proposal.json) · [Counterexamples](record.json)

A safe book and valid individual payments are assumed. A blocked reward or spending limit increase leaves the book alone. Each row links to a Lean theorem about the proposed staking exit. Click a rejected first guess to see its disproof.

The direct Lean transition agreed with the search on 9,180 small examples. Lean checked 35 exact rules and 133 competing rules failed with concrete counterexamples.

“Different IDs” requires distinct ticket numbers. “Combined funds” requires the sum to fit the second claim’s balance. “Spending limit” requires that sum to fit the unspent budget. Each extra condition applies only where the proved rule lists it.

## Held out · 12 pairs

| First proposal | Correct | Too weak | Too strict | Total attempts |
| --- | ---: | ---: | ---: | ---: |
| Fixed order | 4 | 8 | 0 | 22 |
| Most common rule first | 6 | 2 | 4 | 20 |
| Model first | 7 | 0 | 5 | 17 |

| Ordered pair | Model’s first proposal | Proved condition | Model attempts | Fixed attempts | Examples |
| --- | --- | --- | ---: | ---: | ---: |
| Principal → nICP | Correct | [Different IDs](Evaluation.lean#L56) | 1 | 2 | 196 |
| Old maturity → Old maturity | Correct | [Different IDs + Combined funds](Evaluation.lean#L91) | 1 | 3 | 52 |
| Old maturity → Service bill | [Different IDs + Spending limit](Evaluation.lean#L168) | [Different IDs](Evaluation.lean#L126) | 2 | 2 | 700 |
| nICP → Principal | [Different IDs + Combined funds](Evaluation.lean#L217) | [Different IDs](Evaluation.lean#L189) | 2 | 2 | 196 |
| nICP → cICP | [Different IDs + Combined funds](Evaluation.lean#L252) | [Different IDs](Evaluation.lean#L224) | 2 | 2 | 196 |
| cICP → cICP | Correct | [Different IDs + Combined funds](Evaluation.lean#L259) | 1 | 3 | 52 |
| cICP → Service bill | [Different IDs + Spending limit](Evaluation.lean#L336) | [Different IDs](Evaluation.lean#L294) | 2 | 2 | 700 |
| Service bill → Old maturity | Correct | [Different IDs](Evaluation.lean#L357) | 1 | 2 | 700 |
| Voting reward → Principal | Correct | [No extra condition](Evaluation.lean#L425) | 1 | 1 | 56 |
| Voting reward → nICP | [Combined funds](Evaluation.lean#L411) | [No extra condition](Evaluation.lean#L392) | 2 | 1 | 56 |
| Limit increase → cICP | Correct | [No extra condition](Evaluation.lean#L458) | 1 | 1 | 56 |
| Limit increase → Service bill | Correct | [No extra condition](Evaluation.lean#L491) | 1 | 1 | 200 |

## Training · 23 pairs

| First proposal | Correct | Too weak | Too strict | Total attempts |
| --- | ---: | ---: | ---: | ---: |
| Fixed order | 6 | 17 | 0 | 44 |
| Most common rule first | 14 | 3 | 6 | 36 |
| Model first | 21 | 0 | 2 | 25 |

| Ordered pair | Model’s first proposal | Proved condition | Model attempts | Fixed attempts | Examples |
| --- | --- | --- | ---: | ---: | ---: |
| Principal → Principal | Correct | [Different IDs + Combined funds](Training.lean#L56) | 1 | 3 | 52 |
| Principal → Old maturity | Correct | [Different IDs](Training.lean#L91) | 1 | 2 | 196 |
| Principal → cICP | Correct | [Different IDs](Training.lean#L126) | 1 | 2 | 196 |
| Principal → Service bill | Correct | [Different IDs](Training.lean#L161) | 1 | 2 | 700 |
| Old maturity → Principal | Correct | [Different IDs](Training.lean#L224) | 1 | 2 | 196 |
| Old maturity → nICP | Correct | [Different IDs](Training.lean#L259) | 1 | 2 | 196 |
| Old maturity → cICP | Correct | [Different IDs](Training.lean#L294) | 1 | 2 | 196 |
| nICP → Old maturity | Correct | [Different IDs](Training.lean#L329) | 1 | 2 | 196 |
| nICP → nICP | Correct | [Different IDs + Combined funds](Training.lean#L364) | 1 | 3 | 52 |
| nICP → Service bill | Correct | [Different IDs](Training.lean#L399) | 1 | 2 | 700 |
| cICP → Principal | Correct | [Different IDs](Training.lean#L462) | 1 | 2 | 196 |
| cICP → Old maturity | Correct | [Different IDs](Training.lean#L497) | 1 | 2 | 196 |
| cICP → nICP | [Different IDs + Combined funds](Training.lean#L560) | [Different IDs](Training.lean#L532) | 2 | 2 | 196 |
| Service bill → Principal | Correct | [Different IDs](Training.lean#L567) | 1 | 2 | 700 |
| Service bill → nICP | Correct | [Different IDs](Training.lean#L602) | 1 | 2 | 700 |
| Service bill → cICP | Correct | [Different IDs](Training.lean#L637) | 1 | 2 | 700 |
| Service bill → Service bill | Correct | [Different IDs + Combined funds + Spending limit](Training.lean#L672) | 1 | 4 | 172 |
| Voting reward → Old maturity | Correct | [No extra condition](Training.lean#L735) | 1 | 1 | 56 |
| Voting reward → cICP | Correct | [No extra condition](Training.lean#L768) | 1 | 1 | 56 |
| Voting reward → Service bill | [Spending limit](Training.lean#L834) | [No extra condition](Training.lean#L801) | 2 | 1 | 200 |
| Limit increase → Principal | Correct | [No extra condition](Training.lean#L862) | 1 | 1 | 56 |
| Limit increase → Old maturity | Correct | [No extra condition](Training.lean#L895) | 1 | 1 | 56 |
| Limit increase → nICP | Correct | [No extra condition](Training.lean#L928) | 1 | 1 | 56 |

Attempts count candidate conditions examined until the proved answer. The comparison starting with the most common training rule uses fixed order for the rest. This is a descriptive extension of the first-guess baseline. No elapsed time or general reasoning gain is inferred.
