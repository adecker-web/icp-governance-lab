"""Fit two causal readouts. Use only the first 480 rows during training."""
from pathlib import Path as P
import os,sys,shutil,json,hashlib,subprocess as sp
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
base=P('build/23/model')
src=base/'specialist'
def read(f):return json.loads(P('investigate33/'+f+'.json').read_bytes())
def confirm(path,b):
    f=P('investigate33/'+path)
    if f.exists():assert f.read_bytes()==b,'Different bytes for '+str(f)
    else:f.write_bytes(b)
def save(name,items):
    confirm(name+'.json',('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in items)+'\n]\n').encode())
def groups(path):
    return [p.splitlines() for p in P(path).read_text().strip().split('\n\n')]
def lessons():
    old=groups('ledger32/language.txt')
    new=groups('investigate33/extra.txt')
    tasks=groups('investigate33/briefs.txt')
    assert [len(x) for x in old]==[12]*5+[24] and list(map(len,new))==[10]*6
    assert list(map(len,tasks))==[6,6,6]
    blocks=json.loads(P('ledger32/blocks.json').read_text())[:480]
    rows=[]
    for k in range(6):
        for i,text in enumerate(old[k]+new[k]):
            begin=(i*47+k*31)%465
            group=blocks[begin:begin+15]
            v=amounts(group)
            m=k if k<5 else i%5
            task=(i+k)%3
            brief=tasks[task][(i//3+2*k)%6]
            for result in ([0,1] if k<5 else [2]):
                n=v[m]+(1 if result==1 else 0)
                rows.append(dict(text=text,start=group[0][0],end=group[-1][0],amount=str(n),
                     metric=m,brief=brief,route=k,finding=result,action=2+task if result==0 else result-1))
    assert len(rows)==254
    save('train',rows)
    return rows
def amounts(group):
    burn,mint,sent=[sum(int(r[3]) for r in group if r[2]==op) for op in ['burn','mint','send']]
    fees=sum(int(r[4]) for r in group)
    return [burn,mint,sent,fees,mint-burn-fees]
def forward(mode,rows):
    prompts=[]
    if mode!='fit':blocks={r[0]:r for r in read('blocks')}
    for r in rows:
        t,b,m=r['text'],r['brief'],r['metric']
        if mode=='fit':result=r['finding']
        else:
            group=[blocks[i] for i in range(r['start'],r['end']+1) if i in blocks] if 'refs' not in r else [blocks[i] for i in r['refs']]
            result=2 if len(group)!=r.get('length',r['end']-r['start']+1) else int(amounts(group)[m]!=int(r['amount']))
        assert 0<=m<5 and (t+b).isascii() and (t+b).isprintable() and len(t+b)<190
        prompts.append(t+'\t'+str(m)+str(result)+b+'\n')
    for name in ['native.cpp','infer.hpp']:shutil.copyfile('investigate33/'+name,src/name)
    flags=['-DFIT33'] if mode=='fit' else []
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',*flags,
            'specialist/native.cpp','build/p5/weights.o','-o','native33'],cwd=base,check=True)
    return sp.run(['./native33'],input=''.join(prompts).encode(),cwd=base,stdout=sp.PIPE,check=True).stdout
def fit():
    train=lessons()
    raw=forward('fit',train)
    print('Training states',hashlib.sha256(raw).hexdigest(),flush=True)
    x=np.frombuffer(raw,dtype='<f4').reshape(len(train),2,576).astype('float64')
    rows=[]
    for field,(k,n) in enumerate([('route',6),('action',5)]):
        mean=x[:,field].mean(axis=0)
        z=x[:,field]-mean
        gram=z@z.T
        reg=.01*np.trace(gram)/len(train)
        y=6*np.eye(n)[[r[k] for r in train]]
        beta=z.T@np.linalg.solve(gram+reg*np.eye(len(train)),y-y.mean(axis=0))
        rows.extend(np.vstack([beta,y.mean(axis=0)-mean@beta]).T)
    body=''.join(','.join(str(round(v*1e7)) for v in row)+'\n' for row in rows).encode()
    confirm('weights.csv',body)
    print('Two heads',hashlib.sha256(body).hexdigest())
def restore():
    a=[r.split(',') for r in P('investigate33/weights.csv').read_text().splitlines()]
    assert len(a)==11
    a.extend([r.split(',') for r in P('ledger32/weights.csv').read_text().splitlines()[:6]])
    assert len(a)==17 and all(len(r)==577 for r in a)
    (src/'weights33.hpp').write_text('static constexpr float weights33[17][577]={\n'+
        ''.join('{'+','.join((int(v)/1e7).hex()+'f' for v in row)+'},\n' for row in a)+'};\n')
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    restore()
    if '--test' in sys.argv:
        rows=read('cases')
        assert len(rows)==40
        assert not {r['text'] for r in rows}&{r['text'] for r in read('train')}
        outputs=[list(map(int,line.split())) for line in forward('test',rows).decode().splitlines()]
        assert len(outputs)==40 and all(len(y)==4 for y in outputs)
        save('outputs',outputs)
        print('Native predictions',len(outputs))
