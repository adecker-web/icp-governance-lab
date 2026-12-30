# Phase 21 · SSGI Governance Model · Opening report

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?sgm) · [Protocol](../PROTOCOL.md) · [Verified inputs](opening.json)

Cutoff 2026-12-30T19:55:56Z. SSGI operates one advisory reviewer. It cannot vote or deploy an upgrade.

## Live journal

Certified entries including opening · 4 · Startup examples · 3 · Live reviews · 0 · Matched · 0 · Outcomes with complete follow-up · 0.


- Startup test 1 · Proceed → Proceed · 90 tokens · 3 calls · 25690624462 instructions.
- Startup test 2 · Hold → Hold · 90 tokens · 3 calls · 25690623015 instructions.
- Startup test 4 · Defer → Defer · 92 tokens · 3 calls · 26292454475 instructions.

## Historical replay

Cases · 58 · Scored · 58 · Releases · 13 · Reversed stages · 2 · Incidents · 1.

| Method | Proceed | Hold | Defer | Approval then reversal | Hold without reversal | Approval then execution failure |
|---|---:|---:|---:|---:|---:|---:|
| Automated checks | 56 | 2 | 0 | 0 | 0 | 0 |
| Phase 20 panel | 55 | 3 | 0 | 0 | 1 | 0 |
| Model alone | 43 | 10 | 5 | 0 | 8 | 0 |
| SSGI reviewer | 43 | 10 | 5 | 0 | 8 | 0 |

A deferral also postpones an approval. Reversal labels require a seven-day window after execution. Rejected proposals have no rollout label. Unknown results remain unscored.

These 58 stages are excluded from live performance. Both reversed stages came from the same incident. The checks held both. The reviewer also held eight other stages and deferred five. There is no demonstrated improvement over checks.

## Synthetic validation

Training used 216 examples. On 72 separate cases the raw model matched 42 risk areas, 44 suggested checks and 57 actions. These cases use the same templates as training.

| Policy | Correct actions | Proceed despite expected stop or deferral |
|---|---:|---:|
| Model alone | 57 | 6 |
| Original safeguards | 64 | 2 |
| Amended safeguards | 66 | 0 |

The amended rule checks for explicit unresolved regression warnings. We added it after observing two misses. The last row reuses the test cases and cannot estimate future accuracy. See [the amendment](../DESIGN.md).

## Decisions

| Proposal | Area | Suggested check | Raw model | Reviewer | Checks | Phase 20 | Status |
|---|---|---|---|---|---|---|---|
| [#144192](https://dashboard.internetcomputer.org/proposal/144192) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144218](https://dashboard.internetcomputer.org/proposal/144218) | Policy | Execution replay | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#144228](https://dashboard.internetcomputer.org/proposal/144228) | Policy | Execution replay | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#144241](https://dashboard.internetcomputer.org/proposal/144241) | Policy | Execution replay | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#144263](https://dashboard.internetcomputer.org/proposal/144263) | Policy | Execution replay | Hold | Hold | Proceed | Hold | No observed reversal |
| [#144308](https://dashboard.internetcomputer.org/proposal/144308) | Policy | Execution replay | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#144339](https://dashboard.internetcomputer.org/proposal/144339) | Network | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144353](https://dashboard.internetcomputer.org/proposal/144353) | Network | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144368](https://dashboard.internetcomputer.org/proposal/144368) | Network | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144394](https://dashboard.internetcomputer.org/proposal/144394) | Network | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144459](https://dashboard.internetcomputer.org/proposal/144459) | Network | Restore test | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#144493](https://dashboard.internetcomputer.org/proposal/144493) | Network | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144507](https://dashboard.internetcomputer.org/proposal/144507) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144520](https://dashboard.internetcomputer.org/proposal/144520) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144573](https://dashboard.internetcomputer.org/proposal/144573) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144574](https://dashboard.internetcomputer.org/proposal/144574) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144578](https://dashboard.internetcomputer.org/proposal/144578) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144591](https://dashboard.internetcomputer.org/proposal/144591) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144603](https://dashboard.internetcomputer.org/proposal/144603) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144615](https://dashboard.internetcomputer.org/proposal/144615) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144649](https://dashboard.internetcomputer.org/proposal/144649) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144667](https://dashboard.internetcomputer.org/proposal/144667) | Policy | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144683](https://dashboard.internetcomputer.org/proposal/144683) | Policy | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144696](https://dashboard.internetcomputer.org/proposal/144696) | Policy | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144719](https://dashboard.internetcomputer.org/proposal/144719) | Policy | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144735](https://dashboard.internetcomputer.org/proposal/144735) | Policy | Access check | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144756](https://dashboard.internetcomputer.org/proposal/144756) | Resource limits | Boundary test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144838](https://dashboard.internetcomputer.org/proposal/144838) | Resource limits | Boundary test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144839](https://dashboard.internetcomputer.org/proposal/144839) | Resource limits | Boundary test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144840](https://dashboard.internetcomputer.org/proposal/144840) | Resource limits | Boundary test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144841](https://dashboard.internetcomputer.org/proposal/144841) | Resource limits | Boundary test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#144862](https://dashboard.internetcomputer.org/proposal/144862) | Policy | Access check | Defer | Defer | Proceed | Proceed | No observed reversal |
| [#144871](https://dashboard.internetcomputer.org/proposal/144871) | Policy | Access check | Defer | Defer | Proceed | Proceed | No observed reversal |
| [#144883](https://dashboard.internetcomputer.org/proposal/144883) | Policy | Access check | Defer | Defer | Proceed | Proceed | No observed reversal |
| [#144902](https://dashboard.internetcomputer.org/proposal/144902) | Policy | Access check | Defer | Defer | Proceed | Proceed | No observed reversal |
| [#144927](https://dashboard.internetcomputer.org/proposal/144927) | Policy | Access check | Defer | Defer | Proceed | Proceed | No observed reversal |
| [#144962](https://dashboard.internetcomputer.org/proposal/144962) | Resource limits | Execution replay | Hold | Hold | Hold | Hold | Reversed |
| [#144973](https://dashboard.internetcomputer.org/proposal/144973) | Resource limits | Execution replay | Hold | Hold | Hold | Hold | Reversed |
| [#145003](https://dashboard.internetcomputer.org/proposal/145003) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145007](https://dashboard.internetcomputer.org/proposal/145007) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145035](https://dashboard.internetcomputer.org/proposal/145035) | Policy | Access check | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#145046](https://dashboard.internetcomputer.org/proposal/145046) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145056](https://dashboard.internetcomputer.org/proposal/145056) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145109](https://dashboard.internetcomputer.org/proposal/145109) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145215](https://dashboard.internetcomputer.org/proposal/145215) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145226](https://dashboard.internetcomputer.org/proposal/145226) | Policy | Access check | Hold | Hold | Proceed | Proceed | No observed reversal |
| [#145248](https://dashboard.internetcomputer.org/proposal/145248) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145264](https://dashboard.internetcomputer.org/proposal/145264) | State | Restore test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145475](https://dashboard.internetcomputer.org/proposal/145475) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145486](https://dashboard.internetcomputer.org/proposal/145486) | Network | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145528](https://dashboard.internetcomputer.org/proposal/145528) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145529](https://dashboard.internetcomputer.org/proposal/145529) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145533](https://dashboard.internetcomputer.org/proposal/145533) | Network | Load test | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145709](https://dashboard.internetcomputer.org/proposal/145709) | Execution | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145716](https://dashboard.internetcomputer.org/proposal/145716) | Execution | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145748](https://dashboard.internetcomputer.org/proposal/145748) | Execution | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145763](https://dashboard.internetcomputer.org/proposal/145763) | Execution | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
| [#145764](https://dashboard.internetcomputer.org/proposal/145764) | Execution | Execution replay | Proceed | Proceed | Proceed | Proceed | No observed reversal |
