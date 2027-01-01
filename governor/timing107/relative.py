"""Prepare a compact native head and text-only agreement test."""
import json
import sys
from pathlib import Path
import numpy as np

root = Path(sys.argv[1])
a = np.loadtxt('specialist/adapter.csv', dtype=np.int64, delimiter=',')
b = np.concatenate([group[:-1]-group[-1] for group in np.split(a, [6, 12])])
assert b.shape == (12, 577)
with Path('build/p5/relative.hpp').open('w') as f:
    f.write('static constexpr float relative[12][577]={\n')
    for row in b:
        f.write('{'+','.join(float(x/1e7).hex()+'f' for x in row)+'},\n')
    f.write('};\n')
data = json.loads((root/'timing107/input.json').read_text())
ids = [v['id'] for g in ('train','fresh','replay') for v in data[g]]
filings = json.loads((root/'build/87/public-filings.json').read_text())
index = {v[0]:v for v in filings}
assert len(set(ids)) == 75
with Path('cases.tsv').open('a') as f:
    for i in ids:
        title, summary = index[i][3:5]
        text = ' '.join((title[:100]+' '+summary[:310]).split())
        assert len(text.encode()) < 1700 and '\x00' not in text
        f.write('0 0 0\t'+text+'\tGuestOS release. No independent rollout evidence supplied.\n')
