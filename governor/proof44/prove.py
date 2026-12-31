"""Search without an answer key, then ask Lean to check the result and the counterexamples."""
import argparse
import json
import os
import subprocess

from domain import domain, kinds, out, pairs, require, sha, src, train, held
from search import examples, propose
from synthesize import certify, prepare

# SHA-256 of the original proposal log in commit 57ff023, before opening the test set.
SEAL = '911a036ef6005fe10c0172967f932d05f7629a3ea9b33f9ff4d98db93b3f4622'


def discover(pair, order):
    """Only the first contradicting example can prune a proposed condition."""
    queue = list(order)
    require(sorted(queue) == list(domain(pair)), 'Incomplete search order')
    attempts = []
    while queue:
        k = queue[0]
        witness = next((r for r in examples(pair) if propose(k, r) != r['paid']), None)
        attempts.append((k, witness))
        if witness is None:
            # A surviving candidate is still unproved.
            return attempts
        queue = [m for m in queue if propose(m, witness) == witness['paid']]
        require(k not in queue, 'The example did not disprove the guess')
    raise ValueError('No candidate survived')


def direct():
    """Check the small-book oracle against the actual Phase 43 step and Phase 44 predicates."""
    inputs, expected = [], []
    keys = list(kinds)
    for pair in pairs:
        a, d = map(keys.index, pair)
        for r in examples(pair):
            fields = [a, d, *r['book'], r['limit'], r['j'], r['x'], r['y']]
            inputs.append(' '.join(map(str, fields)))
            expected.append(''.join(str(int(b)) for b in [r['paid'], *(propose(m, r) for m in range(8))]))
    result = subprocess.run(
        ['lean', '-j1', '--run', str(src / 'Replay.lean')], text=True, capture_output=True,
        input='\n'.join(inputs) + '\n', timeout=180, check=True,
        env=dict(os.environ, LEAN_PATH=str(out.resolve())))
    require(len(inputs) == 9180 and not result.stderr and result.stdout.splitlines() == expected,
            'Executable Lean and the Python search disagree')
    print(len(inputs), 'admissible examples agree with the direct Lean transition and predicates')


def verify_trace(attempts, task):
    for k, w in attempts[:-1]:
        require(w == task['failures'][k]['example'], 'Disproof does not cover this witness')
    require(attempts[-1] == (task['mask'], None), 'No proof for the surviving condition')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pair', nargs='?', choices=pairs)
    parser.add_argument('--guess', type=int, help='Initial mask, then follow the frozen ranking')
    parser.add_argument('--audit', action='store_true', help='Check both splits and all search paths')
    args = parser.parse_args()
    if args.audit == bool(args.pair) or (args.audit and args.guess is not None):
        parser.error('choose a pair with an optional --guess, or --audit')
    data = (src / 'proposal.json').read_bytes()
    require(sha(data) == SEAL, 'The original ranking changed')
    orders = json.loads(data)['orders']
    if args.pair:
        pair = args.pair
        order = orders[pair]
        if args.guess is not None:
            if args.guess not in domain(pair):
                parser.error('Mask outside the grammar for ' + pair)
            order = [args.guess] + [m for m in order if m != args.guess]
        trace = discover(pair, order)
        prepare()
        tasks, proof = certify([pair], 'Probe')
        verify_trace(trace, tasks[pair])
        for m, w in trace[:-1]:
            print('Refuted', m, json.dumps(w, sort_keys=True))
        print('Proved', pair, trace[-1][0], 'in build/44/Probe.lean', proof['digest'])
        return

    # Discover before consulting the release record or the exhaustive certification.
    traces = {p: [discover(p, ranking) for ranking in (domain(p), orders[p])] for p in pairs}
    prepare()
    direct()
    report = json.loads((src / 'record.json').read_bytes())
    require(report['proposal'] == SEAL and [r['pair'] for r in report['rows']] == pairs, 'Bad record')
    for split, label in [(train, 'Training'), (held, 'Evaluation')]:
        tasks, proof = certify(split, label)
        require(proof == report['proofs'][label.lower()], 'Certificate mismatch')
        for row in report['rows']:
            p = row['pair']
            if p not in tasks:
                continue
            task = tasks[p]
            require(all(row[k] == json.loads(json.dumps(v)) for k, v in task.items()), 'Changed evidence')
            for key, trace in zip(('plain', 'guided'), traces[p]):
                verify_trace(trace, task)
                require(row[key] == [m for m, _ in trace], 'A recorded search path changed')
    print('Both searches reproduced all 35 results without access to the answer key')


if __name__ == '__main__':
    main()
