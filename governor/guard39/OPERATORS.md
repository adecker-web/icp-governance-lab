# Run a Phase 39 reviewer

This exercise is open to outside operators. It cannot authorize a change or confer a permanent seat. Each operator runs one process on their own machine. A coordinator distributes a common plan and collects public results. The operator generates a fresh Ed25519 key in memory. Only the public key, bound request IDs, decisions and signatures leave the process through standard output. No wallet, seed phrase, Internet Identity or ICP is required.

## Prepare a candidate round

1. Check out the same [release](./) from the public repository. Use Node 24, change to `governor/` and run `npm ci --ignore-scripts`. Verify the commit against a trusted source. Each operator checks the pinned inputs. Seat 1 also needs Python 3, NumPy, g++ with OpenMP and SSE4.1, and the [decoder pack](../specialist/pack.py). Run `python3 guard39/restore.py` on that machine. The other six processes have no decoder dependency.
2. Start a different seat on each machine with `node guard39/operator.mjs 1`, changing 1 to the assigned number through 7. Leave the process open. The first line contains a zero-based index and public key. Have each operator confirm their own key and publish a separate disclosure through an authenticated channel they control. Do not share any private keys.
3. Each disclosure should identify the organization, beneficial control, release and model lineage, deployment host, controllers, input sources, responsible incident contacts and verifiable evidence for each. Use organizational information suitable for public release. Independently corroborate common ownership and release authority. Seven keys can all belong to one organization.
4. The coordinator saves the seven exact public disclosures in seat order. Construct a JSON file named `roster.json` with `keys` containing the seven lowercase 64-hex-character public keys in seat order and `groups` containing six strings. The strings encode, in order, the operator, model family, owner, host, release controller and evidence source. Within a string the same digit always means the same group. Use seven characters from 1 through 7. Keep model family `1223344`. Only use different group digits when the underlying parties or dependencies differ. Common ownership, common inputs and relabeled model forks require disclosure. If independence cannot be shown, report the gap. The current SSGI rehearsal cannot pass this check.
5. Run the following command with the actual files. The command prints a digest on standard error and the proposed plan to the file.

```sh
node guard39/round.mjs prepare roster.json org1 org2 org3 org4 org5 org6 org7 >plan.json
```

6. Publish the plan, digest and supporting documents before requesting ballots. Confirm the digest through a separate trusted channel, compare the key order, exposures, module and disclosure hashes, and agree on the release. Paste the single line from `plan.json` into each waiting process. Every process signs its own outcomes, prints a JSON response, and exits. Collect just the response lines as files. A lost process requires a fresh round. Never replace a missing signature.
7. Check all seven responses against the digest retained **before** collecting them. Replace `ROUND` with that digest.

```sh
node guard39/round.mjs verify plan.json ROUND seat1 seat2 seat3 seat4 seat5 seat6 seat7
```

The verifier rejects missing or duplicate seats, changed requests, a changed plan, inconsistent votes and invalid signatures. The plan digest uses SHA-256 of the compact JSON object as generated, without a trailing newline. Do not reorder fields. Keys attest to messages. They cannot attest to human identity, legal control, machine isolation, external data quality, whether someone copied a published answer, or time of signing. The candidate result keeps verified operator count unknown and binding authority off. An independent, publicly accountable appointment process would be required for any real handover.

## Rehearse locally

The commands below use seven child processes with fresh keys. The second runs the candidate transport with dummy disclosures to test verification. The test asserts that those disclosures earn no admission. Neither command sends data to other parties.

```sh
python3 guard39/restore.py
node guard39/exercise.mjs
node guard39/exercise.mjs --candidate-test
```

The public exercise covers a fixed corpus. To prevent treating published answers as proof of outside performance, a prospective panel would need fresh unseen cases, independently witnessed commitments before reveal and time-stamped scoring after outcomes. Performance on these prompts alone cannot qualify an operator.
