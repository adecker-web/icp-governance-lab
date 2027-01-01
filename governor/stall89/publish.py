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

def prepare(source,run,attempt,now,with_experts=False,with_trust=False,with_intent=False):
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
                             ['publish','--experts90','--trust91','--intent92']))
    require(git('remote','get-url','origin')==REMOTE and git('branch','--show-current')==BRANCH)
    files=prepare(os.environ['GITHUB_SHA'],os.environ['GITHUB_RUN_ID'],os.environ['GITHUB_RUN_ATTEMPT'],
                  int(time.time()),with_experts='--experts90' in sys.argv[2:],with_trust='--trust91' in sys.argv[2:],
                  with_intent='--intent92' in sys.argv[2:])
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
