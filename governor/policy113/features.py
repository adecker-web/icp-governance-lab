"""Regenerate the Gen 2 readout inputs. Select coordinates using the fit lessons only."""
import hashlib, json, math, os, struct, subprocess as sp
from pathlib import Path

def encode(lines):
    work=Path('build/113')
    work.mkdir(exist_ok=True,parents=True)
    get=lambda f:hashlib.sha256(Path(f).read_bytes()).hexdigest()
    assert get('build/89/frozen.bin')==json.loads(Path('select88/basis.json').read_bytes())['root']
    assert Path('build/89/frozen.S').read_text()==Path('specialist/weights.S').read_text().replace('build/p5/q4.bin','build/89/frozen.bin')
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5',
            'policy113/encode.cpp','build/89/frozen.S','-o',work/'encode'],check=True)
    assert lines and all(t.isascii() and t.isprintable() and 0<len(t)<=216 for t in lines)
    raw=sp.check_output([work/'encode'],input=('\n'.join(lines)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='6'))
    assert len(raw)==len(lines)*576*4
    def scale(v):
        norm=math.sqrt(math.fsum(x*x for x in v))
        return [1024+round(1024*x/norm) for x in v]
    return [scale(v) for v in struct.iter_unpack('<576f',raw)]

def groups(src):
    groups=[]
    for line in Path('policy113/'+src+'.txt').read_text().splitlines():
        if line.startswith('# '): groups.append([])
        elif line: groups[-1].append(line)
    assert len(groups)==6
    return groups

def run():
    train=groups('lessons')
    tests=groups('holdout')
    packets=json.loads(Path('build/113/masked.json').read_bytes())
    assert all(set(p)=={'key','clauses'} for p in packets)
    tr=sum(train,[])
    te=sum(tests,[])
    motions=sum([p['clauses'] for p in packets],[])
    lines=tr+te+motions
    assert len(tr)==60 and len(te)==24 and len(set(lines))==len(lines)
    raw=encode(lines)
    # Coordinate choice uses only balanced training examples. Rank by between-class
    # variation divided by total variation. Store positive offsets for Motoko.
    def quality(col):
        x=[row[col] for row in raw[:len(tr)]]
        mu=sum(x)/len(x)
        b=sum((sum(x[i:i+10])/10-mu)**2 for i in range(0,len(tr),10))
        return b/(1+sum((v-mu)**2 for v in x))
    coords=sorted(range(576),key=quality,reverse=True)[:144]
    vec={s:[v[i] for i in coords] for s,v in zip(lines,raw)}
    out={'base':json.loads(Path('select88/basis.json').read_bytes())['root'],
         'coords':coords,'train':[vec[s] for s in tr],
         'cases':[dict(key=p['key'],x=[vec[s] for s in p['clauses']]) for p in packets]}
    for name,d in [('vectors',out),('held',[vec[s] for s in te])]:
        Path('build/113/'+name+'.json').write_text(json.dumps(d,separators=(',',':'))+'\n')
if __name__=='__main__': run()
