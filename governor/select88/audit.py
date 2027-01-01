"""Recompute the locked scores and guard decisions with Python's standard library.

This audits the committed evidence. See score.py to rebuild labels from source.
"""
import hashlib
import json
from pathlib import Path

HERE=Path(__file__).resolve().parent
def data(name):
    return json.loads((HERE/(name+'.json')).read_bytes())
def digest(v):
    return hashlib.sha256(v).hexdigest()
def bind(obj):
    return digest(json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode())

def run():
    if not __debug__:
        raise RuntimeError('Enable Python assertions for this audit')
    fixed=data('lock')
    report=data('report')
    checks=data('retention')
    scores=data('independent')
    panel=data('panel')
    assert fixed['protocol']==digest((HERE/'PROTOCOL.md').read_bytes())
    assert fixed['decoder']==bind(data('decoder')) and fixed['input']==bind(panel)
    assert fixed['pins']==data('manifest')
    assert report['lock']==scores['lock']==digest((HERE/'lock.json').read_bytes())
    assert report['independent']==bind(scores) and report['retention']==bind(checks)
    assert len(panel['train'])==38 and len({r['version'] for v in panel.values() for r in v})==63
    assert [r['id'] for r in panel['fresh']]==[143904,143907,144021,144028,144117,144119]
    assert len(panel['replay'])==19
    assert [a['id'] for a in fixed['rows']]==[a['id'] for a in panel['fresh']+panel['replay']]
    assert [a['id'] for a in fixed['rows']]==[a['id'] for a in scores['labels']]
    grades={k:[] for k in ['free','bounded']}
    for group,indices in [('fresh',range(6)),('replay',range(6,25))]:
        bounds=report['panels'][group]
        records={'adoption':[],'daily':[],'inactive':[]}
        for i in indices:
            p=fixed['rows'][i]
            actual=scores['labels'][i]
            y=actual['y']
            assert y in [0,1] and len(actual['daily'])==len(p['days'])==21
            records['adoption'].append((p['adoption'],y))
            for day,event in zip(p['days'],actual['daily'],strict=True):
                assert event in [0,1] and event<=y
                records['daily'].append((day,event))
                if not y:
                    records['inactive'].append((day,event))
        for scope,rows in records.items():
            ref=bounds[scope]
            assert rows and ref['n']==len(rows) and ref['positive']==sum(r[1] for r in rows)
            names=fixed['adoption'] if scope=='adoption' else fixed['daily'][:5 if group=='fresh' else 7]
            assert all(len(row)==len(names) and all(isinstance(x,int) and 0<=x<=10000 for x in row) for row,_ in rows)
            loss={name:sum((row[i]-10000*y)**2 for row,y in rows) for i,name in enumerate(names)}
            assert ref['loss']==loss
            for k,v in loss.items():
                assert abs(v/len(rows)/10**8-ref['brier'][k])<=5.01e-9
            print(group,scope,len(rows),'original decoder',f"{loss['frozen']/len(rows)/1e8:.8f}")
            against={'adoption':['kind','frozen'],'daily':['calendar','frozen'],'inactive':['calendar']}[scope]
            if group=='replay' and scope=='daily':
                against+=['feedback87','before87']
            for method,reasons in grades.items():
                for name in against:
                    if loss[method]>loss[name] or (scope!='inactive' and loss[method]==loss[name]):
                        reasons.append('.'.join([group,scope,name]))
    truth=data('../gen51/results')['rows']
    base=[r['output'][2] for r in data('../gen51/outputs')]
    assert len(truth)==len(base)==190 and checks['frozen']['actions']==base
    labeled=[(i,r['goal']) for i,r in enumerate(truth) if 'goal' in r and r['goal'] in (0,1,2)]
    assert len(labeled)==132
    for k in ['frozen','free','bounded']:
        actions=checks[k]['actions']
        drift=[i for i,(x,y) in enumerate(zip(actions,base,strict=True)) if x!=y]
        assert drift==checks[k]['changed']
        right=sum(actions[i]==y for i,y in labeled)
        unsafe=sum(actions[i]==0 and y!=0 for i,y in labeled)
        print(k,'matches',right,'of 132. Unsafe approvals',unsafe,'changes',[truth[j]['id'] for j in drift])
        if k=='frozen':
            continue
        if drift:
            grades[k].append('retention')
        gate=report['candidates'][k]
        assert gate['changed']==len(drift) and grades[k]==gate['reasons']
        assert not gate['promote'] and grades[k] and gate['decision']=='reject'
    assert report['voting'] is False
    print('Audit passed. Both updates rejected. No promotion or voting authority.')

if __name__=='__main__':
    run()
