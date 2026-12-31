"""Fit a goal classifier and a context-dependent proposal head on the SSGI decoder."""
import os,sys,json,hashlib,subprocess as sp,shutil
from pathlib import Path as P
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
src=P('valuation35')
m=P('build/23/model')
s=m/'specialist'
out=P('build/35')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(name):return json.loads((src/(name+'.json')).read_text())
def freeze(path,b):
    if path.exists():assert path.read_bytes()==b,'Different bytes for '+str(path)
    else:path.write_bytes(b)
def save(name,rows):
    freeze(src/(name+'.json'),('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n').encode())
def lessons():
    groups=(src/'lessons.txt').read_text().strip().split('\n\n')
    assert len(groups)==5 and all(len(g.splitlines())==24 for g in groups)
    return [(i,line) for i,g in enumerate(groups) for line in g.splitlines()]
def check():
    for f in ('codec.hpp','transformer.hpp','weights.S'):
        assert (s/f).read_bytes()==P('specialist',f).read_bytes()
    for f,h in zip(['q4.bin','vocab.bin','positions.hpp'],['bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285','cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33','60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5']):
        assert sha((m/'build/p5'/f).read_bytes())==h
    shutil.copyfile(src/'infer.hpp',s/'infer.hpp')
def forward(data,embed=False):
    check()
    assert all(0<=i<=624 and 0<len(t)<180 and t.isprintable() and t.isascii() for i,t in data)
    shutil.copyfile(src/'native.cpp',s/'native.cpp')
    sp.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp']+(['-DEMBED35'] if embed else [])+
           ['specialist/native.cpp','build/p5/weights.o','-o','native35'],check=True,cwd=m)
    b=''.join(str(i)+'\t'+t+'\n' for i,t in data).encode()
    return sp.run(['./native35'],input=b,check=True,cwd=m,stdout=sp.PIPE).stdout
def embed():
    data=lessons()
    assert len(set(t for i,t in data))==120
    b=forward([(0,t) for _,t in data],True)
    assert len(b)==120*576*4
    (out/'hidden.f32').write_bytes(b)
    print('Training states',sha(b),flush=True)
if __name__=='__main__' and '--embed' in sys.argv:embed()

def ridge(x,labels,penalty):
    avg=x.mean(0)
    z=x-avg
    y=6*np.eye(5)[labels]
    gram=z@z.T if len(z)<z.shape[1] else z.T@z
    lam=penalty*np.trace(gram)/len(z)
    a=gram+lam*np.eye(len(gram))
    w=z.T@np.linalg.solve(a,y-y.mean(0)) if len(z)<z.shape[1] else np.linalg.solve(a,z.T@(y-y.mean(0)))
    return np.vstack([w,y.mean(0)-avg@w]).T

def allowed(menu,mask):
    return [k if mask&(1<<i) else 4 for i,k in enumerate(menu)]
def fit():
    data=lessons()
    b=(out/'hidden.f32').read_bytes()
    assert sha(b)=='2b82d058aa332d5b5e0db12fdea620d4330ceb7959875608952adb067913df1c'
    x=np.frombuffer(b,dtype='<f4').reshape(120,576).astype('float64')
    labels=np.array([i for i,t in data])
    language=ridge(x,labels,.01)
    oof=np.empty((120,5))
    for i in range(6):
        val=np.arange(120)%6==i
        w=ridge(x[~val],labels[~val],.01)
        oof[val]=x[val]@w[:,:-1].T+w[:,-1]
    sp.run(['node','valuation35/prepare.mjs'],check=True)
    menus=(out/'train-worlds.json').read_bytes()
    freeze(src/'train-worlds.json',menus)
    rows=[];targets=[]
    for case in json.loads(menus):
        for mask in range(16):
            menu=allowed(case['menu'],mask)
            z=np.zeros((len(labels),101))
            z[:,:5]=oof
            for j,c in enumerate(menu):
                if c==4:continue
                k=5+6*(4*j+c)
                z[:,k]=1
                z[:,k+1:k+6]=oof
            rows.append(z)
            targets.extend([(menu+[4])[i] for i in labels])
    choice=ridge(np.vstack(rows),np.array(targets),.001)
    body=''.join(','.join(str(round(k*1e7)) for k in row)+'\n' for row in [*language,*choice]).encode()
    freeze(src/'weights.csv',body)
    print(len(labels),'requests;',len(targets),'contextual decisions;',sha(body))
def restore():
    check()
    rows=[r.split(',') for r in (src/'weights.csv').read_text().splitlines()]
    assert [len(r) for r in rows]==[577]*5+[102]*5
    (s/'coeff35.hpp').write_text(''.join('static constexpr float '+k+'[]={\n'+
      ''.join(','.join((int(v)/1e7).hex()+'f' for v in row)+',\n' for row in part)+'};\n'
      for k,part in [('language',rows[:5]),('choice',rows[5:])]))
def test():
    restore()
    questions=read('cases')
    sp.run(['node','valuation35/prepare.mjs','--test'],check=True)
    scenarios=json.loads((out/'menus.json').read_bytes())
    assert not {r['text'].lower() for r in questions}&{t.lower() for _,t in lessons()}
    rows=[]
    for r in questions:
        menu=allowed(scenarios[r['world']]['menu'],r['allow'])
        rows.append((sum(v*5**j for j,v in enumerate(menu)),r['text']))
    outputs=[list(map(int,line.split())) for line in forward(rows).decode().splitlines()]
    assert len(outputs)==len(questions)==42
    save('outputs',outputs)
    print('Native predictions',len(outputs))
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    if '--test' in sys.argv:test()
    if '--review' in sys.argv:
        restore()
        print(forward([(int(sys.argv[-2]),sys.argv[-1])]).decode().strip())
