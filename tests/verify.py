"""Check the recorded runs against a fresh C++ replay, using only stdlib."""
from pathlib import Path
import json
def log(k):return [json.loads(s) for s in Path('reports',k+'.jsonl').read_text().splitlines()]
def read(n):return json.loads(Path('data',n+'.json').read_text())
v=Path('build/replay.txt').read_text().splitlines()
assert 'pretrained 6980 2054728247' in v and int(v[11].split()[-1])==2297676983
scores=[float(s.split()[2]) for s in v if s.startswith('test ')]
assert len(scores)==len(read('test'))==108
for tag in ['standard','nano','verifyStandard','verifyNano']:
    rows=log(tag)
    assert rows[-1]['method']=='forecast'
    actual=rows[-1]['result']
    assert len(actual)==len(scores)
    assert max(abs(p*1e6-q) for p,q in zip(scores,actual))<=1.1
    if tag.startswith('verify'):
        assert rows[0]['result']['runner_disabled']
        assert rows[1]['result']['decision']=='abstain'
        assert rows[0]['result']['last']['fp']==2297676983
    else:
        assert rows[-2]['result']['fp']==2297676983
        assert rows[-2]['result']['lm']==6980 and rows[-2]['result']['ballots']==2420
bad=log('standardlimit')
assert len(bad)==3 and '40000000000' in bad[1]['failure']
assert bad[0]['result']==bad[2]['result']['last']
assert bad[0]['result']['width']==8205
assert all(s['date']<'2026-01-01' for s in read('train'))
assert all(s['date']>='2026-01-01' and not s['same_features'] for s in read('test'))
assert len(read('lm-train'))==6980 and len(read('train'))==605
assert len(read('words'))==1024
for item in read('test')+read('train'):
    assert len(item['x'])==2
    assert all(1<=len(ids)<=24 and all(2<=v<1024 for v in ids) for ids in item['x'])
assert all(2<=v<1024 for triple in read('lm-train')+read('lm-test') for v in triple)
print('Verified native replay, all 108 forecasts, split, policy output and recorded rollback.')
