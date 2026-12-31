"""Freeze public filing times and topics. Omit ballots, proposer data, titles and payloads."""
import csv,json,subprocess as sp,time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
out=Path('build/63')
out.mkdir(parents=True,exist_ok=True)
def page(offset):
    cache=out/('page-%d.json'%offset)
    if not cache.exists():
        url='https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='+str(offset)
        data=json.loads(sp.check_output(['curl','--max-time','50','--retry','3','-sfSL',url]))['data']
        cache.write_text(json.dumps([[int(x['proposal_id']),int(x['proposal_timestamp_seconds']),x['topic']] for x in data]))
        time.sleep(.3)
    return json.loads(cache.read_bytes())
rows={}
with ThreadPoolExecutor(4) as pool:
    for batch in range(0,50000,1000):
        for data in pool.map(page,range(batch,batch+1000,100)):
            for n,t,k in data:
                if 140779<=n<=145778:
                    assert rows.setdefault(n,(t,k))==(t,k)
        if len(rows)==5000:break
assert sorted(rows)==list(range(140779,145779))
rows={n:v for n,v in rows.items() if v[1]!="TOPIC_NEURON_MANAGEMENT"}
ids=sorted(rows)
assert all(rows[i][0]<=rows[j][0] for i,j in zip(ids,ids[1:]))
with open('predict/frame.csv') as f:
    for r in csv.DictReader(f):assert rows[int(r['id'])][0]==int(r['filed'])
raw='id,filed,topic\n'+''.join(f'{i},{t},{k}\n' for i,(t,k) in sorted(rows.items()))
src=Path('forecast63/filings.csv')
if src.exists():assert raw==src.read_text()
(out/'filings.csv').write_text(raw)
print(len(rows),sorted(set(k for t,k in rows.values())))
