"""Open, ID-bounded NNS samples. Only use the title and the target operation."""
from pathlib import Path
import argparse
import json
import subprocess
import time
import hashlib

def page(offset):
    url = f'https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset={offset}'
    data = subprocess.check_output(['curl', '-fsSL', '--max-time', '75', '--retry', '3', url])
    values = json.loads(data)['data']
    assert values and all(int(a['proposal_id']) > int(b['proposal_id']) for a, b in zip(values, values[1:]))
    return values

def fetch(lo, hi, offset):
    found = {}
    high = False
    for _ in range(42):
        batch = page(offset)
        a, b = [int(batch[i]['proposal_id']) for i in (0, -1)]
        if not high and (a < hi or b > hi):
            offset = max(0, offset + a - hi - 12)
            continue
        if high:
            # Require overlap so that a page boundary cannot silently lose an ID.
            assert previous in [int(x['proposal_id']) for x in batch]
        high = True
        for row in batch:
            n = int(row['proposal_id'])
            if lo <= n <= hi:
                found[n] = row
        if b <= lo:
            return found
        previous, offset = b, offset + 90
        time.sleep(.25)
    raise RuntimeError('Incomplete pagination')

def save(name, data):
    content = (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode()
    (out / (name + '.json')).write_bytes(content)
    print(name, len(data), hashlib.sha256(content).hexdigest())

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('split', choices=('train', 'test'))
    split = parser.parse_args().split
    lo, hi, offset = (139001, 140600, 5160) if split == 'train' else (142001, 142800, 2960)
    out = Path('build/74')
    out.mkdir(exist_ok=True, parents=True)
    data = fetch(lo, hi, offset)
    text, keys, excluded = [], [], []
    for n, r in sorted(data.items()):
        if r.get('topic') == 'TOPIC_NEURON_MANAGEMENT' or r.get('action') == 'ManageNeuron':
            excluded.append(n)
            continue
        target = r.get('action_nns_function') if r.get('action') == 'ExecuteNnsFunction' else r.get('action')
        text.append([n, r.get('title') or ''])
        keys.append([n, target or 'Unspecified'])
    save(split + '-titles', text)
    save(split + '-key', keys)
    save(split + '-window', dict(lo=lo, hi=hi, missing=sorted(set(range(lo, hi+1))-set(data)), excluded=excluded))
