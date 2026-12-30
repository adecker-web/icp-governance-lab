# Phase 4 · Publishing the comparisons

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Results](reports/) · [Pre-registered method](PROTOCOL.md) · [GitHub Actions](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-trial.yml)

The observer on SSGI checks for proposals every three minutes. [Trial.mo](../src/Trial.mo) records the first review and subsequent NNS decisions. The dashboard reads that journal directly on page load and refreshes while visible. Selecting a closed week reconstructs the original cutoff, even when the latest table now shows a later decision. The live cumulative view can change between GitHub reports.

## Publication calendar

| 2027 dates | Publication |
| --- | --- |
| Wednesdays, January 6 through March 24 | Weeks 1–12, seven days each |
| Tuesday, March 30 | Week 13, six days, plus the 90-day summary |
| Tuesday, April 6 | One reconciliation of pending outcomes, no further enrollment |

Each cutoff is 06:40 UTC. The reporting window excludes the cutoff itself. Two finite scheduled tasks request publication in the morning Eastern time and verify the result. They advance [request.json](request.json) on main, triggering the [workflow](../../.github/workflows/icp-trial.yml). The workflow computes which periods are actually due using the observer’s clock. Editing a number cannot advance the clock. An initial launch receipt confirms a successful trial scan and tests the write path before week one.

The job uses Node 24, pinned actions, the dependency lockfile and the public query API. It publishes only generated files under [reports](reports/). The GitHub job has no IC signing credentials. A manual run on main can recover a missed publication. Rerunning a completed period checks its data without generating another report. The scheduled tasks end after the April check. The original public review queue remains available.

## Reproduce from the governor directory

```sh
npm ci --ignore-scripts --no-audit --no-fund
node tests/trial.mjs
node tests/publication.mjs
node tests/trial-ui.mjs
node trial/publish.mjs
node trial/publish.mjs --check
```

The publication test runs an isolated synthetic trial with 1,560 observations, skips week four and follows 65 pending votes past day 90. It checks that the publisher recovers the missing week, preserves original snapshots, makes retries safe and refuses an altered report. Synthetic records stay in a temporary directory.

The publisher writes locally. Only the workflow’s final commit step publishes to GitHub. Use the last command alone to check an existing checkout without writing. It fails when a publication is due, the observer is stale, a page is missing, the journal overflowed or a prior weekly snapshot changed. Inspect failures before retrying. Scan gaps appear on the live dashboard and in cumulative reports.

## Check the numbers

Each week has a Markdown report and a CSV with first calls, recorded times, yes and no voting power and official decisions. Compare a week with the matching period in the dashboard. The cumulative CSV covers every observed case through the latest report. The JSON summary gives counts for all proposals and governance motions. The original weekly files stay fixed. Later decisions enter the cumulative figures under the week of first review.

A blank rate means the denominator is zero. An abstention can also be pending. The NNS tally is the first available tally collected after a decision, in voting power units. The recorded NNS decision determines agreement. These results alone cannot establish that the policy benefits the network.
