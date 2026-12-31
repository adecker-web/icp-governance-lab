# Prospective ledger rules

This forecast feed is separate from the 90-day reviewer. It reads public NNS proposal IDs, timestamps and topics directly from rrkah-fqaaa-aaaaa-aaaaq-cai. A timer wakes every minute and requests a scan about ten minutes after each success. Failed reads can retry sooner. The observer may miss data during outages or NNS pruning. A missing previous anchor or a gap over two hours invalidates pending windows without a known first event. A missed date is never reconstructed. Intervention simulations are never written here.

**Post-replay correction, before the first live forecast.** In the frozen replay the separately fitted management CDF exceeded the broader CDF at 24 of 328 horizons, by at most 0.3703 percentage points. Keep the four raw comparators in the ledger. For the published adaptive forecast, retain the broad cumulative probability and cap the subset at the smaller cumulative probability at each horizon. Both curves remain monotone. The historical report retains the original, unmodified results. Treat any adjusted replay as exploratory.

## Reading a record

The initial line identifies the format, model file digest and first daily slot. A slot starts at 19:00 UTC. Issue on the first successful scan in each slot. Times are Unix seconds. The four horizons are 6, 24, 72 and 168 hours **after the actual issue time**. After 90 slots no new forecasts are attempted. Continue resolving pending questions. A half-open observation window excludes the issue second and includes the deadline second. At least ten minutes must elapse after a deadline before grading it.

* Type 1 records the slot, target (0 public or 1 management), issue time, latest public ID, its topic and time, latest qualifying ID and time, learned live count, then five distributions. Each distribution has five disjoint time bands in millionths. The columns give adaptive with language, historical average, frozen with language, adaptive time only and the actual published forecast.
* Type 2 appends the slot, target, horizon index, observation time, result (0 absent, 1 observed, 2 void), first event ID, filing time and topic. Unresolved questions are pending. A void has no score. Only complete, valid weeks update the model. Each new observation has weight two relative to historical examples, fixed before deployment. No past probability is rewritten.
* Type 3 appends a coverage notice with detection time and last successful scan.

The SHA-256 digest of the complete text, including the final newline, is committed as certified data. The public query returns the text and an IC certificate. Health diagnostics are separate. The client checks the installed module, the opening prefix, the current certified digest and all model calculations. The operator retains upgrade authority. Preserve earlier exports to detect a changed prefix. This ledger does not guarantee that inputs remain available, that the data source is infallible or that the predictions are accurate.
