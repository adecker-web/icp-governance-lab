# Phase 28 · What is worth $100 a month?

[Locked inputs and sources](design.json) · [Capacity snapshot](capacity.json) · [Phase 27](../growth/) · [Mandate](../../MISSION.md)

Register before running the search. We have seen the prior growth results and public prices. This is a conditional product screen. There are no measured customers, willingness-to-pay observations, load tests or probabilities here.

## Work and price

One agent represents a distinct, externally funded production workload paying $100 each month for one service. Deduplicate by operator, job and billing period. Exclude grants, free trials, test traffic, internal transfers and unused balances. An operator can own many real workloads. Gross addressable billings at 49,000 are $58.8 million per year. Only fresh ICP conversions for useful work count toward burn. No forced minimum resource consumption.

A buyer must have $120 of estimated monthly value including a 20% switching hurdle. Add the listed alternative expense to extra operator minutes avoided at an assumed $60/hour. These are scenario inputs, including for autonomous agents acting under owner budgets. Compare only like-for-like costs that could actually be displaced in a pilot. Require the vendor to retain at least $5 before fixed costs and taxes after the post-handover compute bill and outside delivery costs. Reject a line if either test fails. Scale quantity, storage, outside expense, comparable expense and extra minutes linearly with utilization as a local approximation, even around tier boundaries. Keep the canister base fee fixed.

Use [13-node prices](https://docs.internetcomputer.org/references/cycle-costs/) with one nonempty canister per workload, 30 days, ingress per batch and Wasm32 instructions per job. Include storage, production signature charges and fully replicated HTTPS v2 base, request, raw response, 500 ms round trip, transform and delivered bytes. Treat sizes as serialized. Assume permitted read-only calls with consistent results and no retries. Gas for ancillary operations and reservation cash float require pilot measurement. Price at 1T cycles per XDR with the Phase 26 FX pin. Apply the inherited 10% tariff increase to the same work after handover, keeping customer bills fixed. All charges count against supplier margin even with prepaid cycles.

## Capacity and adoption

Check requested steady load at all 49,000 seats even for rejected lines. Use half of aggregate positive instruction and memory headroom on public general-purpose 13-node application subnets with all nodes up at capture. Assume [8 billion instructions/s and 2 TiB each](https://docs.internetcomputer.org/references/resource-limits/). Include one transform per logical call in per-replica compute. Other planning bounds per subnet are 500 ingress messages/s, 1 MiB/s delivered payload and 100 MiB/s raw reads per replica. Assume a shared 3.5 signatures/s. These are explicit planning assumptions. All six resource ratios must be at most one. Average load and perfect placement are optimistic. Separately report upstream calls multiplied by replica count. No allocation, sustained throughput or availability is assumed proven.

Enumerate six nonnegative weights summing to five, in ascending lexicographic order. Each unit represents 9,800 agents. Cross each of 252 allocations with 0, 1M and 4M XDR efficiency investments in that order. IDs start at one. Run all eight single-factor cases. Reuse the Phase 27 plan 288 acquisition path with its target set to 49,000. Charge full sales and support expense even on rejected slots. Only the fraction allocated to lines passing both commercial tests pays and generates demand. No reallocation after a failed sale. No product-specific adoption advantage is presumed.

## Decision

Require all lines in the mix to qualify, fit the capacity envelope, reach 49,000 at month 48 and at month 288 and keep the prior 42,605 floor from month 36 onward. Report strict continuous 49,000 separately. Allow 1e-6 agent rounding noise. Model full governance staking exit at verifiable AI handover after month 48 on every path. Stop locks, voting power from stake and new awards together, make principal withdrawable, preserve earned maturity, continue provider compensation and require separate nICP and cICP redemptions. All independent governance conditions remain binding.

Use the Phase 27 monthly economic ledger and 20-year tests. Pay for all delivered capacity, including work consuming earlier cycle purchases. The staking control gets the shared fraction of the same physical jobs at the original tariff, the same fresh share and no acquisition expense. Require annual program coverage after incremental capacity and governance, total ledger supply change at most −1 ICP each year and cumulative discounted paid-use parity with both liquid and reward-earning holders at every anniversary. This is total ledger supply including locked principal. Reward-sized coverage is a separate diagnostic. No replacement payout is assumed.

Rank eligible exits by greatest 20-year discounted paid compute per diluted claim rounded to billionths, then smaller investment, then lower ID. Also show the best eligible mix capped at 60% per service. Return no selection when none qualify. Archive the complete output, including rejected paths as diagnostics. No selection can authorize execution or predict price.
