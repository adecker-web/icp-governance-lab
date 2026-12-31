"""Fit two causal readouts. Use only the first 480 rows during training."""
from pathlib import Path as P
import os,sys,shutil,json,hashlib,subprocess as sp
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
base=P('build/23/model')
src=base/'specialist'
def read(f):return json.loads(P('ledger32/'+f+'.json').read_bytes())
def confirm(path,b):
    f=P('ledger32/'+path)
    if f.exists():assert f.read_bytes()==b,'Different bytes for '+str(f)
    else:f.write_bytes(b)
def save(name,items):
    confirm(name+'.json',('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in items)+'\n]\n').encode())
def data(row,blocks):
    if 'cash' in row:
        g,n,a=row['cash']
        return f"Claim USD {row['amount']}. Gross {g}, nodes {n}, reviewers {a}."
    def ref(h):
        if 'transfer' in row:return f"send {row['transfer']} fee 0"
        if h not in blocks:return 'missing'
        _,_,op,a,f=blocks[h]
        return f'{op} {a} fee {f}'
    return f"Claim e8s {row['amount']}. "+', '.join(map(ref,row['heights']))+'.'
def lessons():
    words=[p.splitlines() for p in P('ledger32/language.txt').read_text().strip().split('\n\n')]
    assert list(map(len,words))==[12]*5+[24]
    blocks=read('blocks')[:480]
    index={b[0]:b for b in blocks}
    train=[]
    for route,phrases in enumerate(words):
        pool=[b for b in blocks if b[2] in [('burn',),('mint',),('send',),('approve','send'),('mint','burn','send','approve'),('mint','burn','send')][route]]
        for i,text in enumerate(phrases):
            first=pool[(i*37+route)%len(pool)]
            if route==3 and i%3==0:first=blocks[126+i]
            group=[first]
            if i%3!=0:
                b=blocks[[90,337,203,132,40,225,345][i%7]]
                if b!=first:group.append(b)
            heights=[b[0] for b in group]
            v=[sum(int(b[3]) for b in group if b[2]==op) for op in ['burn','mint','send']]
            v.extend([sum(int(b[4]) for b in group)])
            v.extend([v[1]-v[0]-v[3],int(first[3])])
            for action in ([2] if route==5 else [0,1]):
                true=v[route]
                fake=[true+1,true+10000,0,-true,true*10,true-v[3]][i%6]
                n=true if action!=1 else (fake if fake!=true else true-1)
                train.append(dict(text=text,heights=heights,amount=str(n),route=route,action=action))
    assert len(train)==144
    save('train',train)
    return train,index
def forward(mode,rows,index):
    prompts=[]
    for row in rows:
        t=row['text']
        x=data(row,index)
        assert t.isascii() and t.isprintable() and 0<len(t)<=165 and len(t+x)<505
        prompts.append(t+'\t'+x+'\n')
    for name in ['native.cpp','infer.hpp']:shutil.copyfile('ledger32/'+name,src/name)
    flags=['-DFIT32'] if mode=='fit' else []
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',*flags,
            'specialist/native.cpp','build/p5/weights.o','-o','native32'],cwd=base,check=True)
    return sp.run(['./native32'],input=''.join(prompts).encode(),cwd=base,stdout=sp.PIPE,check=True).stdout
def fit():
    train,index=lessons()
    raw=forward('fit',train,index)
    print('Training states',hashlib.sha256(raw).hexdigest(),flush=True)
    x=np.frombuffer(raw,dtype='<f4').reshape(len(train),2,576).astype('float64')
    rows=[]
    for field,(k,n) in enumerate([('route',6),('action',3)]):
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
    a=[r.split(',') for r in P('ledger32/weights.csv').read_text().splitlines()]
    assert len(a)==9 and all(len(r)==577 for r in a)
    (src/'weights32.hpp').write_text('static constexpr float weights32[9][577]={\n'+
        ''.join('{'+','.join((int(v)/1e7).hex()+'f' for v in row)+'},\n' for row in a)+'};\n')
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    restore()
    if '--test' in sys.argv:
        rows=read('claims')
        assert len(rows)==42 and not {r['text'] for r in rows}&{r['text'] for r in read('train')}
        assert all((41215480<=h<=41216040 or h>41216211) for r in rows for h in r['heights'])
        outputs=[list(map(int,line.split())) for line in forward('test',rows,{b[0]:b for b in read('blocks')}).decode().splitlines()]
        assert len(outputs)==42 and all(len(y)==3 for y in outputs)
        save('outputs',outputs)
        print('Native predictions',len(outputs))
