# Phase 79 · Forecasts before NNS decisions

[Live forecast ledger](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?forward79) · [Training Lab observer](https://dashboard.internetcomputer.org/canister/4bnlc-biaaa-aaaeo-qaa6q-cai) · [Original trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Scoring rules](SCORING.md)

The question is whether the Lab can predict both **when an NNS proposal will execute** and **what the registry will contain 48 hours after filing**. These outcomes can diverge. A membership change may execute on schedule and another change may alter the same subnet before the two-day check.

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/c1696dac711017f3f600ca79b37f135e106baed9) and [program and tests](https://github.com/adecker-web/icp-governance-lab/commit/6417bdb9788ee19f8b06d06cb0c65fc30f8a4a42) were published before installation. The observer opened at **2027-01-01 03:54:41 UTC**. The [opening evidence](opening.json) includes a cached certificate at 03:54:49 UTC and a separate public read at 03:54:59 UTC. The [independent check](initial-audit.json) reached the launch cursor, 145778, with no new public filings in that interval. There were **four standing forecasts and zero individual forecasts**. There was no live accuracy result.

## The four standing forecasts

| Request | Execute by 1h | By 24h | By 48h | By 7d | Field differs at 48h |
| --- | ---: | ---: | ---: | ---: | ---: |
| GuestOS revision | 90.58% | 99.59% | 99.94% | 99.94% | 3.61% |
| Partial Standard Engine rollout | 89.28% | 96.42% | 96.42% | 96.42% | 96.42% |
| Standard Engine endpoint | 76.92% | 76.92% | 76.92% | 76.92% | 20.00% |
| Subnet membership | 5.95% | 5.95% | 14.28% | 92.85% | 84.81% |

These are model probabilities for the next filing in each group. Their precision is the storage precision. It does not measure statistical certainty. The development sample is dominated by GuestOS, with 1,719 of 1,838 timing records. Partial rollouts, endpoints and membership have 26, 11 and 82 respectively. Registry history supplies 1,823 usable outcomes, including only eight endpoint records. A partial rollout can move on to another stage before 48 hours. A different value does not imply failure.

The [Phase 78](../interactions78/) replay had only a single qualifying overlapping pair. This observer records earlier unresolved requests for the same field and shared membership nodes separately. When the local sequence is valid it compares the isolated and conditional membership sets with the same 48-hour value. The two outcomes have separate labels and denominators. No inference about interaction quality follows from isolated cases.

## What runs on the Lab

A separate Motoko canister polls public governance every 45 seconds and reads registry history directly. It recognizes a GuestOS update, Standard Engine update or subnet membership change from typed arguments. It checks that a filing is still open, within ten minutes and before its voting deadline. Its public interface contains three queries. It cannot submit a vote or change a proposal. No new permissions, reviewer promotion or change to the original 90-day trial is part of this study.

The adaptive probability estimator learns from confirmed outcomes. It retains the starting rates as controls and updates only the relevant type and overlap group. No earlier forecast is rewritten. This is a statistical component of the Training Lab. The language model weights and production policy are unchanged. Enrollment ends at 06:40 UTC on 30 March 2027. The final eight days allow for outcome checks and retries.

A forecast needs advance IC evidence to count. The ledger shows the number issued, signed prefixes, skips, missing and late receipts, overlaps and completed results. Review a downloaded file alongside the public NNS and registry checks before claiming an improvement. Opening evidence does not guarantee continued availability, complete capture or future accuracy.

## Reproduction

Use the [Phase 77 build environment](../transitions77/README.md) with Node 24, Motoko 2.3.1, the pinned core and SHA-2 libraries and Lean 4.19.0. From the governor directory run the following commands.

```sh
bash forward79/verify.sh --offline
bash forward79/verify.sh
node forward79/audit.mjs /path/to/ssgi-forecast-79.json
```

The offline run recreates the training counts, checks the model and module digests, runs the WASI and JavaScript tests, checks the [Lean lemmas](Timing.lean) and verifies the saved certificates. The lemmas concern the arithmetic, cumulative timing outcomes and strict receipt ordering. They do not prove the deployed runtime, NNS availability or forecast accuracy. The controlled tests include 15 invalid histories, exact deadlines, simultaneous decisions, incomplete fields, overlapping requests, failed sequencing and separate timing and field updates.

The live run also checks the installed module, Lab subnet, certified prefix, arithmetic and cached receipts. The standalone audit independently requests the public NNS and registry data. It compares complete proposal arguments and observed timestamps, walks back to each deadline and flags missing coverage and pruned records. It may flag a just-filed proposal before the next poll. A missing source record is unverified. At launch three historical reader checks matched independent reads for 145769 (GuestOS, version 67507), 145764 (engine endpoint, version 67476) and 145695 (membership, version 67562). None of those diagnostics enters the prospective sample.

## Controlled week with the deployed WebAssembly

[The local test](../tests/forward79-host.mjs) executes the observer binary after comparing it with the pinned deployment hash. Its JavaScript host provides an artificial clock, NNS responses, registry history and a dummy HTTP reply. The host emulates only the IC calls used here. It has no signing key and supplies no evidence for live performance.

Two overlapping membership proposals and a partial rollout were observed open. One already-decided request was skipped. The test required full payload retrieval, excluded three registry writes just beyond the deadline and accepted no early training labels. The sequence matched the second membership outcome where the isolated forecast missed. After seven simulated days a new rollout received an updated one-hour probability of 89.60% from 89.28%, and a 48-hour mismatch probability of 93.49% from 96.42%. Every replayed ledger root matched the binary. The production study includes none of these synthetic IDs or scores.
