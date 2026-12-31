"""Check the immutable Lean monitor and instantiate it on the actual validation decisions."""
import json
import sys
from pathlib import Path
from world import SRC, OUT, check, write, key

sys.path.insert(0,'learn45')
from verify import check_file


def checker():
    for source, name, count in [(Path('robust48/Recovery.lean'),'Recovery',5),
                               (Path('robust48/Control.lean'),'Control',4),
                               (SRC/'Review49.lean','Review49',10),
                               (SRC/'Facts49.lean','Facts49',0)]:
        audit = check_file(source,name,name)
        check(audit['declarations']==count,'Missing Lean statement')
        print(name,count,audit['digest'])


def literal(score):
    check(len(score)==2 and all(type(n) is int and 0<=n<10000 for n in score),'Score format')
    return '⟨'+str(score[0])+','+str(score[1])+',0⟩'


def attest():
    trials = json.loads((OUT/'frozen.json').read_bytes())['runs']
    code = ['import Review49','open RSI49','set_option autoImplicit false','namespace Receipts49']
    names = []
    for i,study in enumerate(trials.values()):
        prior = study['seed']
        for gen,step in enumerate(study['rounds']):
            name = 'gate'+str(i)+'_'+str(gen+1)
            names.append(name)
            check(step['errors']==0 and step['trial']==max(step['shortlist'].values(),key=key),
                  'Validation mismatch')
            check(step['kept']==(step['score']!=prior),'Selection record')
            code.extend(['theorem '+name+' : promote '+literal(prior)+' '+literal(step['trial'])+
                         ' = ('+literal(step['score'])+' : Score) := by decide'])
            prior = step['score']
    check(len(names)==36,'Gate count')
    code += ['end Receipts49']+['#print axioms Receipts49.'+n for n in names]
    write('Receipts49.lean', ('\n'.join(code)+'\n').encode())
    audit = check_file(OUT/'Receipts49.lean','Receipts49')
    check(audit['declarations']==36,'Missing score proof')
    print('Verified all 36 replacement decisions')


if __name__=='__main__':
    if sys.argv[1:]==['receipts']:
        attest()
    else:
        checker()
