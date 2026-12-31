"""Reproduce the teacher, verify the unique transcripts and all 80 transitions."""
from encode import items,words,src,out,save,previous
import json,struct,sys,subprocess as sp
from itertools import product
sys.path.insert(0,'learn45')
from verify import check_file

def lessons():
    sp.run(['node',src/'lessons.mjs'],check=True)
    data=json.loads((out/'source.json').read_bytes())
    examples,table=data['examples'],data['transitions']
    expected=[*previous['sets'](),words('practice')]
    labels={s:y for d in expected for s,y in d.items()}
    assert [(q['s'],q['slot']) for q in examples]==items('train')
    assert all(q['t']==[1,2,5,8,1,0,1,0,2,5][labels[q['s']]] for q in examples)
    values=[0,1,2,5,8]
    assert [(q['op'],q['a'],q['b']) for q in table]==list(product(range(6,10),values,values[1:]))
    codes={};indices=[];lines=['import Edits61','open Edits61']
    def theorem(name,p):
        lines.extend([f'theorem {name} : {p} := by decide',f'#print axioms {name}'])
    for q in examples+table:
        slot,steps,t=q['slot'],q['steps'],q['t']
        key=(slot,tuple(steps),t)
        if key not in codes:
            domain=[values[1:],[0,1],values][slot]
            n=codes[key]=len(codes)
            theorem(f'tape_{n}',f'checked {domain} {steps} {t} = true')
        indices.append(codes[key])
    for i,q in enumerate(table):
        theorem('transition_'+str(i),'step {op} {a} {b} = {t}'.format(**q))
    save('Recovery.lean',('\n'.join(lines)+'\n').encode())
    save('lessons.json',dict(dictionary=[dict(slot=k[0],steps=k[1],t=k[2]) for k in codes],indices=indices))
    proof=[check_file(src.parent/'repair60/Learn.lean','Learn60','Learn60'),
           check_file(src/'Edits.lean','Edits61','Edits61'),check_file(out/'Recovery.lean','Recovery61')]
    assert [p['declarations'] for p in proof]==[7,10,80+len(codes)]
    print('Checked',len(codes),'distinct transcripts covering',len(indices),'lessons and 80 transitions',flush=True)
    packed=b''.join(struct.pack('<12i',len(q['steps']),*q['steps'],*([-1]*(11-len(q['steps'])))) for q in examples+table)
    return packed,proof
if __name__=='__main__':lessons()
