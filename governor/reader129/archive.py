"""Read complete public NNS intervals. Pages are data, never commands."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import gzip,json,re,sys,subprocess as sp
sys.path.insert(0,'risk127')
import collect as projection
out=Path('build/129')
cache=out/'nns'
cache.mkdir(parents=True,exist_ok=True)
def page(n):
    f=cache/(str(n)+'.gz')
    if not f.exists():
        url='https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='+str(n)
        b=sp.check_output(['curl','--proto','=https','-fsS','--retry','3','--max-time','65',url])
        if not 0<len(b)<12000000:raise ValueError('Page size')
        assert len(json.loads(b)['data'])==100
        f.write_bytes(gzip.compress(b,compresslevel=1))
    return json.loads(gzip.decompress(f.read_bytes()))['data']
def load(low,high):
    head=page(0)[0]['proposal_id']
    assert head>=high
    rows={}
    def add(items):
        for p in items:
            i=p['proposal_id']
            if low<=i<=high:
                if i in rows and p['action']=='InstallCode':
                    assert all(rows[i][k]==p[k] for k in ('title','summary','action','payload'))
                rows[i]=p
    with ThreadPoolExecutor(4) as pool:
        for items in pool.map(page,range(max(0,head-high-3),head-low+1,98)):
            add(items)
    for i in range(30):
        m=set(range(low,high+1))-rows.keys()
        if not m:break
        add(page(max(0,head-max(m)-5-i)))
    assert len(rows)==high-low+1
    return [rows[i] for i in sorted(rows)]
def timeline():
    raw=load(134001,145778)
    older=json.loads(Path('impact128/older.json').read_bytes())['cases']
    later=json.loads(Path('risk127/records.json').read_bytes())['cases']
    all_cases=projection.project(raw)['cases']
    lookup={t['id']:t for t in all_cases}
    assert all(lookup[t['id']]==t for t in older+later)
    assert len(all_cases)==213
    targets=list(projection.targets)
    rows=[]
    for p in raw:
        if p['action']!='InstallCode':continue
        v=p['payload'];who=v['canister_id']
        if who not in targets:continue
        i=p['proposal_id']
        filed=int(p['proposal_timestamp_seconds'])
        finished=int(p['executed_timestamp_seconds'] or 0)
        assert filed>0 and (not finished or finished>filed)
        assert bool(finished)==(p['status']=='EXECUTED')
        c=lookup.get(i)
        terms=[] if c is None else sorted(set(re.findall('[a-z]{4,}',c['note'].lower())))
        hits=0 if c is None else len(set(terms).intersection(c['words']))
        rows.append([i,targets.index(who)+1,filed,finished,v['wasm_module_hash'],c['rev'] if c else '',len(terms),hits])
    cut=int(raw[-1]['proposal_timestamp_seconds'])
    return dict(interval=[134001,145778],cut=cut,rows=rows)
if __name__=='__main__':
    data=timeline()
    print('Complete interval',data['interval'],'target installs',len(data['rows']),'cut',data['cut'])
    (out/'timeline.json').write_text(projection.wire(data)+'\n')
    if '--verify' in sys.argv:assert data==json.loads(Path('reader129/timeline.json').read_bytes())
