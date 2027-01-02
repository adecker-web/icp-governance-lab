"""Regenerate the frozen Gen 2 release-note features with the Phase 89 encoder."""
import hashlib, json, math, os, struct, subprocess
from pathlib import Path

def get(name):
    return json.loads(Path(name+'.json').read_bytes())
def sha(b):
    return hashlib.sha256(b).hexdigest()
def run():
    assert sha(Path('build/89/frozen.bin').read_bytes())==get('select88/basis')['root']
    notes={d['id']:d for d in get('forecast87/notes')['list']}
    dataset=get('recall109/input')
    ids=[r['id'] for group in ('train','fresh','replay') for r in dataset[group]]
    assert len(set(ids))==len(ids)==75
    lines=[notes[k]['text'] for k in ids]
    assert all(t.isascii() and t.isprintable() and 0<len(t)<=138 for t in lines)
    raw=subprocess.check_output(['build/89/encode-frozen'],input=('\n'.join(lines)+'\n').encode(),
                                 env=dict(os.environ,OMP_NUM_THREADS='6'))
    assert len(raw)==75*578*4
    rows=[]
    known=get('stall89/scores')
    for i,k in enumerate(ids):
        yes,no,*v=struct.unpack_from('<578f',raw,i*578*4)
        assert round(10000/(1+math.exp(no-yes)))==known[str(k)]
        length=math.sqrt(math.fsum(a*a for a in v))
        rows.append([k,*[round(a/length*32767) for a in v]])
    p=Path('build/109/features.json')
    p.parent.mkdir(exist_ok=True,parents=True)
    p.write_text(json.dumps(rows,separators=(',',':'))+'\n')
    print('Verified 75 frozen scores and quantized 576 features per release',sha(p.read_bytes()))
    if Path('recall109/features.json').exists():
        assert p.read_bytes()==Path('recall109/features.json').read_bytes()
if __name__=='__main__':
    run()
