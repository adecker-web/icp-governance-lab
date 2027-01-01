# Phase 80 · What would a different decision change?

[Interactive review](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?paths80) · [Training Lab](https://dashboard.internetcomputer.org/canister/4ioa6-xaaaa-aaaeo-qaa7a-cai) · [Registered protocol](https://github.com/adecker-web/icp-governance-lab/commit/d20bf32dcf13332a287d3b47f55384e326c65602) · [Locked forecasts and code](https://github.com/adecker-web/icp-governance-lab/commit/6ac6d72891ffa211db1ccf88dd719c50d6a467cc) · [Scoring rules](SCORING.md)

**A request can be valid at filing and counterproductive a day later.** The review compares immediate execution, omission, delayed execution and a replacement. The Lab tests how later edits interact with each choice. It also estimates whether a requested field will still be present after two and seven days, conditional on a matching write. These are distinct questions.

## A delayed update can undo a later one

The Standard Engine rollout in [proposal 145763](https://dashboard.internetcomputer.org/proposal/145763) moved from 60% to 80%. The registry reached 100% on the same release pair roughly 30 minutes later. The corresponding versions are 67473 and 67476. The next update is [proposal 145764](https://dashboard.internetcomputer.org/proposal/145764).

| Decision on 145763 | At seven days if later edits need only local checks | At seven days if later edits require the original input |
|---|---:|---:|
| Approve and execute immediately | 100% | 100% |
| Reject and omit this step | 100% | 60% |
| Delay 24 hours | 80% | 80% |
| Replace with a 70% step | 100% | 70% |

Under local checks, going straight to 100% is possible in this model. Blindly applying the delayed 80% request then lowers the rollout. Under exact checks the 100% step needs the missing 80% predecessor and cannot run. The two delay paths finish at the same percentage for different reasons. Neither replay demonstrates that an actual reversal occurred. An operator could change the plan or require a fresh review.

In [proposal 145273](https://dashboard.internetcomputer.org/proposal/145273), the actual subnet grew from 13 to 16, 20 and 26 members before returning to the same 13 identities in about 116 minutes. Under exact checks, omission and approval end with the same members despite a period of different membership. With only local checks the last removal cannot run after omitting the initial addition and 23 simulated members remain. This is why the dashboard shows time spent in a different state and checks full sets.

## What the records establish

The [IC recheck](recheck.json) fetched registry versions 53001 through 68002 again, matched 4,903 retained key writes and checked both deadlines on 210 cases. The 15,002 versions are a continuous range. Not every version changed a studied field. The same registry supplied the original history. A repeat read cannot establish institutional independence.

* Of 1,622 earlier requests, 1,556 had complete training examples. There were 55 deletions, eight missing changes, two missing starting states and one incompatible transition.
* Of 216 later requests, five failed a local precondition and 211 received [locked forecasts](predictions.json). One deletion left 210 complete cases. Direct NNS evidence confirmed 100 inputs and the public archive supplied 110 more. An adjacent timestamp alone cannot prove a change came from that proposal.
* The exact requested value was present in **191 of 210** cases after 48 hours and **116 of 210** after seven days. There were 161 subsequent field changes across 94 cases. No case changed and then restored the exact requested value by day seven.
* The signed [opening receipt](opening.json) binds the program and fitted counts. The [comparison](validation.json) ran 210 cases under two response rules with four decisions each. All 1,680 deployed results matched the second implementation. Only the immediate-execution history is observed. Agreement between programs checks implementation. It cannot establish causal accuracy.

| Conditional persistence model | 48-hour Brier error | Seven-day error | Mean |
|---|---:|---:|---:|
| Lab with frozen Gen 2 features | 0.013567 | 0.208456 | **0.111012** |
| Without title features | 0.014805 | 0.209054 | 0.111929 |
| Action type only | 0.017097 | 0.211852 | 0.114474 |
| Pooled rate | 0.083969 | 0.252582 | 0.168276 |
| Always persists | 0.090476 | 0.447619 | 0.269048 |

Lower is better. The fitted model met the registered comparison, with a small lead over the version without titles. These periods have been studied before. In a [supplemental sensitivity check](sensitivity.json), equal weighting across 73 distinct field and key groups **reversed that lead**. The title model had 0.002070 higher mean error. Removing one of five weekly groups could also reverse the result. The groups overlap in time and can share releases. No general advantage or promotion follows.

## What depends on assumptions

In 123 cases immediate execution differed from omission at seven days under both rules. **The other 87 depended on the rule.** With local checks the endpoint differed in 124 cases. With exact checks it differed in 209. These values describe two simulations. They do not bracket every possible response. With no assumptions about the missing rejection outcomes, the average effect on target presence for the observed cases could range from −44.76 to +55.24 percentage points, including zero.

An exploratory check found 14 stale inputs after a simulated one-day delay under local checks. Twelve were requests that lowered progress on the same release pair in that replay. Four of those twelve finished differently from omission at one week. Two more stale cases involved membership. A lower percentage may be an intended rollback. The useful rule is to recheck the current field and the purpose of the change before proceeding.

## Compare full handover budgets separately

The [project mandate](../../MISSION.md) requires a complete exit from governance staking at handover. Delay and continuing staking measure opportunity costs. They cannot win the policy decision. The following example holds burn and provider payments fixed. Amounts are cumulative net additions to supply, in whole ICP.

| Years | Full exit | Reference | Exit after one year | Alternative exit budget |
|---|---:|---:|---:|---:|
| 1 | 9,891,790 | 12,279,906 | 12,279,906 | 10,741,790 |
| 5 | 46,005,413 | 61,399,530 | 49,256,913 | 46,255,413 |
| 10 | 91,147,442 | 122,799,060 | 94,398,942 | 90,647,442 |
| 20 | 181,431,499 | 245,598,120 | 184,682,999 | 179,431,499 |

With a hypothetical setup cost of 1 million ICP and annual savings of 150,000 ICP, replacement first costs less in year seven. Neither funding arrangement has been verified. Net issuance remained positive across all 1,296 grid rows. The comparison estimates supply under declared assumptions. It cannot establish prices, operational safety, a wind-down plan or economic benefits of a software edit.

## Use and reproduce

The dashboard reads the existing [Phase 79 ledger](../forward79/) on request. A new projection uses the most recent individual filing and a pre-filing state. Membership comes from the verified ledger. GuestOS and Standard Engine use bounded prior registry reads. This optional tool assumes no later edits and makes no signed prediction. It cannot change either ledger or enter the historical score. At verification there was no eligible live filing. Four real historical inputs separately exercised this reader.

From the governor directory use the [Phase 77 toolchain](../transitions77/README.md). The offline run checks saved evidence, model, later predictions, math and controlled cases. The default run also rebuilds both registry histories, calls the deployed Lab and rechecks the endpoints. Use the cached mode to reuse downloaded histories while still checking the network.

```sh
bash paths80/verify.sh --offline
bash paths80/verify.sh
bash paths80/verify.sh --cached
```

[Source data](cases.json) · [Outcomes and exclusions](events.json) · [All comparisons](report.json) · [Lean lemmas](Contrasts.lean) · [Live read adapter](bridge.mjs)

The separate query-only canister fits calibration counts. No base language model weights changed. The guard retains a hold and otherwise defers. The original observer and prospective study remain independent. This experiment cannot vote, transfer funds, modify the registry or authorize changes.
