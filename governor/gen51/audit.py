"""Rebuild the Lean obligations independently of the JavaScript evidence reader."""
from data import src, out, save, json, sys, sp
from collections import Counter
sys.path.insert(0,'learn45')
from verify import check_file
topics = 'supply reserve power budget principal maturity backing owners'.split()


def fields(signal):
    if signal['type'] != 'owners':
        return [v for v in signal['values'] if v is not None]
    # These nine fixtures use exactly one path from each seat through an agency
    # to a controller. Fail on an unexpected graph instead of assuming independence.
    index = {r['id']: r for r in signal['records']}
    assert len(index) == len(signal['records']) and len(signal['seats']) == 7
    counts, yes = Counter(), set()
    for seat in signal['seats']:
        name = seat['entity']
        for kind in ('entity','entity','root'):
            if name not in index:
                return []
            record = index[name]
            assert record['verified'] and record['source'] and record['epoch'] == signal['epoch']
            assert kind == record['kind']
            if kind == 'root':
                assert not record['parents']
            else:
                name, = record['parents']
        counts[name] += 1
        if seat['yes']:
            yes.add(name)
    return [max(counts.values()),len(yes)]


def audit():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    core = check_file(src/'Gate51.lean','Gate51','Gate51')
    assert core['declarations'] == 8
    cases = json.loads((out/'cases.json').read_bytes())[118:]
    reports = json.loads((out/'results.json').read_bytes())['rows'][118:]
    assert len(reports) == len(cases) == 72
    lines = ['import Gate51','open Gen51 Gen51.Call','']
    for row, report in zip(cases,reports):
        assert report['id'] == row['id'] and report['goal'] == row['goal']
        signal, calls = row['signal'], report['calls']
        key = ['proceed','hold','defer'][row['goal']]
        assert key == calls['rules'].lower()
        name = 'case' + row['id']
        term = f"proof {topics.index(signal['type'])} {fields(signal)}"
        lines.extend([f"theorem {name} : {term} = {key} ∧",
            f"    combine {calls['technical'].lower()} ({term}) = {calls['combined'].lower()} := by decide",
            '#print axioms ' + name,''])
    save('Decisions51.lean','\n'.join(lines).encode())
    replay = check_file(out/'Decisions51.lean','Decisions51')
    assert replay['declarations'] == 72
    print('Lean policy and matched cases',core,replay)


if __name__ == '__main__':
    audit()
