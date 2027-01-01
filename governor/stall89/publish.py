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
def prepare(source,run,attempt,now):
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
        with target.open('x') as f:
            f.write(json.dumps({'proof':proof,'forecast':body},separators=(',',':'))+'\n')
        records.append(target)
        staged.append(file.name)
    return staged
def main():
    import sys
    require(os.environ.get('GITHUB_REPOSITORY')==REPO and os.environ.get('GITHUB_REF')=='refs/heads/main')
    if sys.argv[1:]==['setup']:
        setup()
        return
    require(sys.argv[1:]==['publish'])
    require(git('remote','get-url','origin')==REMOTE and git('branch','--show-current')==BRANCH)
    files=prepare(os.environ['GITHUB_SHA'],os.environ['GITHUB_RUN_ID'],os.environ['GITHUB_RUN_ATTEMPT'],int(time.time()))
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
