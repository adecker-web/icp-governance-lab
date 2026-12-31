"""Only score the predictions in the published, pre-evaluation snapshot."""
import json
import os
import subprocess
from design import arms, cases, measures, materialize, src, out, require, save, sha, encode
from search import Space, Learner
from train import payment_predictions
from proofs import verify, header, panel_proof, oracle, number
from verify import reference
from cases import kinds

PIN = 'fb5347967bb88921fd06fa40f77bafa5c61f5912cbf7450d896582db023cbfee'


def sealed():
    raw = (src/'frozen.json').read_bytes()
    require(sha(raw)==PIN and raw==(out/'frozen.json').read_bytes(), 'Unsealed predictions')
    f = json.loads(raw)
    for file,expected in f['source'].items():
        require(sha((src.parent/file).read_bytes())==expected,'Changed '+file)
    b = (src/'course.json').read_bytes()
    require(sha(b)==f['course'] and b==(out/'course.json').read_bytes(),'Changed course')
    require(f['tests']==cases(),'Test set mismatch')
    require(f['batches']==payment_predictions(f['tests']),'Different payment predictions')
    return f,json.loads(b)


def evaluate_panels(space):
    lines,truth = [],[]
    for j,x in enumerate(space.rules):
        p = materialize(x,['enumerate',j])
        truth.append(oracle(p))
        lines.append(' '.join(map(str,[*x,*sum(p['seats'],[])])))
    data = ('\n'.join(lines)+'\n').encode()
    output = subprocess.check_output(['lean','-j1','--run',str(src/'Enumerate.lean')],input=data,
                    env=dict(os.environ,LEAN_PATH=str((out.parent/'45').resolve())),timeout=180)
    require(list(map(int,output.splitlines()))==truth,'Exhaustive profile check failed')
    return truth,dict(rosters=sha(data),decisions=sha(output),passed=sum(truth),total=len(truth))


def proofs(tests,group):
    lines = ['import Trace'] + header() + ['open SSGI SSGI.Search SSGI.Learn','']
    names,rows = [],[]
    for row in tests:
        p,h = row['panel'],row['history']
        key = h['id']
        y,trace = oracle(p),reference(h)
        link = len(lines)+2
        lines.extend(panel_proof(key,dict(panel=p,x=measures(p)),y))
        ts = ', '.join('⟨'+number(i)+', .'+kinds[k]+', '+number(x)+'⟩' for k,i,x,_ in h['tickets'])
        arg = ' '.join(map(number,[*h['book'],h['spent']]))
        require(not h['used'] and len(trace)==len(h['tickets']), 'Bad batch')
        lines += [f"def h{key} : History := ⟨{number(h['limit'])}, sample {arg}, [{ts}]⟩",
                  f'theorem batch{key} : Valid h{key} {trace} := by decide','']
        names += ['ok'+key,'batch'+key]
        rows.append(dict(id=key,panel=y,trace=trace,line=link,group=group))
    audit = verify('Test'+str(group),lines,names,True)
    print('Lean verified',group,len(rows),'panel decisions and payment traces',flush=True)
    return rows,audit


def metric(y,z):
    require(len(y)==len(z),'Truncated scores')
    return dict(right=sum(a==b for a,b in zip(y,z)),falseYes=sum(a<b for a,b in zip(y,z)),
                falseNo=sum(a>b for a,b in zip(y,z)))


def stats(f,course,space,answers,truth):
    target = [r['panel'] for r in answers]
    approved = [int(r['panel'] and not any(r['trace'])) for r in answers]
    tests = [measures(q['panel']) for q in f['tests']]
    require(target==[truth[space.index[x]] for x in tests],'Different summary answers')
    stages,arms_left = [],{a:Learner(space,a) for a in arms}
    first = {a:None for a in arms}
    for step in range(25):
        if step:
            for a,m in arms_left.items():
                q = course['lessons'][step-1]['questions'][a]
                x = tuple(q['x'])
                require(q['label']==truth[space.index[x]],'Invalid lesson')
                after = m.learn(step,dict(q,x=x),q['label'])
                require(after==q['after'],'Altered elimination')
                if after==1 and first[a] is None:
                    first[a] = step
        if step%6:
            continue
        snap = f['snapshots'][step//6]
        require(snap['step']==step, 'Wrong checkpoint')
        summary = {}
        for arm,m in arms_left.items():
            state = snap['models'][arm]
            require(encode(m.snapshot(tests))==encode(state),'Different learner')
            n = state['remaining']
            guesses = [int(2*v>n) for v in state['votes']]
            release = [int(z and not any(t)) for z,t in zip(guesses,f['batches'])]
            domain = [int(2*(mask & m.state).bit_count()>n) for mask in space.accept]
            summary[arm] = dict(panel=metric(target,guesses),joint=metric(approved,release),
                                all=metric(truth,domain),uncertain=sum(0<v<n for v in state['votes']))
        print(step,[(a,b['panel']['right'],b['joint']['right'],b['all']['right']) for a,b in summary.items()],flush=True)
        stages.append(summary)
    actual = [x for r in answers for x in r['trace']]
    predicted = [x for batch in f['batches'] for x in batch]
    return dict(first=first,stages=stages,panels=sum(target),released=sum(approved),steps=len(actual),
                right=sum(a==b for a,b in zip(actual,predicted,strict=True)),
                batches=sum(not any(r['trace']) for r in answers))


if __name__=='__main__':
    f,course = sealed()
    space = Space()
    truth,domain = evaluate_panels(space)
    answers, audits = [], []
    for j in range(2):
        rows,audit = proofs(f['tests'][64*j:64*(j+1)],j+1)
        answers.extend(rows)
        audits.append(audit)
    scores = stats(f,course,space,answers,truth)
    print('Evidence',save('result.json',dict(frozen=PIN,answers=answers,audits=audits,domain=domain,scores=scores)))
