# Governance benchmarks · v2

[Protocol frozen before scoring](https://github.com/adecker-web/icp-governance-lab/commit/63bb84d1488039d517148542b126c41f3f74119b) · [Results](../../governor/reason121/) · [Contributor guide](../../CONTRIBUTING.md)

Run `node benchmarks/v2/replay.mjs` from the root with Node 24 or use `make bench` for both editions. The runner checks the locked code and inputs, regenerates all 385 cases, reproduces four methods and compares the serialized record with the stored checkpoint. It also tests 420 malformed requests. The [full Lab check](../../governor/reason121/#reproduce-the-lab) verifies the IC certificate separately.

[Cases](cases.mjs) combine seven filings, five phrasings each and eleven variants per phrasing. The answer key is separate from the text reader. It contains 35 field matches, 35 contradictions and 315 deferrals. Nine variants per phrase have missing, inconsistent or out-of-scope evidence. The seven historical filings are the independent source records. Changing one term or repeating a filing does not add an independent proposal.

## Case format

Use [one JSON object](example.json) per file, up to 4,096 bytes. Provide exactly `input`, `expected` and `rationale`. The rationale is 16–1,000 characters. In `input` include only the integer `id`, `source` and a `claim` of 1–240 characters. Use one of the [seven source IDs](../../governor/reason121/sources.json). A source is either `null` or an object containing an integer `id` and the 64 lowercase hex characters of its `digest`. Change those fields deliberately when testing a broken reference.

The supported claim form is `target | field wording = value unit`. Copy the target exactly. See the [word lists](../../governor/reason121/reader.json). The parser accepts one left term and one right term from the same field. Unfamiliar, negated, compound or extra instructions may force deferral. Valid numeric tokens are unsigned base-ten integers without extra leading zeroes.

| Filing | Field | Allowed units |
| --- | --- | --- |
| 141307, 143662 | Fee or restriction imposed directly | `flag` with 0 for no and 1 for yes |
| 144151 | Withdrawal window after minting stops | `months` |
| 143733 | Proposed module | `sha256` with the full lowercase hash |
| 144030 | Allocated memory | `GiB` or `bytes` |
| 145763 | Deployment progress | `percent` or `bp` |
| 144944 | Mainnet capacity over the proposed term | `node-months` |

Use `Field match` for one claim supported by the filing, `Contradiction` for an unambiguous conflicting value and `Defer` for missing evidence or an ambiguous or out-of-scope claim. The human reference can recognize clear synonyms beyond the parser’s vocabulary. Explain them in your rationale.

~~~sh
node benchmarks/v2/check.mjs benchmarks/v2/example.json
~~~

The checker reports all four methods. Exit 0 means the corrected reader agrees, 1 indicates an invalid candidate or file error and 2 flags a disagreement for review. No candidate changes the benchmark, trains a model or sends a request to the network.
