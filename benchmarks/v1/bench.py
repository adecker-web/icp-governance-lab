"""Run locked, task-specific comparisons from repository root with no network."""
import csv
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

base=Path(__file__).resolve().parents[2]
os.chdir(base)
suite=Path('benchmarks/v1')
pins=json.loads((suite/'manifest.json').read_text())
if not __debug__:
    sys.exit('Run with Python assertions enabled')
for file,expected in pins.items():
    if hashlib.sha256(Path(file).read_bytes()).hexdigest()!=expected:
        sys.exit('Frozen file changed: '+file)
def rows(name):
    with open(name, newline='') as f:
        return list(csv.DictReader(f))
held=rows('reports/holdout.csv')
assert len(held)==len({r['proposal_id'] for r in held})==108
assert sum((r['outcome']!='rejected')==(r['transformer_call']=='adopt') for r in held)==70
archive=rows('governor/hybrid/replay.csv')
assert len({r['id'] for r in archive})==len(archive)==62
assert sum(r['hybrid']=='Reject' for r in archive)==2
peak=max(rows('reports/scaling.csv'),key=lambda r:int(r['params']))
assert int(peak['params'])==555263128 and int(peak['first_instructions'])==39992534497
out=json.loads(subprocess.check_output(['node',suite/'replay.mjs']))
print('Verified',len(pins),'locked inputs, reference outputs and scoring files')
print('108 historical decisions, 70 matches. 62 historical upgrades, 2 rejection recommendations.')
for name,result in out.items():
    print(name,json.dumps(result))
if '--native' in sys.argv:
    import tempfile,shutil
    with tempfile.TemporaryDirectory() as tmp:
        t=Path(tmp)
        for name in ['src','tests','data','tools','reports','builds']:
            shutil.copytree(name,t/name)
        for name in ['Makefile','trainer.did']:
            shutil.copy(name,t/name)
        for target in ['test','wasm-test']:
            subprocess.run(['make',target],cwd=t,check=True)
        size=(t/'build/trainer.wasm').stat().st_size
        summary=f"""### Governance Lab v1 regression checks

| Check | Result |
| --- | --- |
| Native C++ and demo Wasm | Passed |
| Fresh C++ demo Wasm | {size:,} bytes |
| Historical Standard measurement at width 8,204 | {int(peak['first_instructions']):,} instructions |
| Forecast replay | {out['forecast']['n']} checks |
| Altered or unavailable extraction records deferred | {out['registry']['mutations']:,} |
| Integrated reviewer | {out['integrated']['call']['unsafe']} unsafe approvals on the frozen 124-case set |

Instruction counts come from the archived on-chain run. CI runs locally and does not measure new IC instructions.
"""
        print(summary)
        if os.getenv('GITHUB_STEP_SUMMARY'):
            with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:
                f.write(summary)
