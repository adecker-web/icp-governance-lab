"""Verify that a public receipt needs matching issuer, job, bytes, time and path."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path('stall89').resolve()))
from witness import witness,canonical,digest
from publish import REPO

proof={'source':'b'*40,'run':'1234','attempt':'2','url':f'https://github.com/{REPO}/actions/runs/1234/attempts/2'}
forecast={'phase88':{'id':145779},'phase89':{'paths':[]}}
proof['content']=digest(canonical(forecast))
raw={'forecast':forecast,'proof':proof}
job=dict(name='forecast',run_id=1234,run_attempt=2,head_branch='main',head_sha='b'*40,id=5601,
         workflow_name='Publish Phase 89 release forecasts',conclusion='success',
         steps=[dict(name='Confirm publication window',conclusion='success',completed_at='2027-01-02T05:01:00Z')])
commit='a'*40
log="2027-01-02T05:00:45Z Verified public data commit "+commit+" ['145779.json']"
def validate(j=job,data=raw,line=log):
    return witness(data,'145779.json',commit,j,line)
result=validate()
assert result['time']==1798866060 and result['record']==forecast
for field,value in [('head_sha','c'*40),('head_branch','alternate'),('conclusion','failure'),('run_attempt',1),('steps',[])]:
    try:
        validate(j={**job,field:value})
    except ValueError:
        continue
    raise AssertionError(field)
for change in [dict(line=log.replace('145779','145780')),dict(line=log.replace(commit,'d'*40)),
               dict(data={**raw,'proof':{**proof,'content':'wrong'}})]:
    try:
        validate(**change)
    except ValueError:
        continue
    raise AssertionError(change)
print('Verified public receipt binding and rejected wrong jobs, records, commits and content.')
