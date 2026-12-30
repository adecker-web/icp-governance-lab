# Phase 4 · 90-day prospective NNS comparison

[Public dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Weekly reports](reports/) · [Frozen decision rules](https://github.com/adecker-web/icp-governance-lab/tree/13112007be2946ebce23a02e2484c580ef23bfad/governor/src)

**Question.** When the governor makes a timely, directional recommendation, how often does it agree with the official NNS decision? How often does it abstain, miss the decision or disagree? This measures agreement and coverage. Network benefit, the merits of staking rewards and readiness to delegate votes require different evidence.

## Enrollment and clock

The window runs from **2026-12-30 06:40 UTC** inclusive to **2027-03-30 06:40 UTC** exclusive, exactly 90 × 24 hours. It uses the observer's clock. First reviews form twelve seven-day groups and a final six-day group. The dashboard shows a provisional current group and completed groups. Reports close on Wednesdays from January 6 through March 24 and on Tuesday March 30. A settlement check on April 6 covers decisions still pending at close. No new cases enter after March 30.

- Include public NNS proposals filed and first reviewed in the window. Exclude neuron management. All 208 launch records, including the two originally seen while open, are outside the trial. Enrollment uses the first review time, regardless of how long the proposal remains open.
- Retain the original recommendation, policy, first NNS status, first observed deadline and observer timestamp. A timely review requires open status at first sight, a known deadline strictly after review and, once settled, a decision timestamp strictly after review. Ties, missing deadlines and reviews after the decision are unscored. Report them separately from timely reviews. A missing scan is not an abstention.
- Count each proposal once. A decision in a later week resolves its original group. The first publication for each period records what was known by the cutoff. Subsequent cumulative reports show resolved outcomes without rewriting earlier publications. The last six days count once.
- The observer checks the public proposal feed every three minutes. It can miss fast or inaccessible proposals. Report observed coverage only. Preserve missing, stale or incomplete data warnings. Never publish a failed read as zero activity.

## Outcomes and denominators

After the governor chooses, record the NNS outcome and available yes, no and total voting power from the NNS. These are voting power units, not numbers of people. Compare against the official status, never an informal majority inferred from partial vote totals. An adopted proposal can subsequently fail execution. Report that failure separately while keeping the adoption as the voting result.

| First call | Adopted | Rejected | Open or unresolved |
| --- | --- | --- | --- |
| Support | Agreement | Disagreement | Pending |
| Reject | Disagreement | Agreement | Pending |
| Abstain | Abstention | Abstention | Abstention, pending outcome |

**Agreement** divides matches by timely Support or Reject calls with known decisions. **Directional coverage** divides timely Support or Reject calls by all timely reviews. Report the always-support baseline on exactly the scored cases, counts by direction and the separate governance motion subset. Zero denominators stay blank or show an em dash. Open and abstaining counts may overlap. Late reviews never enter these rates.

## Independence and limits

Use the [0.2.2 policy and classifier](https://github.com/adecker-web/icp-governance-lab/tree/13112007be2946ebce23a02e2484c580ef23bfad/governor). The classifier sees only proposal text. The decision rules use decoded action fields and eligible earlier execution evidence. The proposal's ballots, tally, proposer and outcome do not enter the decision function. Disclose any policy change and split results by version. SSGI operates the upgradeable canisters. Publication timestamps are corroborating evidence, not independent proof of every observation time.

The trial is advisory. It has no wallet or voting authority. The existing 6,000-review archive remains bounded. The separate trial record keeps at most 6,000 compact rows, with overflow reported explicitly. Raw proposal text, credentials and private deployment details are excluded from report data.
