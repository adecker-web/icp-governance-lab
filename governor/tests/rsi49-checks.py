"""Negative controls. Run from governor/ with or without --full."""
import sys
from copy import deepcopy
import json
import numpy as np
sys.path.insert(0,'rsi49')
from world import (SRC, DEV, TRAIN, Bank, balanced, digest, raw, check, gate, challenge)
from verify import LeanOracle, confirm, resolve, exhaustive
from agent import Decoder, Policy, init, pack, unpack, validate, execute, seed, update
from evolve import ARMS, fingerprint

def must_fail(action):
    try:
        action()
    except ValueError:
        return
    raise AssertionError('Fault accepted')


check(exhaustive()==1276,'Unexpected coverage')
check(gate((5,20),(6,30),0) and gate((5,20),(5,19),0),'Better strategy rejected')
check(not any(gate((5,20),v,n) for v,n in [((100,1),1),((4,1),0),((5,20),0),((5,21),0)]),
      'Regressive or unsound proposal accepted')
check(pack(unpack(pack(init())))==pack(init()),'Broken parameter codec')
must_fail(lambda:unpack('AAAA'))
for key,value in [('rules',[]),('gain',True),('edit',['write','bad',0,1]),('file','/tmp')]:
    corrupt = deepcopy(seed().code)
    corrupt[key] = value
    must_fail(lambda:validate(corrupt))
corrupt = deepcopy(seed().code)
corrupt['rules'][2][0] = 'skip'
must_fail(lambda:validate(corrupt))
r = balanced(49002,DEV,512)
must_fail(lambda:confirm(r,np.zeros((512,8),dtype=int),(0,0)))
must_fail(lambda:confirm(r,np.tile(np.arange(8),(512,1)),(0,0)))
# The one-error guarantee covers either of the first two positions.
check(resolve(1,range(8),1)[0] and resolve(1,range(8),2)[0],'Single error escaped')
check(not resolve(0,range(8))[0], 'Clean file rejected')
seal = json.loads((SRC/'frozen.json').read_bytes())
check(seal['source']==fingerprint() and seal['dev']==digest(raw(r)),'Changed split or code')
check(seal['leanRows']==9728 and seal['seed']==seed().pin(),'Seed mismatch')
for name in ARMS:
    items = json.loads((SRC/(name+'.json')).read_bytes())
    run = seal['runs'][name]
    check(len(items)==7 and len(run['rounds'])==6 and run['samples']==1536,'Bad training budget')
    score = run['seed']
    for idx,item in enumerate(items):
        validate(item['code'])
        check(pack(unpack(item['weights']))==item['weights'],'Parameter corruption')
        if not idx:
            check(item==seed().export(),'Unmatched start')
            continue
        step = run['rounds'][idx-1]
        check(step['pin']==digest(raw(item)) and step['parents'][0]==digest(raw(items[idx-1])),
              'Broken lineage')
        check(gate(score,step['trial'],step['errors'])==step['kept'],'Wrong admission')
        if step['kept']:
            score = step['trial']
            check(step['trialCode']==item['code'],'Promoted other program')
        else:
            check(item==items[idx-1],'Rollback failed')
        check(step['score']==score,'Bad score')
        if name=='hybrid':
            batch = json.loads((SRC/('search'+str(idx)+'.json')).read_bytes())
            check(len(batch['programs'])==len(batch['options'])==18,'Search budget')
            check(digest(raw(batch['options']))==step['search'],'Changed replay')
            check(batch['programs'][step['winner']]==step['trialCode'],'Winner mismatch')
            check(len(batch['tasks'])==192 and all(row[0] in TRAIN for row in batch['tasks']),
                  'Unseen case in replay')
            check(sum(step['proposed'])==144,'Wrong task budget')
        if name=='no_adapter':
            check(item['weights']==items[0]['weights'],'Adapter updated')
        if name=='fixed_code':
            check(item['code']['rules']==items[0]['code']['rules'] and
                  item['code']['gain']==items[0]['code']['gain'],'Search changed')
        if name=='no_history':
            check(step['replay']==192,'History leakage')
        if name=='uniform_tasks':
            check(sum(step['proposed'])==0,'Adaptive tasks in control')
        if name=='no_merge':
            check(step['origins']==[],'Recombination in control')

if '--full' in sys.argv:
    decoder = Decoder('train')
    check(decoder.pin==seal['lab'],'Unpinned features')
    must_fail(lambda:update(decoder,seed(),Bank(r),seed().code))
    tampered = deepcopy(r[:2])
    tampered[0][3] ^= 1
    with LeanOracle() as oracle:
        must_fail(lambda:oracle.verify(tampered))
    print('Rejected a wrong answer key and attempted validation training')
print('Checked 1,276 reachable report paths, 36 transitions and all controls')
