"""Make signed, normalized integer features. Exact-byte check after decompression."""
import hashlib,base64,zlib,subprocess as sp,sys,os,json
from pathlib import Path
import numpy as np
from encode import groups
work=Path('build/114')
def read(n): return json.loads(Path(n+'.json').read_bytes())
def load(n):
    d=read('policy114/'+n)
    b=zlib.decompress(base64.b64decode(d['values']))
    assert hashlib.sha256(b).hexdigest()==d['digest']
    return np.frombuffer(b,dtype='<i2').reshape(-1,1152)
def generate(mode):
    src=read('policy113/vectors')
    assert hashlib.sha256(Path('build/89/frozen.bin').read_bytes()).hexdigest()==src['base']
    assert Path('build/89/frozen.S').read_text()==Path('specialist/weights.S').read_text().replace('build/p5/q4.bin','build/89/frozen.bin')
    if mode=='fit':
        a,b=groups('policy113/lessons',10),groups('policy114/extra',10)
        xs=sum([g+h for g,h in zip(a,b)],[])
        expected=[x for i in range(6) for vs in [src['train'],read('policy114/extra')] for x in vs[i*10:i*10+10]]
    elif mode=='review':
        xs=sum(groups('policy113/holdout',4)+groups('policy114/exam',12),[])+sum([p['clauses'] for p in read('policy113/masked')],[])
        expected=read('policy113/held')+read('policy114/exam')+sum([p['x'] for p in src['cases']],[])
    elif mode=='confirm':
        xs=sum(groups('policy114/confirm',10),[])
        expected=None
    else:raise ValueError()
    assert all(x.isascii() and x.isprintable() for x in xs)
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5','policy114/pool.cpp','build/89/frozen.S','-o',work/'pool'],check=True)
    raw=sp.check_output([work/'pool'],input=('\n'.join(xs)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='6'))
    x=np.frombuffer(raw,dtype='<f4').reshape(len(xs),2,576).astype(float)
    v=np.rint(x*1024/np.linalg.norm(x,axis=2,keepdims=True)).astype('<i2').reshape(len(xs),1152)
    if expected is not None:assert np.array_equal(v[:,src['coords']]+1024,expected)
    data=v.tobytes()
    d=dict(digest=hashlib.sha256(data).hexdigest(),values=base64.b64encode(zlib.compress(data,9)).decode())
    fn='pool-'+mode
    (work/(fn+'.json')).write_text(json.dumps(d,separators=(',',':'))+'\n')
    if Path('policy114/'+fn+'.json').exists():assert np.array_equal(load(fn),v)
    print(mode,len(xs),d['digest'])
if __name__=='__main__':
    for mode in sys.argv[1:]:generate(mode)
