"""Fetch the public Governance topic only. Cache responses outside releases."""
import json,pathlib,subprocess,time,sys
cache=pathlib.Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
url='https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&include_topic=TOPIC_GOVERNANCE'
items=[]
for offset in range(0,10000,100):
    path=cache/f'page-{offset}.json'
    if not path.exists():
        data=subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','40',url+f'&offset={offset}'])
        assert 'data' in json.loads(data)
        path.write_bytes(data)
        time.sleep(.3)
    obj=json.loads(path.read_bytes())
    rows=obj['data']
    assert all(r['topic']=='TOPIC_GOVERNANCE' for r in rows)
    items.extend(rows)
    if len(items)>=obj['total_proposals']:break
print(len(items),len(set(r['proposal_id'] for r in items)))
assert len(items)==len(set(r['proposal_id'] for r in items))==obj['total_proposals']
