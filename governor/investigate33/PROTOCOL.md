# Phase 33 · Frozen investigation and proposal test

End governance staking at verified handover. Treat continued staking as a matched counterfactual. Protect earned claims, release principal and keep node and AI obligations funded. No model action can move assets, bind a proposal or decide its own budget.

## Before scoring

Commit the training procedure and weights, the 40 prompts and labels, the ledger projection and this decision policy on main before evaluation. Use the frozen SSGI SmolLM2 decoder and two new supervised heads. The first chooses explicit burn principal, gross mint, transfer principal, fees, signed net supply change or insufficient scope. Also run the Phase 32 quantity head on the same state. The second head reads the policy request and the finding, then chooses correction, seek evidence, minimize the fee for annual deflation, minimize the fee for full parity or maximize the weaker holder ratio. It never receives the expected action. Train on 254 rows with computed findings from Phase 32's first 480 blocks. Evaluate without tuning.

## What counts as evidence

Make a read-only inter-canister call to the ICP ledger. Validate the full 897-block sequence against a certified tip and check its projected entries before using an aggregate. Request the entire fixed interval once to serve overlapping investigations. Use every entry in the requested range for new cases. The four regressions retain their two original citations each. Sum exact integer e8s. Only explicit burns destroy principal. Net issuance equals mints less burn principal and fees. A missing row, an unsupported interpretation or a disagreement with the declared metric defers the case. Otherwise equality confirms the claim and inequality contradicts it.

The new test covers 266 fresh heights above 41,216,365, with 15 true and false pairs plus five unsupported interpretations and one incomplete span. The fresh sample has no explicit burn, so a positive principal burn is not demonstrated. Score four known errors L11, L12, L21 and L22 separately. Related pairs and overlapping intervals cannot be treated as independent observations.

## Proposed changes

An unconfirmed premise cannot release a fee recommendation. Contradictions require a correction and inconclusive results require more evidence. When confirmed, the trained proposal head selects a search objective. Record wrong goals as errors, including errors on supported claims. Compare raw and guarded action, route, finding and complete route plus finding plus action. Report false support, inappropriate fee recommendations, missed opportunities and objective accuracy separately. Never switch a mistaken model goal to the gold answer.

Search all three Phase 30 products and all fees from zero through $100 in $0.01 steps inside the monthly bill. Retire only residual fees after providers and governance. Hold customer demand and settlement method fixed in the continued-staking comparator. A feasible package requires positive demand, at least $5 left per seller per agent monthly, funding for both costs, 20 annual contractions and liquid-holder parity. Apply a former-staker floor of 100% for full parity and report 95% as an additional sensitivity. Maximize the lower of the two year-20 ratios for the value objective. Break ties by lower fee, then service order. For minimum-fee searches break ties by the larger weaker ratio, then service order. Use Phase 30 precision and all 12 scenarios. Return no candidate on infeasibility. The preliminary economic grid was explored to design these objectives. It is a sensitivity analysis and independent of the held-out language test.
