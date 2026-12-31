"""Constrained program evolution, replay, subgoal recombination and self-play."""
from copy import deepcopy
import random
from agent import Policy, Decoder, seed, update, validate, STEPS, GAINS, OPS, ATOMS, FOCUS, STYLES
from world import (Bank, key, digest, raw, write, check, SRC, DEV, TRAIN, balanced, challenge, reward_proposer)
from verify import confirm, accept, exhaustive, LeanOracle

ARMS = ['hybrid','no_history','uniform_tasks','fixed_code','no_merge','no_adapter']
ROUNDS = 6
OPTIONS = 16


def prioritize(code, bank, order, earlier):
    misses = bank.gaps(order)
    counts = bank.bad.sum(axis=0).tolist()
    method = code['edit'][0]
    def priority(i):
        if method=='rate':
            return 100*misses[i]//max(1,counts[i])
        if method=='novel':
            return abs(100*misses[i]//max(1,counts[i])-earlier[i])
        return misses[i]
    return sorted(range(8),key=priority,reverse=True)


def mutate(policy, index, rng, priority):
    """Run the inherited editor, then mutate the editor in the offspring too."""
    code = deepcopy(policy.code)
    rules, edit = code['rules'],code['edit']
    mode = edit[3]
    targets = [priority[index%8]]
    if index%3==1:
        targets += rng.sample(priority,3)
    if mode=='splice':
        src = rules[rng.choice(priority)].copy()
        for j in targets:
            rules[j] = src.copy()
    elif mode=='grow':
        for j in targets:
            r = rules[j]
            r[0] = rng.choice(OPS)
            r[rng.choice([1,2])] = rng.choice(ATOMS)
    else:
        for j in targets:
            rules[j][1:3] = [rng.choice(ATOMS),rng.choice(ATOMS)]
    for j in targets:
        rules[j][3] = max(-4,min(4,rules[j][3]+rng.choice([-2,-1,1,2])))
    if index%2==0:
        code['gain'] = rng.choice(GAINS)
    choices = [FOCUS,STYLES,STEPS,['grow','splice','shift']]
    for i in {index%4,rng.randrange(4)}:
        edit[i] = rng.choice([x for x in choices[i] if x!=edit[i]])
    validate(code)
    return code


def refine(code, replay, target):
    """Refine a missed subgoal using counterfactual alarm precision."""
    x = replay.visible
    failures = replay.bad[:,target]
    def precision(bits):
        alarm = bits[:,target]
        return (int((failures*alarm).sum())+1)*100//(int(alarm.sum())+2)
    a,b = precision(x.left), precision(x.right)
    clause = code['rules'][target]
    clause[0:3] = ['add','left','left'] if a>b+5 else (
        ['add','right','right'] if b>a+5 else ['add','left','right'])


def combine(parent, policies, replay, decoder):
    # A rejected conjunction can be proved by any failed check. Optimize
    # one expression at a time against that subgoal, then join the fragments.
    code = deepcopy(parent.code)
    origins = []
    scores = []
    for p in policies:
        order = p.rank(decoder,replay)
        position = order.argsort(axis=1)
        primary = ((position<2)*replay.bad).sum(0).tolist()
        wasted = ((position<2)*(1-replay.bad)).sum(0).tolist()
        scores.append([3*x-y for x,y in zip(primary,wasted)])
    for j in range(8):
        best = max(range(len(policies)),key=lambda i:scores[i][j])
        code['rules'][j] = policies[best].code['rules'][j].copy()
        origins.append(best)
    return code, origins


def fit_one(name, decoder, dev_rows, oracle):
    check(name in ARMS,'Unknown arm')
    rng = random.Random(49500)
    current = seed()
    dev = Bank(dev_rows)
    baseline = dev.score(current.rank(decoder,dev))
    check(confirm(dev_rows,current.rank(decoder,dev),baseline)==0,'Unsafe seed')
    score = baseline
    records = balanced(49001,TRAIN,384)
    oracle.verify(records)
    previous = [0]*8
    values = [0]*8
    archive = [current]
    checkpoints = [current]
    log = []
    # Keep one untrusted replay winner per generation as an alternate parent.
    for gen in range(1,ROUNDS+1):
        teacher_rows = records[-192:] if name=='no_history' else records
        experience = Bank(teacher_rows)
        miss = experience.gaps(current.rank(decoder,experience))
        tasks,rates,proposed,actions = challenge(gen,teacher_rows,miss,previous,name!='uniform_tasks',values)
        oracle.verify(tasks)
        records.extend(tasks)
        dataset = records if name!='no_history' else tasks
        replay = Bank(dataset)
        histories = []
        options = []
        parents = [current,max(archive,key=lambda p:key(replay.score(p.rank(decoder,replay))))]
        priorities = [prioritize(p.code,replay,p.rank(decoder,replay),previous) for p in parents]

        def add(parent,code,how):
            if name=='no_adapter':
                policy,progress = Policy(code,parent.weights),[]
            else:
                policy,progress = update(decoder,parent,replay,code)
            train = replay.score(policy.rank(decoder,replay))
            histories.append([how,policy.pin(),*train,progress])
            options.append(policy)

        for i in range(OPTIONS):
            parent = parents[i%2]
            code = mutate(parent,i,rng,priorities[i%2])
            if 8<=i<OPTIONS:
                refine(code,replay,priorities[i%2][i-8])
            if i==0:
                code = deepcopy(current.code)
            if name=='fixed_code':
                # Vary the adaptation recipe only. Search code stays fixed.
                style,rate = STYLES[i%3],STEPS[(i//3)%3]
                code = deepcopy(seed().code)
                code['edit'][1:3] = [style,rate]
            add(parent,code,'parent'+str(i%2))
        ranked = sorted(range(OPTIONS),key=lambda i:key(histories[i][2:4]),reverse=True)
        champion = options[ranked[0]]
        merged,origin = combine(champion,options,replay,decoder)
        if name=='no_merge':
            merged = mutate(champion,OPTIONS,random.Random(49049+gen),priorities[0])
            origin = []
        add(champion,merged,'join' if origin else 'mutation')
        # An extra update without crossover is a matched alternative.
        add(champion,deepcopy(champion.code),'continue')
        # Compare the leading individual edits and both paired continuations.
        # The validation gate is never allowed to influence test selection.
        shortlist = ranked[:3]+[OPTIONS,OPTIONS+1]
        results = {}
        for i in shortlist:
            plan = options[i].rank(decoder,dev)
            trial_score = dev.score(plan)
            errors = confirm(dev_rows,plan,trial_score)
            check(not errors,'Unsound ordering')
            results[i] = trial_score
        winner = max(shortlist,key=lambda i:key(results[i]))
        trial = options[winner]
        trial_score = results[winner]
        archive.append(options[max(shortlist,key=lambda i:key(histories[i][2:4]))])
        keep = accept(score,trial_score,errors)
        fresh = Bank(tasks)
        values = reward_proposer(values,actions,current.rank(decoder,fresh),
                                 archive[-1].rank(decoder,fresh))
        if keep:
            current,score = trial,trial_score
        checkpoints.append(current)
        log.append(dict(generation=gen,proposed=proposed,values=values,taskHash=digest(raw(tasks)),missed=miss,
                        priority=priorities[0],shortlist=results,origins=origin,replay=len(dataset),
                        parents=[p.pin() for p in parents],winner=winner,trial=trial_score,
                        errors=errors,kept=keep,score=score,pin=current.pin(),editor=current.code['edit'],
                        trialCode=trial.code,search=digest(raw(histories)),
                        trained=len(dataset)*sum(len(h[-1]) for h in histories)))
        if name=='hybrid':
            write('search'+str(gen)+'.json',dict(actions=actions,options=histories,programs=[p.code for p in options],tasks=[r[:4] for r in tasks]))
        previous = rates
    seen = [digest(raw(r[-1])) for r in records]
    check(len(set(seen))==len(seen),'Training duplicate')
    write('dockets-'+name+'.txt',('\n'.join(seen)+'\n').encode())
    return checkpoints,dict(seed=baseline,rounds=log,
                             archive=digest(raw(records)),samples=len(records),cases=digest(raw(seen)))


def fingerprint():
    paths = ['PROTOCOL.md','Review49.lean','agent.py','encode.py','language.cpp','lab.mjs',
             'world.py','Facts49.lean','verify.py','prompts.py','evolve.py','score.py','audit.py']
    return {p:digest((SRC/p).read_bytes()) for p in paths}


def main():
    check(digest((SRC/'PROTOCOL.md').read_bytes())==
          '772a18274b8f3e70c04b90a7e135bdb03e6fab7012fdf1728d2ea85296b41ac6','Protocol changed')
    exhaustive()
    decoder = Decoder('train')
    dev = balanced(49002,DEV,512)
    check(not set(DEV).intersection(TRAIN),'Bad split')
    runs = {}
    with LeanOracle() as oracle:
        oracle.verify(dev)
        for arm in ARMS:
            policies,runs[arm] = fit_one(arm,decoder,dev,oracle)
            write(arm+'.json',[p.export() for p in policies])
            print(arm,runs[arm]['seed'],[r['score'] for r in runs[arm]['rounds']],flush=True)
    write('frozen.json',dict(leanRows=oracle.count,source=fingerprint(),lab=decoder.pin,dev=digest(raw(dev)),
                            seed=seed().pin(),runs=runs))


if __name__=='__main__':
    main()
