# Phase 64 · Consequences of governance

Keep the original experiment and Phase 63 unchanged. Use a separate read-only SSGI Training Lab model. Issue an initial seven-day outlook before January 1, 2027 UTC and seek 12 weekly updates. Each window runs from Friday 00:00 UTC up to the next Friday. Use data only through Tuesday 00:00 UTC before that window. Never publish an expired prediction as a new one. Preserve originals and add observed results separately. The public ledger and exports must distinguish historical tests from live evidence.

## What counts

1. At least one failed upgrade action. Count GuestOS subnet or boundary deployments, GuestOS elections, Standard Engine replica updates, Install Code and HostOS deployments. Use the terminal failure timestamp and require filing and failure during the same window.
2. At least one executed Standard Engine rollback. Require a lower percentage on the same ordered version pair than the preceding successful step for that pair, at most seven days apart. Require the later filing and execution in the target window and consider earlier filings back to seven days before the window. This definition misses rollbacks through other mechanisms.
3. Network activity measured by the mean of seven UTC daily message execution rate samples and, separately, the cycle burn rate samples. These are workload indicators. No claim about fraction of installed capacity follows.
4. Total ICP burned across the two ledger boundaries, including fees.
5. Gross ICP issuance implied by change in supply plus ICP burned over those boundaries. Also track net change. Do not add cycles to the ICP burn total.
6. An end-of-staking sensitivity calculation. Vary how much gross minting actually stops, additional governance costs and the change in ICP burned. Leave existing obligations and other issuance in the residual. Report the break-even point. Never treat the share of avoided issuance as observed or assume an unlock burns ICP.

## Model and comparison

Use the public Phase 9 proposal frame, IC Dashboard network and ledger series, and a frozen Gen 2 language representation of upgrade activity. Train a joint empirical distribution on the Lab with similarity weights for recent activity and recency. Retain a pooled control, a model without the language feature and a recent-week comparison. Use smoothed event probabilities and publish descriptive 10th and 90th percentiles. Intervals can miss and the rare event history is small.

Use Friday starts from April 3, 2026. Replay October 2 through December 18, 2026 in time order. Each fit may use only windows which ended on or before that issue's data cutoff. Use Brier scores for the two event probabilities and mean absolute errors in the original units for levels. Report interval coverage and all comparisons, including losses. Earlier studies used these records. The replay is exploratory.

## Deployment

Pin the opening model, input, IC certificate and forecast before the window. Use the existing finite public reporting dates to request independent weekly reads without changing the trial. Accept later forecasts only before their windows and only from the published model. Check each computation independently. Record source coverage, dates and event IDs. If data are incomplete, leave the outcome pending. Keep credentials, voting, policy promotion and trading out of the model. A forecast of network conditions cannot establish that a particular proposal caused them.
