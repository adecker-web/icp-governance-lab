"""Generate compact question programs for training, authorization and exact effects."""
import subprocess as sp
import json
from pathlib import Path
src,out=Path('repair60'),Path('build/60')
out.mkdir(parents=True,exist_ok=True)
effects=[0,1,2,5,8]
def target(t,grant):
    m=t%16|t//16
    if not grant:return m
    return int(bool(m&1) and not m&2 and m&12!=12)
def tasks():
    tasks={'command':(effects[1:],4),'link':([0,1],1)}
    for purpose in ['grant','effects']:
        for n in [1,2]:
            tasks[purpose+str(n)]=(effects if n==1 else [i+16*j for i in effects for j in effects],4*n)
    return tasks
def tree(v):
    states=v['states']
    keys=v['moves']
    cursor=0;memo={}
    def go(live):
        nonlocal cursor
        targets={target(x,v['grant']) for x,_ in live}
        assert targets
        if len(targets)==1:return targets.pop()
        if live in memo:return memo[live]
        j=int(keys[cursor]);cursor+=1
        assert j<v['bits'] and len({(x>>j)&1 for x,e in live})==2
        def child(bit):
            return go(tuple((x,m) for x,e in live if (m:=e+int(((x>>j)&1)!=bit))<=2))
        result=j,child(0),child(1)
        memo[live]=result
        return result
    root=go(tuple((x,0) for x in states))
    assert cursor==len(keys)
    return root

def generate():
    sp.run(['g++','-std=c++20','-O3',src/'search.cpp','-o',out/'search'],check=True)
    domains=tasks()
    records=[]
    for name,(states,bits) in domains.items():
        row=' '.join(f'{x} {target(x,name.startswith("grant"))}' for x in states)
        records.append(f'{name} {len(states)} {bits} {row}')
    plans={}
    result=sp.check_output([out/'search'],text=True,input='\n'.join(records)+'\n')
    for line in result.splitlines():
        name,depth,size,moves=line.split()
        states,bits=domains[name]
        v=dict(states=states,bits=bits,grant=name.startswith('grant'),limit=int(depth),explored=int(size),moves=moves)
        tree(v)
        plans[name]=v
        print(name,depth,size,len(moves),flush=True)
    assert plans.keys()==domains.keys()
    raw=(json.dumps(plans,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/'plan.json').exists():assert raw==(src/'plan.json').read_bytes()
    (out/'plan.json').write_bytes(raw)
if __name__=='__main__':generate()
