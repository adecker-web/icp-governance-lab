"""Use the unchanged Phase 113 encoder and coordinate selection for every comparison."""
from pathlib import Path
import json,sys
sys.path.insert(0,'policy113')
from features import encode
def groups(name,n):
    out=[]
    for s in Path(name+'.txt').read_text().splitlines():
        if s.startswith('# '):out.append([])
        elif s:out[-1].append(s)
    assert len(out)==6 and all(len(g)==n for g in out)
    return out
def run(mode):
    work=Path('build/114')
    work.mkdir(parents=True,exist_ok=True)
    v=json.loads(Path('policy113/vectors.json').read_bytes())
    src,n=('extra',10) if mode=='train' else ('exam',12)
    sentences=sum(groups('policy114/'+src,n),[])
    assert len(set(sentences))==len(sentences)
    x=[[row[i] for i in v['coords']] for row in encode(sentences)]
    (work/(src+'.json')).write_text(json.dumps(x,separators=(',',':'))+'\n')
if __name__=='__main__':
    assert sys.argv[1] in ['train','test']
    run(sys.argv[1])
