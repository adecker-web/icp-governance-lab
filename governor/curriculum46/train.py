"""Ask, verify, learn, repeat. No evaluation of the reserved reference decisions here."""
import json
from design import src, out, arms, stages, measures, cases, sha, encode, save, require
from search import Space, Learner
from proofs import teach, header, verify, pins
from model import inputs, unpack, run


def payment_predictions(tests):
    raw = (out.parent/'45/lab.json').read_bytes()
    require(sha(raw)==pins['learn45/lab.json'],'Missing matching live Lab inputs')
    votes = inputs(out.parent/'45/lab.json')
    raw = (src.parent/'learn45/weights.json').read_bytes()
    require(sha(raw)==pins['learn45/weights.json'],'Changed model')
    w = unpack(json.loads(raw)['checkpoints'][3]['recursive'])
    return [run(row['history'],votes,'recursive',w)[0] for row in tests]


def train():
    space = Space()
    tests = cases()
    require(sha(encode(tests))=='bc4f0c06e79c0cd68de339cc72bb9bcbfa9ddf5b22d04138ac25e746373135d5',
            'Changed reserved exercise')
    reserved = [measures(x['panel']) for x in tests]
    require(set(reserved)==space.hold,'Held-out split changed')
    models = {a:Learner(space,a) for a in arms}
    snapshots, lessons = [], []
    lines,names = header(),[]
    for step in range(stages[-1]+1):
        if step:
            asks = {a:m.propose(step) for a,m in models.items()}
            frozen = encode(asks)
            require(all(measures(q['panel'])==q['x'] and q['x'] not in space.hold
                        for q in asks.values()),'Invalid challenge panel')
            answers,block,claims,proof = teach(step,asks)
            require(encode(asks)==frozen,'Teaching changed a proposal')
            lines.extend(block)
            names.extend(claims)
            for (arm,q),label in zip(asks.items(),answers,strict=True):
                q['label'] = label
                q['after'] = models[arm].learn(step,q,label)
            lessons.append(dict(step=step,questions=asks,proof=proof))
            print('Round',step,'surviving rules',[q['after'] for q in asks.values()],flush=True)
        if step in stages:
            snapshots.append(dict(step=step,models={a:m.snapshot(reserved) for a,m in models.items()}))
    audit = verify('Training',lines,names,True)
    course = save('course.json',dict(lessons=lessons,audit=audit))
    code = ['design.py','Panel.lean','proofs.py','search.py','train.py','PROTOCOL.md']
    source = {**pins,**{'curriculum46/'+n:sha((src/n).read_bytes()) for n in code}}
    for name in ('model.py','features.py','lab.mjs','verify.py','Trace.lean','cases.py'):
        source['learn45/'+name] = sha((src.parent/'learn45'/name).read_bytes())
    frozen = dict(source=source,course=course,tests=tests,batches=payment_predictions(tests),snapshots=snapshots)
    print('Prediction digest',save('frozen.json',frozen),flush=True)


if __name__=='__main__':
    train()
