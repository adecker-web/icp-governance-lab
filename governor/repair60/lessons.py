"""The source simulates consequences. Only the transcript crosses into training."""
import json, struct, sys
from encode import graph, instances, out, save, sets, src
from search import tree
sys.path.insert(0,'learn45')
from verify import check_file

def prepare():
    plan=json.loads((src/'plan.json').read_bytes())
    roots=[tree(plan[k]) for k in ('command','link')]
    seq=instances('train')
    a,b,c,_,_=sets()
    truth=a|b|c
    old=json.loads((out/'train-base.json').read_bytes())
    statements=['import Learn60','open Learn60']
    traces=[]
    records=[]
    for i,((s,slot),neighbors) in enumerate(zip(seq,graph(seq),strict=True)):
        domain=[0,1] if slot else [1,2,5,8]
        t=[1,2,5,8,1,0][truth[s]]
        node=roots[slot]
        steps=[]
        while isinstance(node,tuple):
            j=node[0]
            bit=((t>>j)&1)^int(len(steps)<3 and len(steps)!=i%3)
            steps.append(2*j+bit)
            node=node[1+bit]
        assert node==t and 3<=len(steps)<=8
        traces.append(dict(s=s,old=old[s],steps=steps,t=t))
        records.append(struct.pack('<21i',len(steps),*steps,*([-1]*(8-len(steps))),*neighbors))
        statements.extend([f'theorem repair60_{i} : checked {domain} {steps} {t} = true := by decide',
                           f'#print axioms repair60_{i}'])
    save('trace.json',traces)
    save('Recovery.lean',('\n'.join(statements)+'\n').encode())
    lemmas=check_file(src/'Learn.lean','Learn60','Learn60')
    audit=check_file(out/'Recovery.lean','Recovery60')
    assert lemmas['declarations']==7 and audit['declarations']==len(seq)==288
    print('Lean verified recovery of all 288 practice readings, previously wrong',
          sum(old[s]!=k for s,k in truth.items()),flush=True)
    return b''.join(records),[lemmas,audit]

if __name__=='__main__':prepare()
