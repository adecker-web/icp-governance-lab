"""A hole in the filing sequence is missing evidence, not a quiet day."""
import importlib.util
from pathlib import Path

spec=importlib.util.spec_from_file_location('collect92',Path('intent92/fetch.py'))
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class Mock:
    def __init__(self):
        self.rows={145779+i:dict(proposal_id=145779+i,proposal_timestamp_seconds=1798866060+i,
            action='ExecuteNnsFunction',action_nns_function=action,payload={},votes='excluded',status='excluded')
            for i,action in enumerate(['ReviseElectedGuestosVersions','DeployGuestosToAllSubnetNodes','Other'])}
    def page(self,offset):
        return [self.rows[145781]]
    def fetch(self,lo,hi,offset):
        return self.rows

sample=Mock()
r=module.collect(sample)
assert len(r['times'])==3 and [x[2] for x in r['rows']]==['elect','deploy']
assert 'excluded' not in repr(r)
sample.rows[145780]['topic']='TOPIC_NEURON_MANAGEMENT'
assert len(module.collect(sample)['rows'])==1
for mode in ('gap','id','time'):
    broken=Mock()
    if mode=='gap':
        del broken.rows[145780]
    elif mode=='id':
        broken.rows[145780]['proposal_id']=145781
    else:
        broken.rows[145780]['proposal_timestamp_seconds']=100
    try:
        module.collect(broken)
    except AssertionError:
        continue
    raise AssertionError('accepted invalid '+mode)
print('Verified filing range, time order, action filtering and omission of votes and status.')
