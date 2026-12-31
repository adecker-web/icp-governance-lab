"""Forward-only extraction. Only unlabeled, alphabetized strings reach the encoder."""
import sys, json, runpy, re
import subprocess as sp
from pathlib import Path
import numpy as np
sys.path.insert(0, 'semantics54')
import features as f

src, out = Path('active55'), Path('build/55')
out.mkdir(parents=True,exist_ok=True)
def names(path):
    groups=json.loads(path.read_bytes())
    assert set(groups)==set('123456') and len(set(map(len,groups.values())))==1
    strings=[s for v in groups.values() for s in v]
    assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) for s in strings)
    return sorted(strings)

def check():
    seen=set()
    for d,n,count in [('semantics54','training',144),('semantics54','primary',72),('semantics54','transfer',36),
                      ('active55','pool',72),('active55','related',72),('active55','distant',36)]:
        a=names(Path(d,n+'.json'))
        assert count==len(a)==len(set(a)) and not seen.intersection(a)
        seen.update(a)
    assert len(seen)==432

def extract(part):
    assert part in ['pool','held']
    if part=='held':
        assert (src/'receipt.json').exists()
    seq=names(src/'pool.json') if part=='pool' else sorted(names(src/'related.json')+names(src/'distant.json'))
    old=runpy.run_path('semantics54/build.py')
    manifest=f.read('manifest.json')
    model=f.weights('semantics54',manifest['model'])
    assert f.sha(old['encode_vocab']())==manifest['vocabulary'] and f.sha(f.anchors())==manifest['base']
    f.compile_reader()
    data,_=f.bank(seq)
    old['compile_native']()
    pred=sp.check_output([f.out/'train','predict'],input=model+data)
    calls=np.frombuffer(pred,dtype='<i4').reshape(len(seq),4)
    assert calls.min()>=1 and calls.max()<=6
    raw=(json.dumps(dict(features=f.sha(data),calls=dict(zip(seq,calls.tolist(),strict=True))),
                    sort_keys=True,separators=(',',':'))+'\n').encode()
    name=part+'-votes.json'
    if (src/name).exists():
        assert (src/name).read_bytes()==raw
    (out/name).write_bytes(raw)
    print(part,len(seq),'inputs verified',f.sha(raw))
if __name__=='__main__':
    check()
    if sys.argv[1]!='check':extract(sys.argv[1])
