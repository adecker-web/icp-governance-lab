"""Read-only inference for new structured questions. No network publication or ledger writes."""
import base64
import json
import os
import subprocess as sp
import sys
from check import require, sha, src, out

sys.path.insert(0, 'expert42')
from fit import forward, np

ops = ('withdraw', 'convert', 'redeemN', 'redeemC', 'invoice', 'voteReward', 'raiseLimit', 'NNS', 'SNS')
subjects = ('principal', 'maturity', 'nICP', 'cICP', 'services', 'reserved', 'NNS', 'SNS')
topics = (0, 1, 2, 3, 4, 5, 5, 6, 7)
trial_pin = '6d0655082b8e9f1a72ee3b4b3af180fdf517b603eee823aeb3ae3048ebb970b2'

def parse(r):
    require(type(r) is dict and r.get('operation') in ops, 'Missing or invalid operation')
    op, text = r['operation'], r.get('text')
    require(type(text) is str and text.strip() and text.isascii() and text.isprintable(), 'Expected plain ASCII question')
    if op in ('NNS', 'SNS'):
        require(set(r) == {'text','operation','scope','model','property'}, 'Unexpected ledger fields')
        require(r['scope'] in ('bounded','unbounded') and r['property'] == 'Full_Invariant', 'Unsupported ledger assertion')
        h = r['model']
        require(type(h) is str and len(h)==64 and all(c in '0123456789abcdef' for c in h), 'Missing model digest')
        detail = ' '+r['scope']+' scope. Record '+h[:8]+'.'
        ticket = None
    else:
        require(set(r)=={'text','operation','amount','used'}, 'Unexpected ticket fields')
        x, used = r['amount'], r['used']
        require(type(x) is int and 0 < x < 2**64 and type(used) is bool, 'Expected a positive amount and Boolean used flag')
        detail = f' Amount {x}. Ticket already used: {int(used)}.'
        ticket = f'{op},{x},{int(used)}'
    require(len(text+detail)<180, 'Input exceeds the decoder limit')
    return text+detail, topics[ops.index(op)], ticket

def decide(requests):
    require(__debug__, 'Use standard Python validation')
    require(type(requests) is list and 0 < len(requests) <= 128, 'Provide 1 to 128 independent requests')
    rows = [parse(q) for q in requests]
    data = (src/'trial.json').read_bytes()
    require(sha(data)==trial_pin,'Unrecognized model record')
    trial = json.loads(data)
    w = json.loads((src/'weights.json').read_bytes())
    v = base64.b64decode(w['model'],validate=True)
    require(sha(v)==trial['readouts'] and w['format']=='int16-le' and w['shape']==[9,577], 'Weights changed')
    # Rebuild the theorem module and rerun all three TLC checks before accepting new inputs.
    sp.run([sys.executable,'formal43/attest.py'],stdout=sys.stderr,check=True)
    f = (out/'formal.json').read_bytes()
    require(sha(f)==trial['formal'],'Proof or state search differs from published run')
    models = json.loads(f)['upstream']
    tickets = [ticket for _,_,ticket in rows if ticket]
    results = []
    if tickets:
        command = ['lean','--run',str(src/'CheckTicket.lean'),*tickets]
        results = sp.check_output(command,env=dict(os.environ,LEAN_PATH=str(out.resolve())),text=True).splitlines()
        require(len(results)==len(tickets) and all(t in ('pass','hold') for t in results),'Invalid Lean response')
    verdicts = iter(results)
    raw = np.frombuffer(forward([(0,t) for t,_,_ in rows]),dtype='<f4').reshape(len(rows),576)
    require(np.isfinite(raw).all(),'Invalid decoder output')
    x = np.clip(raw*256,-32767,32767).astype('int64')
    m = np.frombuffer(v,dtype='<i2').reshape(9,577).astype('int64')
    scores = x @ m[:,:576].T + m[:,576]*256
    answers = []
    for r, (_,expected,ticket), scores_i in zip(requests,rows,scores):
        route = int(np.argmax(scores_i[:8]))
        unique = int(np.sum(scores_i[:8]==scores_i[route])) == 1
        if ticket:
            ok = next(verdicts)=='pass'
            source = 'SSGI.step'
        else:
            model = models[expected-6]
            ok = r['scope']=='bounded' and r['model']==model['model'] and r['property']==model['property']
            source = model['name']+'/'+model['property']
        match = unique and route==expected
        answers.append(dict(operation=r['operation'],expected=subjects[expected],selected=subjects[route] if unique else None,
            selectedMatches=match,modelEstimate=bool(scores_i[8]>0),source=source,record=trial['formal'],
            rulePass=ok,checkedPass=match and ok,scores=scores_i.tolist()))
    return answers

def self_test():
    archive = json.loads((src/'trial.json').read_text())['rows']
    original = []
    for r in archive:
        q = r['request']
        fields = dict(amount=q['amount'],used=bool(q['spent'])) if q['kind']<7 else dict(
            scope=q['scope'],model=q['model'],property='Full_Invariant')
        original.append(dict(text=r['text'],operation=ops[q['kind']],**fields))
    fresh = [dict(text='Check a new provider payment.',operation='invoice',amount=n,used=u)
             for n,u in [(53,False),(53,True),(8672,False)]]
    for bad in [dict(fresh[0],amount=0),dict(fresh[0],used=0),dict(original[-1],property='AllProperties'),{}]:
        try:
            parse(bad)
        except ValueError:
            continue
        raise ValueError('Malformed input accepted')
    answers = decide(original+fresh)
    require([x['scores'] for x in answers[:48]]==[r['scores'] for r in archive],'Decoder drift')
    require([x['rulePass'] for x in answers[48:]]==[True,False,False], 'New ticket results changed')
    require(not any(x['checkedPass'] for x in answers[49:]),'Unsupported bill')
    require(sum(x['checkedPass'] for x in answers[:48])==19,'Archived acceptance changed')
    print('Reproduced 48 model decisions and checked three new service tickets.')
    for r in answers[48:]:
        print(json.dumps(r))

if __name__=='__main__':
    if sys.argv[1:]==['--self-test']:
        self_test()
    else:
        require(len(sys.argv)==1, 'Read a JSON array from stdin')
        print(json.dumps(decide(json.load(sys.stdin)),indent=2))
