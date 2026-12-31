"""Verify boundary handling against the frozen proposal frame and synthetic events."""
import sys
from pathlib import Path
import json
sys.path.insert(0,'outlook64')
from sources import aggregate,first,day,week,history,root,bytesof

samples=json.loads((root/'daily.json').read_bytes())
spec=json.loads((root/'model.json').read_bytes())
events=history()
for row in spec['rows']:
    a=row[0]
    assert aggregate(a-10*day,samples,events)['values']==row[2:14]
    assert aggregate(a,samples,events)['values'][:6]==row[14:]
a=first-10*day
b=a+week
days=samples[-8:]
prior=[1,a-10,a-9,0,3,'a'*40,'b'*40,7000]
failed=[2,a,a+1,1,3,'a'*40,'b'*40,0]
executed=[3,a+1,a+2,0,3,'a'*40,'b'*40,5000]
excluded=[4,a+2,b,1,0,'','',0]
def run(records):
    return aggregate(a,days,records)
assert run([prior,failed,executed,excluded])['failed']==[2]
assert run([prior,failed,executed,excluded])['rollback']==[[1,3]]
assert run([prior,failed])['rollback']==[]
assert run([prior,executed[:5]+['c'*40,'b'*40,1000]])['rollback']==[]
assert run([prior,executed[:7]+[7000]])['rollback']==[]
assert run([prior[:1]+[a-week,a-week+1]+prior[3:],executed])['rollback']==[]
assert run([prior[:1]+[a-week,a-week+2]+prior[3:],executed])['rollback']==[[1,3]]
assert run([prior,executed,excluded])['failed']==[]
assert run([prior,executed,excluded])['values'][9]==1
for missing in (days[:-1],days[1:],days[:3]+days[4:]):
    try:
        aggregate(a,missing,[])
    except AssertionError:
        continue
    raise RuntimeError('incomplete series accepted')
for record in json.loads(Path('outlook64/reports/ledger.json').read_bytes())['records'][1:]:
    data=record['period']
    assert data['summary']==aggregate(data['summary']['start'],data['days'],data['events'])
print('Recomputed the frozen history and weekly records. Boundary and rollback examples passed.')
