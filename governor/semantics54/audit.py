"""Independent minimax and replay using tuples of bits and answer histories."""
from functools import cache
from itertools import product
from pathlib import Path
import json
import subprocess as sp
import sys
sys.path.insert(0, 'learn45')
from verify import check_file

src, out = Path('semantics54'), Path('build/54')
out.mkdir(exist_ok=True, parents=True)

def audit(report):
    branches, depth = report['branches'], report['limit']
    assert branches in (1, 2)
    rows = [bits for bits in product([0, 1], repeat=3) if len(set(bits)) == 2]
    laws = [sum(parts, ()) for parts in product(rows, repeat=branches)]
    assert len(laws) == report['policies'] == 6**branches
    questions = range(3*branches)

    # Explicitly try all legal queries, both replies and repetitions.
    # No volume bound, query ordering heuristic or symmetry quotient.
    @cache
    def win(state, d):
        if len(state) <= 1:
            return True
        if not d:
            return False
        for j in questions:
            for reply in (0, 1):
                remaining = tuple((p, e+(p[j] != reply)) for p, e in state if not e or p[j] == reply)
                if not win(remaining, d-1):
                    break
            else:
                return True
        return False

    root = tuple((p, 0) for p in laws)
    assert not win(root, depth-1)
    assert win(root, depth)
    n = win.cache_info().currsize
    win.cache_clear()
    # Independently inspect every branch of the JS tree, reconstructing
    # the number of inconsistent replies from the entire transcript.
    counts = {}
    def visit(node, replies):
        assert len(replies) <= depth
        eligible = [p for p in laws if sum(p[i] != bit for i, bit in replies) <= 1]
        if type(node) is int:
            assert len(eligible) == 1 and node == sum(v*2**j for j, v in enumerate(eligible[0]))
            k = str(len(replies))
            counts[k] = counts.get(k, 0)+1
            return
        j, no, yes = node
        assert len(eligible)>1 and type(j) is int and j in questions
        visit(no, replies+[(j, 0)])
        visit(yes, replies+[(j, 1)])
    visit(report['policy'], [])
    assert report['empty'] == 0 and counts == report['lengths']
    assert sum(counts.values()) == report['solved'] and str(depth) in counts
    print(branches, 'rows, optimum', depth, 'states by budget', n, 'recovered', sum(counts.values()), flush=True)
    return dict(branches=branches, minimum=depth, states=n, histories=sum(counts.values()))

if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    reports = json.loads((src/'questions.json').read_text())
    outcomes = [audit(r) for r in reports]
    assert [x['minimum'] for x in outcomes] == [6,11]
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    proof = check_file(src/'Meaning54.lean', 'Meaning54')
    assert proof['declarations'] == 15
    print(proof)
    body = json.dumps(dict(search=outcomes,lean=proof),indent=2)+'\n'
    if (src/'bounds.json').exists():
        assert body == (src/'bounds.json').read_text()
    (out/'bounds.json').write_text(body)
