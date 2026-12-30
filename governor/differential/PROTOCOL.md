# Phase 13 study protocol

[Seven-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?differential) · [Opening data](reports/opening.md) · [Reproduction](README.md)

## Forecast and timing

Can a language model choose two application tests that improve forecasts of a rollback within seven days? The observer opened on December 30, 2026 at 16:31:22 UTC on SSGI’s Standard Cloud Engine. It enrolls new rollouts through March 30, 2027 at 06:40 UTC and shares the original cutoffs and April 6 settlement. It cannot vote, stake, change a release or submit a proposal.

The earlier [Phase 12 protocol](../regression/PROTOCOL.md) still governs A through F. A successful forward rollout must be followed by a successful decrease in the deployed percentage of the same pair within seven days to count as a reversal. Each distinct reversing proposal counts once as an incident. Rejected proposals, unrelated hotfixes and missing follow-up do not count as observed reversals.

The [frozen proposal frame](../predict/frame.csv), [release pairs](../rollback/packets.json) and [source limits](../rollback/limits.json) contain 58 rollout stages. The six old limits were unchanged in 51. The NNS decided 55 stages within five minutes. Across 13 pairs, the median time from election execution to the first observed rollout filing was about 20.5 hours. Preparation can therefore start before the first rollout filing.

## Release selection and evidence

1. The observer polls NNS election pages every 45 seconds, revisiting the past week. It selects executed GuestOS elections, reads the Standard Engine registry version pair and chooses the current version as the baseline. During a split, a new candidate is paired with the registry target unless it is already the target. Every comparison requires the exact old and new versions and the same election ID as the matched rollout. A mismatched baseline receives no score. A prior election may generate evidence, but only filings after Phase 13 opened qualify.
2. The [source reader](Network.mo) checks the embedder configuration at both 40-character revisions. The [planner](Runtime.mo) uses a ranked change description from the election text plus the presence of six source identifiers at both revisions. These features can indicate a change even if all Phase 12 ceilings agree. Identifier presence alone says nothing about whether an option is enabled. No tally, final outcome or incident feed enters the prompt.
3. A dedicated C++ worker executes the frozen quantized SmolLM2 decoder with an output layer trained on [126 synthetic prompts](lessons.py). It emits two family indices and one of three sizes. If both choices match, the second advances by one modulo six. The fixed comparator uses the election ID modulo six and the opposite family three positions away at medium size. Both get two tests in the decision. Diagnostic readings from the other families remain visible.
4. During enrollment, a [GitHub Actions runner](../../.github/workflows/icp-runtime-pairs.yml) checks the verified queue at 20-minute intervals. Scheduled runs can be delayed. For each revision it obtains the corresponding Linux PocketIC executable and verifies its compressed SHA-256 against the public DFINITY manifest or an archived pin. It builds the same C++ workload for both sides, verifies the fixture digest and uses new isolated instances for three repetitions per size. A scheduled run processes up to four pairs. No private state or IC signing key is involved. The time check blocks further measurements after enrollment, including any later calendar triggers.
5. The runner publishes a fixed-format measurement packet. The governor polls for results, independently recomputes the selected and fixed flags, and seals the record with an IC certificate. Results remain pending until received. The observer stops looking for a missing packet after 14 days. The certificate establishes the data and time recorded on SSGI. It cannot attest to the external host's execution. Source downloads and the GitHub reply use non-replicated HTTPS. Independent replay remains important.

## Workloads

| Category | Check |
|---|---|
| Stable memory | Write a known value, upgrade the canister and read the value back. |
| Execution cost | Verify the output of a fixed computation and count instructions. |
| Timers | Check the counter before and after advancing a controlled clock. |
| Inter-canister calls | Forward a value to a second application and verify the callback result. |
| Resource use | Touch a predetermined number of heap pages and compare simulated cycle charges. |
| Application state | Update an application record and compare its reply with a separate query. |

A candidate changes behavior only if all three old runs meet the expectation and all three new runs fail it. A cost warning requires the lowest new measurement to exceed the highest previous measurement by more than 20% and by at least 10,000 units. Mixed functional results, invalid baseline behavior or incomplete packets are unscorable. A runtime that cannot install, start or finish the test is a coverage gap. Tests cannot diagnose all failures. The simulated cycle deltas are specific to the fixture. They do not measure the user's bill.

## Seven-way scoring

G keeps the Phase 12 forecast unless at least one of its two selected tests changes. A change adds four percentage points once, capped at 99.99%. The fixed control uses the same rule with its own two tests. This increment and the common 4% alert threshold are frozen experimental choices. An unexpected difference is a reason to investigate, since it could reflect an intended change.

A stage needs both the Phase 12 forecast certificate and the matching release evidence certificate. Use the later timestamp. It must strictly precede the initial deadline, NNS decision, first observed incident signal if present, and trial close. All prior eligibility checks still apply. Missing, unlinked or late records cannot contribute a correct forecast. Every method uses exactly the same scored stages. The dashboard records Brier scores, hits, missed events and false alarms. The [weekly archive](reports/) preserves cumulative cutoff snapshots and an integrity manifest. Live reconciliation can reflect decisions that mature later.

## Independent checks and limitations

All 13 historical release pairs were evaluated after the known incident. The 14 runtime builds yielded 126 isolated runs at three sizes with three repetitions, each collecting six categories. The two historical alerts both came from Phase 12. There was no incremental detection. A single known incident cannot support a general claim of improvement.

The [challenge](challenge.mjs) changes only the synthetic application, using six variants and a clean case. Plans were published before assigning variants using the digest of the later measurements. The changes were deliberately unrelated to release meaning. The initial split yielded 8 of 12 versus 1 of 12. Rotating the same assignments through all six families gives each method 24 of 72 placements by design. This checks sensitivity to assignment and verifies detection logic. The rotations are dependent, and neither result measures real-world predictive accuracy. The unchanged case triggered neither arm.

[PocketIC](https://docs.internetcomputer.org/guides/testing/pocket-ic/) exercises an execution environment. These builds do not test consensus, live networking, full GuestOS behavior, every subnet setting or user applications. A finding needs independent reproduction and a review of intended behavior and earlier disclosures before anyone can claim a previously unknown defect. The warning lead time is measured against observed signals, which can lag public knowledge.
