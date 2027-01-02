"""Regenerate the Gen 2 readout inputs. Select coordinates using earlier seed titles only."""
import hashlib, json, math, os, struct, subprocess as sp
from pathlib import Path

def encode(lines):
    work=Path('build/112')
    work.mkdir(exist_ok=True,parents=True)
    get=lambda f:hashlib.sha256(Path(f).read_bytes()).hexdigest()
    assert get('build/89/frozen.bin')==json.loads(Path('select88/basis.json').read_bytes())['root']
    assert Path('build/89/frozen.S').read_text()==Path('specialist/weights.S').read_text().replace('build/p5/q4.bin','build/89/frozen.bin')
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5',
            'proof112/encode.cpp','build/89/frozen.S','-o',work/'encode'],check=True)
    assert lines and all(t.isascii() and t.isprintable() and 0<len(t)<=138 for t in lines)
    raw=sp.check_output([work/'encode'],input=('\n'.join(lines)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='6'))
    assert len(raw)==len(lines)*576*4
    def scale(v):
        norm=math.sqrt(math.fsum(x*x for x in v))
        return [1024+round(1024*x/norm) for x in v]
    return [scale(v) for v in struct.iter_unpack('<576f',raw)]

def datasets():
    get=lambda f:json.loads(Path(f+'/requests.json').read_bytes())
    recent=get('transitions77')
    pool=get('interactions78')+[r for r in recent if r['id']<=145000]
    test=[r for r in recent if r['id']>145000 and r['kind']!='motion']
    assert len(test)==216
    used={r['title'] for r in test}
    t0=min(r['filed'] for r in test)
    train=[]
    for k in ['engine','guest','members']:
        group=[]
        for r in sorted(pool,key=lambda r:(r['filed'],r['id']),reverse=True):
            s=r['title']
            if (r['filed']>=t0 or r['kind']!=k or s in used or not s.isascii()
                or not s.isprintable() or not 0<len(s)<=138):
                continue
            used.add(s)
            group.append(r)
            if len(group)==30:break
        assert len(group)==30
        train+=group[::-1]
    return train,test

if __name__=='__main__':
    train,test=datasets()
    docs=train+test
    h=encode([r['title'] for r in docs])
    def separation(j):
        sums=[sum(h[n+i][j] for i in range(8)) for n in (0,30,60)]
        return 3*sum(v*v for v in sums)-sum(sums)**2
    columns=sorted(range(576),key=lambda j:(-separation(j),j))[:96]
    obj=dict(columns=columns,rows=[[r['id']]+[v[j] for j in columns] for r,v in zip(docs,h,strict=True)])
    data=(json.dumps(obj,separators=(',',':'))+'\n').encode()
    Path('build/112/features.json').write_bytes(data)
    print(len(train),len(test),hashlib.sha256(data).hexdigest())
