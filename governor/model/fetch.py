"""Optional recovery of the two Dashboard API windows used by prepare.py.
Run from governor/. Save mutable responses under build/ and compare features
without changing the reference CSV or sending any credentials.
"""
import json
from pathlib import Path
import subprocess
import sys
import time
from tempfile import TemporaryDirectory

base = 'https://ic-api.internetcomputer.org/api/v3/proposals?limit=100'
root = Path('build')
root.mkdir(exist_ok=True)
with TemporaryDirectory(dir=root) as tmp:
    paths = []
    for name, topic, lower in [('recent', '', 144179),
                               ('motions', '&include_topic=TOPIC_GOVERNANCE', 140000)]:
        dest = Path(tmp, name)
        dest.mkdir()
        paths.append(str(dest.resolve()))
        for offset in range(0, 50000, 100):
            raw = subprocess.check_output([
                'curl', '--fail', '--silent', '--show-error', '--retry', '2',
                '--max-time', '40', base + topic + '&offset=' + str(offset)])
            data = json.loads(raw)['data']
            if not data:
                break
            (dest / f'{offset:05}.json').write_bytes(raw)
            if min(int(p['proposal_id']) for p in data) <= lower:
                break
            time.sleep(0.25)
        else:
            raise RuntimeError('API window is too far back for this fetch limit')
    Path(tmp, 'model').mkdir()
    subprocess.run([sys.executable, str(Path('model/prepare.py').resolve()), *paths],
                   cwd=tmp, check=True)
    new = Path(tmp, 'model/features.csv').read_bytes()
    (root / 'refetched.csv').write_bytes(new)
    old = Path('model/features.csv').read_bytes()
    if old != new:
        sys.exit('Public data changed or has gaps. Compare build/refetched.csv with model/features.csv.')
    print('Public API features match model/features.csv.')
