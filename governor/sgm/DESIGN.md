# Phase 21 · SSGI Governance Model v1

One SSGI reviewer evaluates proposed increases in the Standard Engine rollout share. The experiment is advisory. Neither component has a ballot, deployment, funding or protocol management method. Keep the existing studies and reporting dates intact. The public review canister is the reviewer identity. Only it can send work to its private inference worker. SSGI controls both.

## Rules fixed before fitting

- Fit a new three-token output layer on the existing frozen SmolLM2-135M-Instruct decoder. Use 216 synthetic examples and a disjoint set of 72 synthetic checks. Use no historical outcome or live proposal for training. Classify the risk area, suggest a check and recommend Proceed, Hold or Defer. Evaluate the raw model separately from the enforced recommendation.
- Use one release-note excerpt, current and proposed shares, earlier subnet executions and failures, six pairs of compatibility limits, and measured test results. Reuse the trial's data collectors. Exclude their forecasts, model votes, political support, subsequent events and panel recommendations from the review. Compare to the other policies only after recording the result.
- Hold on a tighter known limit, a new total export limit, a prior subnet failure for that release or a failed mandatory test. Missing required evidence or a model abstention prevents approval. Never substitute a rule-only approval for a failed model run. Record abstentions, disagreements and unsupported cases separately.
- Check the requested versions, registry state and open NNS proposal. Record a single IC-certified recommendation per proposal before the decision. Include the exact inference inputs, model and policy identifiers, measurements, timing and instructions. Allow independent local replay. Never re-run a successful decision to change its verdict.
- Keep synthetic checks, on-chain startup examples, 58 historical stages and forward observations separate. Compare on matched cases with the automated checks and the Phase 20 panel. Report missed reversals, holds without reversal, deferrals and distinct incidents. Use seven-day follow-up and the existing 14 cutoffs. Avoid treating rejections as successful upgrades or prior cases as new discoveries.
- The public code and verification tools are an invitation to replicate the work. The reviewer has no assigned NNS role. Its independence is decision-level. It shares an owner, infrastructure and evidence with earlier SSGI studies.

## Safety amendment after the first evaluation

The frozen adapter matched 57 of 72 action labels. It recommended proceeding on six synthetic holds. The original rule stopped four. The other two described a known unresolved regression in plain text, with no corresponding structured failure. See held-out cases 47 and 59 in the [test inputs](holdout.tsv) and [frozen predictions](outputs.json).

Before deploying the reviewer we added a conservative phrase check for explicit unresolved regression warnings. The model weights are unchanged. This check can misread negations, quotations or a fix and can miss paraphrases. An untrusted note can cause a hold, never an approval. Report the frozen model, original policy and amended policy separately. Any improvement from this change on the 72 cases is retrospective. New evidence is needed to evaluate it.
