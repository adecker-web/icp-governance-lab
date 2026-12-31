"""Audit the prior program, check the guard and instantiate every strict decision."""
import sys
import json
from core50 import OUT, SRC, check, write, digest, ARMS, STREAMS, key, admissible
sys.path.insert(0,'learn45')
from verify import check_file


def validate():
    frozen = json.loads((SRC.parent/'rsi49/frozen.json').read_bytes())
    for p,sha in frozen['source'].items():
        check(digest((SRC.parent/'rsi49'/p).read_bytes())==sha,'Changed Phase 49 dependency '+p)
    a = check_file(SRC/'Guard50.lean','Guard50','Guard50')
    check(a['declarations']==11,'Guard audit incomplete')
    print('Lean checked eleven gate and order theorems',a['digest'])


def literal(suites):
    def one(s):
        counts,cost = s
        check(len(counts)==8 and all(type(i) is int and 0<=i<=65536 for i in counts+[cost]),'Bad score')
        return '⟨'+str(counts)+','+str(cost)+'⟩'
    return '(⟨'+','.join(one(s) for s in suites)+'⟩ : Result)'


def receipts():
    f = json.loads((OUT/'freeze.json').read_bytes())
    lines = ['import Guard50','set_option autoImplicit false','open Memory50','namespace Decisions50']
    names = []
    refused = 0
    for i,seed in enumerate(STREAMS):
        for j,arm in enumerate(ARMS):
            name = str(seed)+'-'+arm+'.json'
            blob = (OUT/name).read_bytes()
            check(digest(blob)==f['runs'][name],'Bad gate archive')
            prior = f['start']
            for g,row in enumerate(json.loads(blob)['rounds']):
                candidate = row['score'] if row['program'] else row['best']
                keep = admissible(prior,candidate,strict=arm!='aggregate')
                check(keep==(row['program'] is not None) and (keep or row['score']==prior),
                      'Incorrect outcome')
                if arm!='aggregate':
                    tag = 'decision'+str(i)+'_'+str(j)+'_'+str(g+1)
                    names.append(tag)
                    lines.append('theorem '+tag+' : select '+literal(prior)+' '+literal(candidate)+
                                 ' 0 = '+literal(row['score'])+' := by decide')
                    if key(row['best'])>key(row['score']):
                        check(not admissible(prior,row['best']),'Unexplained rejection')
                        names.append(tag+'veto')
                        lines.append('theorem '+tag+'veto : select '+literal(prior)+' '+
                                     literal(row['best'])+' 0 = '+literal(prior)+' := by decide')
                        refused += 1
                prior = row['score']
    check(len(names)-refused==72,'Incomplete receipt coverage')
    lines.append('end Decisions50')
    lines.extend('#print axioms Decisions50.'+n for n in names)
    write('Decisions50.lean', ('\n'.join(lines)+'\n').encode())
    audit = check_file(OUT/'Decisions50.lean','Decisions50')
    check(audit['declarations']==len(names),'Missing receipts')
    print('Lean verified 72 transitions and',refused,'higher-scoring vetoes')


if __name__=='__main__':
    if sys.argv[1:]==['receipts']:
        receipts()
    else:
        validate()
