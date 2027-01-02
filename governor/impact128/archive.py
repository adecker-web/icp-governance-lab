"""Reapply the published release-note projection to the preceding 5,000 IDs."""
from pathlib import Path
import sys, json, re
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'risk127')
import collect as src
out=Path('build/128')
src.root=out
def read_interval():
    head=src.page(0)[0]['proposal_id']
    d={}
    def load(page):
        for p in page:
            k=p['proposal_id']
            if 134001<=k<=139000:
                if k in d and p['action']=='InstallCode':
                    assert all(p[f]==d[k][f] for f in ('title','summary','action','payload'))
                d[k]=p
    with ThreadPoolExecutor(4) as pool:
        for page in pool.map(src.page,range(max(0,head-139001),head-134000,98)):
            load(page)
    for i in range(18):
        missing=set(range(134001,139001))-d.keys()
        if not missing:break
        load(src.page(max(0,head-max(missing)-6-i)))
    assert len(d)==5000,len(d)
    rows=src.project([d[i] for i in sorted(d)])
    prior=json.loads(Path('risk127/records.json').read_bytes())['cases']
    norm=lambda s:re.sub('[^a-z0-9]+',' ',s.lower()).strip()
    def reason(p):
        if not norm(p['note']):return 'empty'
        for key in ('rev','wasm','note'):
            value=lambda x:norm(x[key]) if key=='note' else x[key]
            if any(value(p)==value(x) for x in prior):return key
        return None
    cases=[]
    for p in rows['cases']:
        why=reason(p)
        if why:
            rows['counts'][why]=rows['counts'].get(why,0)+1
        else:cases.append(p)
    return dict(interval=[134001,139000],counts=rows['counts'],cases=cases)
if __name__=='__main__':
    data=read_interval()
    src.save('older',data)
    print(data['counts'],len(data['cases']),'kept')
    if '--verify' in sys.argv:assert data==json.loads(Path('impact128/older.json').read_bytes())
