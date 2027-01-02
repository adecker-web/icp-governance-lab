"""Create forecast records only on the experiment's separate public data branch."""
from pathlib import Path
from hashlib import sha256
import json,os,re,subprocess as sp,time

REPO='adecker-web/icp-governance-lab'
REMOTE='https://github.com/'+REPO+'.git'
BRANCH='phase89-forecasts'
AREA=Path('build/89')
LEDGER=AREA/'ledger'
def require(condition):
    if not condition:
        raise ValueError('Invalid forecast publication')
def git(*args):
    return sp.check_output(['git','-C',str(LEDGER),*args],text=True).strip()
def load(file):
    return json.loads(file.read_bytes())
def digest(b):
    return sha256(b).hexdigest()
def setup():
    code=sp.run(['git','ls-remote','--exit-code',REMOTE,'refs/heads/'+BRANCH]).returncode
    if code==2:
        LEDGER.mkdir(parents=True)
        git('init','-q','-b',BRANCH)
        git('remote','add','origin',REMOTE)
    else:
        require(code==0)
        sp.run(['git','clone','--single-branch','--depth','1','--branch',BRANCH,REMOTE,str(LEDGER)],check=True)
        require((LEDGER/'experiment.json').is_file())
def validate_expert(item,proof,identifier):
    require(item['id']==identifier and item['pair']==proof['content'])
    require(item['lock']==digest(Path('experts90/lock.json').read_bytes()))
    require(item['methods']==load(Path('experts90/lock.json'))['names'][2:])
    states=[[0,0,0],[1,0,0]]
    for depth in range(1,6):
        states.extend([2,depth,v] for v in range(1,depth+1))
        states.extend([[3,depth,0],[4,depth,0]])
    require(item['states']==states and len(item['paths'])==21)
    require(all(len(paths)==27 and all(len(row)==7 and all(
        type(v) is int and 0<=v<=10000 for v in row) for row in paths) for paths in item['paths']))
    require(digest((json.dumps(item,separators=(',',':'))+'\n').encode())==proof['expertDigest'])

def attach_trust(envelope,file):
    # Preserve the original experiment even if the separate comparison fails.
    try:
        path=AREA.parent/'91'/'out'/file.name
        require(path.is_file() and path.stat().st_size<30000)
        item=load(path)
        require(item['id']==int(file.stem) and item['phase90']==envelope['proof']['expertDigest'])
        require(item['lock']==digest(Path('trust91/lock.json').read_bytes()))
        require(item['methods']==['fallback','unguarded','guarded'])
        require(len(item['paths'])==21 and all(len(paths)==27 and all(
            len(row)==3 and all(type(v) is int and 0<=v<=10000 for v in row)
            for row in paths) for paths in item['paths']))
        payload=(json.dumps(item,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (KeyError,TypeError,ValueError,OSError):
        print('::warning::No valid Phase 91 attachment for '+file.name+'. Preserve the original forecasts.')
        return
    envelope['proof']['trustDigest']=digest(payload)
    envelope['phase91']=item

def attach_intent(envelope,file):
    # This optional table cannot block the original three-way or Phase 91 issue.
    try:
        path=AREA.parent/'92'/'out'/file.name
        require(path.is_file() and path.stat().st_size<18000)
        item=load(path)
        require(item['id']==int(file.stem) and item['phase91']==envelope['proof']['trustDigest'])
        require(item['lock']==digest(Path('intent92/lock.json').read_bytes()))
        require(item['methods']==['family','intent'])
        require(item['codes']==[[i//6,(i//3)%2,i%3] for i in range(18)])
        a=envelope['forecast']['phase88']
        require(item['at']==(1 if a['origin']-a['filed']==86400 else 2))
        require(len(item['daily'])==21 and all(len(day)==18 and all(
            len(row)==2 and all(type(v) is int and 0<=v<=10000 for v in row)
            for row in day) for day in item['daily']+[item['delay']]))
        payload=(json.dumps(item,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (KeyError,TypeError,ValueError,OSError):
        print('::warning::No valid Phase 92 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['intentDigest']=digest(payload)
    envelope['phase92']=item

def attach_adoption(envelope,file):
    # Check the new table against the frozen estimates before changing any earlier record.
    try:
        path=AREA.parent/'93'/'out'/file.name
        require(path.is_file() and path.stat().st_size<20000)
        item=load(path)
        prior=envelope['phase92']
        family=envelope['forecast']['phase89']['family']
        require(item['id']==int(file.stem) and item['phase92']==envelope['proof']['intentDigest'])
        require(item['lock']==digest(Path('adoption93/lock.json').read_bytes()))
        require(item['columns']==['equalAdoption','recentAdoption','timing','equalDaily','recentDaily','unsupported'])
        require(item['at']==prior['at'] and len(item['daily'])==21)
        model=load(Path('adoption93/model.json'))
        def rate(indices):
            p=5000
            for j,k in zip(indices,(2,4,6,6,4)):
                yes,total=model[j]
                p=(yes*10000+k*p)//(total+k)
            return p
        def adopt(t,peer=None):
            out=[]
            for b in [13*t,13*(t+23)]:
                ix=[b,b+1+family]
                if peer is not None:
                    ix.append(b+4+3*family+peer)
                out.append(rate(ix))
            return out
        require(item['issue']==adopt(21) and all(type(v) is int for v in item['issue']))
        for d,day in enumerate(item['daily']):
            require(len(day)==18)
            for i,values in enumerate(day):
                peer,repeat,request=prior['codes'][i]
                a,b=adopt(22 if d==item['at'] else d,peer)
                base=prior['daily'][d][i][1]
                offset=598+85*(d if d<5 else 5 if d<=6 else 6)
                h=3*family+peer
                u=2*h+repeat
                active=rate([offset,offset+1+family,offset+4+h,offset+13+u,offset+31+3*u+request])
                cold=int(model[13*d][0]==0)
                timing=base if cold else (active+min(10000,10000*base//max(1,a)))//2
                require(values==[a,b,timing,a*timing//10000,b*timing//10000,cold])
                require(all(type(v) is int and 0<=v<=10000 for v in values))
        payload=(json.dumps(item,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError):
        print('::warning::No valid Phase 93 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['adoptionDigest']=digest(payload)
    envelope['phase93']=item

def attach_context(envelope,file):
    # Verify every optional path independently, preserving qualified earlier forecasts.
    try:
        import importlib.util
        spec=importlib.util.spec_from_file_location('phase94',Path('context94/replicate.py'))
        checker=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        path=AREA.parent/'94'/'out'/file.name
        require(path.is_file() and path.stat().st_size<35000)
        item=load(path)
        require(item['id']==int(file.stem) and item['phase93']==envelope['proof']['adoptionDigest'])
        require(item['lock']==digest(Path('context94/lock.json').read_bytes()))
        sample=item['sample']
        require(sample['id']==item['id'] and sample['version']==envelope['forecast']['phase88']['version'])
        require(not sample['base'] or re.fullmatch('[0-9a-f]{40}',sample['base']))
        require(len(sample['files'])==5 and all(len(row)==2 and all(
            v is None or re.fullmatch('[0-9a-f]{64}',v) for v in row) for row in sample['files']))
        features=item['features']
        require(len(features)==4 and all(type(n) is int and 0<=n<=k for n,k in zip(features,[2,16,3,1])))
        require(features[0]==envelope['forecast']['phase89']['family'])
        require(features[1:3]==checker.source_flags(sample))
        estimates=list(checker.paths(checker.read('context94/input')['train'],features,envelope['phase93']))
        require(item['options']==estimates and all(type(n) is int for row in item['options'] for n in row))
        payload=(json.dumps(item,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError):
        print('::warning::No valid Phase 94 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['contextDigest']=digest(payload)
    envelope['phase94']=item

def attach_calibration(envelope,file):
    # This extension is optional. Use only the accepted, precomputed Phase 93 and 94 data.
    try:
        import importlib.util
        spec=importlib.util.spec_from_file_location('phase95',Path('calibrate95/replicate.py'))
        checker=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        path=AREA.parent/'95'/'out'/file.name
        require(path.is_file() and path.stat().st_size<40000)
        expected=dict(id=int(file.stem),lock=digest(Path('calibrate95/lock.json').read_bytes()),
                      phase94=envelope['proof']['contextDigest'])
        train=load(Path('calibrate95/input.json'))['train']
        expected['options']=list(checker.paths(train,envelope['phase94'],envelope['phase93']))
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(len(expected['options'])==432 and payload==path.read_bytes())
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError):
        print('::warning::No valid Phase 95 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['calibrationDigest']=digest(payload)
    envelope['phase95']=expected

def attach_revision(envelope,file):
    # Re-extract the text from the issue-time filing, then independently rebuild every option.
    try:
        import importlib.util
        spec=importlib.util.spec_from_file_location('phase96',Path('revise96/replicate.py'))
        checker=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        path=AREA.parent/'96'/'out'/file.name
        require(path.is_file() and path.stat().st_size<40000)
        original=envelope['forecast']['phase88']
        rows=load(AREA.parent/'88'/'new-files.json')['rows']
        row,=[r for r in rows if r[0]==int(file.stem)]
        doc=checker.extract(row)
        require(doc['hash']==original['source'] and doc['filed']==original['filed'] and doc['version']==original['version'])
        expected=dict(id=doc['id'],lock=digest(Path('revise96/lock.json').read_bytes()),source=doc['hash'],
                      phase95=envelope['proof']['calibrationDigest'],cue=checker.cue(doc))
        model=checker.fit(checker.read('revise96/input')['train'])
        options=list(checker.paths(model,expected['cue'],envelope['phase94']))
        require(len(options)==432 and all(answer[0][0]==1 for answer in options))
        expected['options']=options
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError,OverflowError):
        print('::warning::No valid Phase 96 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['revisionDigest']=digest(payload)
    envelope['phase96']=expected

def attach_competition(envelope,file):
    # Rebuild both clocks with the accepted Phase 96 table and no future events.
    try:
        import importlib.util
        spec=importlib.util.spec_from_file_location('phase97',Path('compete97/replicate.py'))
        checker=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        path=AREA.parent/'97'/'out'/file.name
        require(path.is_file() and path.stat().st_size<70000)
        expected=dict(id=int(file.stem),lock=digest(Path('compete97/lock.json').read_bytes()),
                      source=envelope['forecast']['phase88']['source'],phase96=envelope['proof']['revisionDigest'])
        train=load(Path('compete97/input.json'))['train']
        routes,options=checker.paths(train,envelope['phase94'],envelope['phase96'])
        require(len(options)==432 and all(len(row)==len(routes) for row in options))
        expected.update(routes=routes,options=options)
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(payload==path.read_bytes())
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError,OverflowError):
        print('::warning::No valid Phase 97 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['competitionDigest']=digest(payload)
    envelope['phase97']=expected

def attach_survival(envelope,file):
    # Commit every possible link state. The inputs are already checked by Phases 93, 96 and 97.
    try:
        import importlib.util
        spec=importlib.util.spec_from_file_location('phase98',Path('survival98/replicate.py'))
        checker=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        path=AREA.parent/'98'/'out'/file.name
        require(path.is_file() and path.stat().st_size<150000)
        expected=dict(id=int(file.stem),lock=digest(Path('survival98/lock.json').read_bytes()),
                      source=envelope['forecast']['phase88']['source'],phase97=envelope['proof']['competitionDigest'],
                      cue=envelope['phase96']['cue'],d=envelope['phase93']['at'])
        train=load(Path('survival98/input.json'))['train']
        expected['options']=checker.options(train,envelope['phase97'],expected['cue'],expected['d'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(expected['options'] and path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 98 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['survivalDigest']=digest(payload)
    envelope['phase98']=expected

def attach_adaptive(envelope,file):
    # Recover the label from the same verified filing and independently replay all conditional forecasts.
    try:
        import importlib.util
        def module(name,path):
            spec=importlib.util.spec_from_file_location(name,Path(path))
            checker=importlib.util.module_from_spec(spec)
            spec.loader.exec_module(checker)
            return checker
        checker=module('phase99','adaptive99/replicate.py')
        archive=module('text96','revise96/replicate.py')
        path=AREA.parent/'99'/'out'/file.name
        require(path.is_file() and path.stat().st_size<150000)
        rows=load(AREA.parent/'88'/'new-files.json')['rows']
        row,=[r for r in rows if r[0]==int(file.stem)]
        doc=archive.extract(row)
        require(doc['hash']==envelope['forecast']['phase88']['source'])
        training=load(Path('adaptive99/input.json'))['training']
        novel=int(doc['text'].partition(' changes.')[0] not in training['labels'])
        expected=dict(id=doc['id'],lock=digest(Path('adaptive99/lock.json').read_bytes()),source=doc['hash'],
                      phase98=envelope['proof']['survivalDigest'],novel=novel)
        expected['options']=checker.options(training,envelope['phase98'],novel)
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(expected['options'] and path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,ImportError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 99 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['adaptiveDigest']=digest(payload)
    envelope['phase99']=expected

def attach_bounded(envelope,file):
    # Independently bind each checked Phase 99 route to the frozen Phase 100 rule.
    try:
        path=AREA.parent/'100'/'out'/file.name
        require(path.is_file() and path.stat().st_size<150000)
        lock=Path('bounded100/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        rule=fixed['rule']
        def sign(p,linked,route):
            return digest(json.dumps([rule,p,linked,route],separators=(',',':')).encode())
        options=[[p,sign(p,0,a),sign(p,1,b)] for p,a,b in envelope['phase99']['options']]
        expected=dict(id=int(file.stem),lock=digest(lock.read_bytes()),source=envelope['forecast']['phase88']['source'],
                      phase99=envelope['proof']['adaptiveDigest'],policy=rule,options=options)
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(options and path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 100 comparison for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['boundedDigest']=digest(payload)
    envelope['phase100']=expected

def attach_verified(envelope,file):
    # Rebuild the expected binding from existing validated fields and the pinned Lab.
    try:
        path=AREA.parent/'101'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('evidence101/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('evidence101/manifest.json'))
        cert=load(Path('evidence101/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        require(envelope['phase100']['source']==doc['source'] and envelope['phase100']['policy']==fixed['phase100'])
        root=load(Path('select88/basis.json'))['root']
        trace=digest(json.dumps([root,doc['source'],doc['values'][0]],separators=(',',':')).encode())
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase100=envelope['proof']['boundedDigest'],
                      memory=fixed['source']['survival98/training.json'],lab=cert['id'],module=pins['wasm'],
                      checkpoint=pins['checkpoint'],trace=trace)
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 101 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['verifiedDigest']=digest(payload)
    envelope['phase101']=expected

def attach_paired(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'102'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('paired102/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('paired102/manifest.json'))
        cert=load(Path('paired102/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase101']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase101'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase101=envelope['proof']['verifiedDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 102 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['pairedDigest']=digest(payload)
    envelope['phase102']=expected

def attach_directional(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'103'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('direction103/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('direction103/manifest.json'))
        cert=load(Path('direction103/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase102']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase102'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase102=envelope['proof']['pairedDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 103 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['directionalDigest']=digest(payload)
    envelope['phase103']=expected

def attach_joint(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'104'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('joint104/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('joint104/manifest.json'))
        cert=load(Path('joint104/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase103']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase103'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase103=envelope['proof']['directionalDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 104 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['jointDigest']=digest(payload)
    envelope['phase104']=expected

def attach_transfer(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'105'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('transfer105/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('transfer105/manifest.json'))
        cert=load(Path('transfer105/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase104']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase104'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase104=envelope['proof']['jointDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 105 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['transferDigest']=digest(payload)
    envelope['phase105']=expected

def attach_event(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'106'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('event106/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('event106/manifest.json'))
        cert=load(Path('event106/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase105']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase105'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase105=envelope['proof']['transferDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 106 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['eventDigest']=digest(payload)
    envelope['phase106']=expected

def attach_timing(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'107'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('timing107/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('timing107/manifest.json'))
        cert=load(Path('timing107/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase106']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase106'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase106=envelope['proof']['eventDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 107 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['timingDigest']=digest(payload)
    envelope['phase107']=expected

def attach_mixture(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'108'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('mix108/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('mix108/manifest.json'))
        cert=load(Path('mix108/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase107']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase107'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase107=envelope['proof']['timingDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 108 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['mixtureDigest']=digest(payload)
    envelope['phase108']=expected

def attach_recall(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'109'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('recall109/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('recall109/manifest.json'))
        cert=load(Path('recall109/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase108']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase108'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase108=envelope['proof']['mixtureDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 109 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['recallDigest']=digest(payload)
    envelope['phase109']=expected

def attach_dissent(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'110'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('dissent110/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('dissent110/manifest.json'))
        cert=load(Path('dissent110/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase109']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase109'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase109=envelope['proof']['recallDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 110 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['dissentDigest']=digest(payload)
    envelope['phase110']=expected

def attach_counsel(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'111'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('counsel111/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('counsel111/manifest.json'))
        cert=load(Path('counsel111/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase110']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase110'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase110=envelope['proof']['dissentDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 111 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['counselDigest']=digest(payload)
    envelope['phase111']=expected

def attach_attest(envelope,file):
    # An unavailable comparison must never prevent the original publication.
    try:
        path=AREA.parent/'112'/'out'/file.name
        require(path.is_file() and path.stat().st_size<2000)
        lock=Path('proof112/lock.json')
        fixed=load(lock)
        for name,expected_hash in fixed['source'].items():
            require(digest(Path(name).read_bytes())==expected_hash)
        pins=load(Path('proof112/manifest.json'))
        cert=load(Path('proof112/opening.json'))
        require(pins['rule']==fixed['rule'] and digest(cert['wire'].encode())==pins['checkpoint'])
        doc=envelope['forecast']['phase88']
        prev=envelope['phase111']
        require(prev['source']==doc['source'] and prev['version']==doc['version'] and prev['rule']==fixed['phase111'])
        expected=dict(id=int(file.stem),source=doc['source'],version=doc['version'],lock=digest(lock.read_bytes()),
                      rule=fixed['rule'],phase111=envelope['proof']['counselDigest'],memory=fixed['memory'],
                      lab=cert['id'],module=pins['wasm'],checkpoint=pins['checkpoint'])
        payload=(json.dumps(expected,separators=(',',':'))+'\n').encode()
        require(path.read_bytes()==payload)
    except (IndexError,KeyError,TypeError,ValueError,OSError,RecursionError,AttributeError,ArithmeticError):
        print('::warning::No valid Phase 112 record for '+file.name+'. Earlier forecasts are preserved.')
        return
    envelope['proof']['attestDigest']=digest(payload)
    envelope['phase112']=expected

def prepare(source,run,attempt,now,with_experts=False,with_trust=False,with_intent=False,with_adoption=False,with_context=False,with_calibration=False,with_revision=False,with_competition=False,with_survival=False,with_adaptive=False,with_bounded=False,with_verified=False,with_paired=False,with_directional=False,with_joint=False,with_transfer=False,with_event=False,with_timing=False,with_mixture=False,with_recall=False,with_dissent=False,with_counsel=False,with_attest=False):
    require(re.fullmatch('[0-9a-f]{40}',source) and run.isdecimal() and attempt.isdecimal())
    limits=load(Path('stall89/lock.json'))['prospective']
    banner={'phase':89,'scope':limits,'readOnly':True}
    marker=LEDGER/'experiment.json'
    staged=[]
    if not marker.exists():
        with marker.open('x') as f:
            f.write(json.dumps(banner,separators=(',',':'))+'\n')
        staged.append(marker.name)
    else:
        require(load(marker)==banner)
    records=[p for p in LEDGER.glob('*.json') if p.name!='experiment.json']
    require(len(records)<=20 and all(re.fullmatch('[0-9]+.json',p.name) for p in records))
    for file in sorted((AREA/'out').glob('*.json')):
        require(re.fullmatch(r'[0-9]+\.json',file.name) and file.stat().st_size<50000)
        body=load(file)
        require(set(body)=={'phase88','phase89'})
        a,b=body['phase88'],body['phase89']
        require(a['id']==int(file.stem) and a['id']>=145779 and a['filed']>=1798866000)
        require(a['lock']==digest(Path('select88/lock.json').read_bytes()))
        require(b['lock']==digest(Path('stall89/lock.json').read_bytes()))
        require(a['origin']==((a['filed']-18000)//86400+1)*86400+18000)
        require(len(a['days'])==len(b['paths'])==21)
        require(a['filed']<=now)
        require(all(isinstance(v,int) and 0<=v<=10000 for v in a['values']) and len(a['values'])==3)
        target=LEDGER/file.name
        if target.exists() or now+90>=a['origin']:
            continue
        require(len(records)<20)
        proof=dict(source=source,run=run,attempt=attempt,url=f'https://github.com/{REPO}/actions/runs/{run}/attempts/{attempt}',
                   content=digest(file.read_bytes()))
        envelope={'proof':proof,'forecast':body}
        if with_experts:
            extra=AREA.parent/'90'/'out'/file.name
            require(extra.is_file() and extra.stat().st_size<50000)
            proof['expertDigest']=digest(extra.read_bytes())
            envelope['phase90']=load(extra)
            validate_expert(envelope['phase90'],proof,a['id'])
            if with_trust:
                attach_trust(envelope,file)
                if with_intent:
                    attach_intent(envelope,file)
                    if with_adoption:
                        attach_adoption(envelope,file)
                        if with_context:
                            attach_context(envelope,file)
                            if with_calibration:
                                attach_calibration(envelope,file)
                                if with_revision:
                                    attach_revision(envelope,file)
                                    if with_competition:
                                        attach_competition(envelope,file)
                                        if with_survival:
                                            attach_survival(envelope,file)
                                            if with_adaptive:
                                                attach_adaptive(envelope,file)
                                                if with_bounded:
                                                    attach_bounded(envelope,file)
                                                    if with_verified:
                                                        attach_verified(envelope,file)
                                                        if with_paired and 'phase101' in envelope:
                                                            attach_paired(envelope,file)
                                                            if with_directional and 'phase102' in envelope:
                                                                attach_directional(envelope,file)
                                                                if with_joint and 'phase103' in envelope:
                                                                    attach_joint(envelope,file)
                                                                    if with_transfer and 'phase104' in envelope:
                                                                        attach_transfer(envelope,file)
                                                                        if with_event and 'phase105' in envelope:
                                                                            attach_event(envelope,file)
                                                                            if with_timing and 'phase106' in envelope:
                                                                                attach_timing(envelope,file)
                                                                                if with_mixture and 'phase107' in envelope:
                                                                                    attach_mixture(envelope,file)
                                                                                    if with_recall and 'phase108' in envelope:
                                                                                        attach_recall(envelope,file)
        if with_dissent and 'phase109' in envelope:
            attach_dissent(envelope,file)
        if with_counsel and 'phase110' in envelope:
            attach_counsel(envelope,file)
        if with_attest and 'phase111' in envelope:
            attach_attest(envelope,file)
        with target.open('x') as f:
            f.write(json.dumps(envelope,separators=(',',':'))+'\n')
        records.append(target)
        staged.append(file.name)
    return staged
def main():
    import sys
    require(os.environ.get('GITHUB_REPOSITORY')==REPO and os.environ.get('GITHUB_REF')=='refs/heads/main')
    if sys.argv[1:]==['setup']:
        setup()
        return
    require(sys.argv[1:] in (['publish'],['publish','--experts90'],['publish','--experts90','--trust91'],
                             ['publish','--experts90','--trust91','--intent92'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108','--recall109'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108','--recall109','--dissent110'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108','--recall109','--dissent110','--counsel111'],
                             ['publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108','--recall109','--dissent110','--counsel111','--proof112']))
    require(git('remote','get-url','origin')==REMOTE and git('branch','--show-current')==BRANCH)
    files=prepare(os.environ['GITHUB_SHA'],os.environ['GITHUB_RUN_ID'],os.environ['GITHUB_RUN_ATTEMPT'],
                  int(time.time()),with_experts='--experts90' in sys.argv[2:],with_trust='--trust91' in sys.argv[2:],
                  with_intent='--intent92' in sys.argv[2:],with_adoption='--adoption93' in sys.argv[2:],
                  with_context='--context94' in sys.argv[2:],with_calibration='--calibrate95' in sys.argv[2:],
                  with_revision='--revise96' in sys.argv[2:],with_competition='--compete97' in sys.argv[2:],
                  with_survival='--survival98' in sys.argv[2:],with_adaptive='--adaptive99' in sys.argv[2:],
                  with_bounded='--bounded100' in sys.argv[2:],with_verified='--evidence101' in sys.argv[2:],
                  with_paired='--paired102' in sys.argv[2:],
                  with_directional='--direction103' in sys.argv[2:],
                  with_joint='--joint104' in sys.argv[2:],
                  with_transfer='--transfer105' in sys.argv[2:],
                  with_event='--event106' in sys.argv[2:],
                  with_timing='--timing107' in sys.argv[2:],
                  with_mixture='--mix108' in sys.argv[2:],
                  with_recall='--recall109' in sys.argv[2:],
                  with_dissent='--dissent110' in sys.argv[2:],
                  with_counsel='--counsel111' in sys.argv[2:],
                  with_attest='--proof112' in sys.argv[2:])
    if not files:
        print('No new eligible forecast.')
        return
    git('add','--',*files)
    require(sorted(git('diff','--cached','--name-only').splitlines())==sorted(files))
    require(all(x.startswith('A\t') for x in git('diff','--cached','--name-status').splitlines()))
    git('-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com',
        'commit','-qm','Record public GuestOS forecasts for the 20-release experiment')
    git('push','origin','HEAD:refs/heads/'+BRANCH)
    require(git('ls-remote','origin','refs/heads/'+BRANCH).split()[0]==git('rev-parse','HEAD'))
    print('Verified public data commit',git('rev-parse','HEAD'),files)
if __name__=='__main__':
    main()
