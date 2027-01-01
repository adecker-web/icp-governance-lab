"""Collect first-filing evidence or run the three exact decoder binaries on a new note."""
import json,sys,hashlib
from pathlib import Path
dest=Path("build/88")
sys.path.insert(0,str(Path('equivalence74').resolve()))
import fetch
if sys.argv[1:]==['fetch']:
    lo=145779
    hi=int(fetch.page(0)[0]['proposal_id'])
    assert hi>=lo-1
    rows=[]
    for start in range(lo,hi+1,500):
        stop=min(hi,start+499)
        a=fetch.fetch(start,stop,max(0,hi-stop-12))
        assert sorted(a)==list(range(start,stop+1))
        for i,r in sorted(a.items()):
            k=r.get('action_nns_function') if r.get('action')=='ExecuteNnsFunction' else r.get('action')
            if k=='ReviseElectedGuestosVersions' and r.get('topic')!='TOPIC_NEURON_MANAGEMENT':
                rows.append([i,int(r['proposal_timestamp_seconds']),'elect',r.get('title') or '',
                             r.get('summary') or '',r.get('url') or '',r['payload']])
    fetch.out=dest
    fetch.save('new-files',dict(lo=lo,hi=hi,rows=rows))
elif sys.argv[1:]==['predict']:
    from decoder import read, probability, run, names, src
    checks=[read(src/'basis.json')['root']]+[x['checkpoint'] for x in read(src/'decoder.json')['weights']]
    result=[]
    line=sys.stdin.read()
    for name,expected in zip(names,checks,strict=True):
        path=Path('build/51/gen2.bin') if name=='frozen' else dest/(name+'.bin')
        assert hashlib.sha256(path.read_bytes()).hexdigest()==expected
        result.append(probability(run(dest/('encode-'+name),[line]))[0])
    print(json.dumps(result))
else:
    raise ValueError('expected fetch or predict')
