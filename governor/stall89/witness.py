"""Reconstruct publication from public Git history and a matching Actions job.

Use from governor/. Reading job logs requires read-only access to GitHub Actions.
Store evidence promptly, while the original run logs remain available.
"""
import datetime as dt
import json,re,subprocess as sp,tempfile
from pathlib import Path
from publish import digest,require,REPO,BRANCH,REMOTE,AREA,validate_expert

def canonical(obj):
    return (json.dumps(obj,separators=(',',':'))+'\n').encode()

def witness(raw,filename,commit,job,log):
    record=raw['forecast']
    proof=raw['proof']
    run=str(int(proof['run']))
    attempt=str(int(proof['attempt']))
    url=f'https://github.com/{REPO}/actions/runs/{run}/attempts/{attempt}'
    require(re.fullmatch('[0-9a-f]{40}',commit))
    require(filename==str(record['phase88']['id'])+'.json')
    require(proof['url']==url and proof['content']==digest(canonical(record)))
    require(job['name']=='forecast' and job['conclusion']=='success' and job['head_branch']=='main')
    require(job['workflow_name']=='Publish Phase 89 release forecasts')
    require(job['head_sha']==proof['source'] and str(job['run_id'])==run and str(job['run_attempt'])==attempt)
    entries=[s for s in job['steps'] if s['name']=='Confirm publication window']
    require(len(entries)==1 and entries[0]['conclusion']=='success')
    time=int(dt.datetime.fromisoformat(entries[0]['completed_at']).timestamp())
    require(any('Verified public data commit '+commit+' [' in row and repr(filename) in row for row in log.splitlines()))
    result=dict(time=time,url=url,commit=commit,record=record,job=job['id'],digest=proof['content'])
    require(('phase90' in raw)==('expertDigest' in proof))
    if 'phase90' in raw:
        validate_expert(raw['phase90'],proof,record['phase88']['id'])
        result.update(expert=raw['phase90'],expertDigest=proof['expertDigest'])
    # The Phase 91 scorer validates this optional field separately. A missing
    # or invalid new prediction cannot disqualify the original comparison.
    if 'phase91' in raw or 'trustDigest' in proof:
        result.update(trust=raw.get('phase91'),trustDigest=proof.get('trustDigest'))
    if 'phase92' in raw or 'intentDigest' in proof:
        result.update(intent=raw.get('phase92'),intentDigest=proof.get('intentDigest'))
    if 'phase93' in raw or 'adoptionDigest' in proof:
        result.update(adoption=raw.get('phase93'),adoptionDigest=proof.get('adoptionDigest'))
    if 'phase94' in raw or 'contextDigest' in proof:
        result.update(context=raw.get('phase94'),contextDigest=proof.get('contextDigest'))
    if 'phase95' in raw or 'calibrationDigest' in proof:
        result.update(calibration=raw.get('phase95'),calibrationDigest=proof.get('calibrationDigest'))
    if 'phase96' in raw or 'revisionDigest' in proof:
        result.update(revision=raw.get('phase96'),revisionDigest=proof.get('revisionDigest'))
    if 'phase97' in raw or 'competitionDigest' in proof:
        result.update(competition=raw.get('phase97'),competitionDigest=proof.get('competitionDigest'))
    if 'phase98' in raw or 'survivalDigest' in proof:
        result.update(survival=raw.get('phase98'),survivalDigest=proof.get('survivalDigest'))
    if 'phase99' in raw or 'adaptiveDigest' in proof:
        result.update(adaptive=raw.get('phase99'),adaptiveDigest=proof.get('adaptiveDigest'))
    if 'phase100' in raw or 'boundedDigest' in proof:
        result.update(bounded=raw.get('phase100'),boundedDigest=proof.get('boundedDigest'))
    if 'phase101' in raw or 'verifiedDigest' in proof:
        result.update(verified=raw.get('phase101'),verifiedDigest=proof.get('verifiedDigest'))
    if 'phase102' in raw or 'pairedDigest' in proof:
        result.update(paired=raw.get('phase102'),pairedDigest=proof.get('pairedDigest'))
    if 'phase103' in raw or 'directionalDigest' in proof:
        result.update(directional=raw.get('phase103'),directionalDigest=proof.get('directionalDigest'))
    if 'phase104' in raw or 'jointDigest' in proof:
        result.update(joint=raw.get('phase104'),jointDigest=proof.get('jointDigest'))
    if 'phase105' in raw or 'transferDigest' in proof:
        result.update(transfer=raw.get('phase105'),transferDigest=proof.get('transferDigest'))
    if 'phase106' in raw or 'eventDigest' in proof:
        result.update(event=raw.get('phase106'),eventDigest=proof.get('eventDigest'))
    if 'phase107' in raw or 'timingDigest' in proof:
        result.update(timing=raw.get('phase107'),timingDigest=proof.get('timingDigest'))
    if 'phase108' in raw or 'mixtureDigest' in proof:
        result.update(mixture=raw.get('phase108'),mixtureDigest=proof.get('mixtureDigest'))
    if 'phase109' in raw or 'recallDigest' in proof:
        result.update(recall=raw.get('phase109'),recallDigest=proof.get('recallDigest'))
    if 'phase110' in raw or 'dissentDigest' in proof:
        result.update(dissent=raw.get('phase110'),dissentDigest=proof.get('dissentDigest'))
    if 'phase111' in raw or 'counselDigest' in proof:
        result.update(counsel=raw.get('phase111'),counselDigest=proof.get('counselDigest'))
    if 'phase112' in raw or 'attestDigest' in proof:
        result.update(attest=raw.get('phase112'),attestDigest=proof.get('attestDigest'))
    return result

def collect():
    records={}
    with tempfile.TemporaryDirectory() as tmp:
        sp.run(['git','clone','--quiet','--bare','--single-branch','--branch',BRANCH,REMOTE,tmp],check=True)
        def git(*args):
            return sp.check_output(['git','-C',tmp,*args],text=True).strip()
        paths=git('ls-tree','-r','--name-only','HEAD').splitlines()
        require('experiment.json' in paths and len(paths)<=21)
        for filename in paths:
            if filename=='experiment.json':
                continue
            require(re.fullmatch(r'[0-9]+\.json',filename))
            commits=git('log','--format=%H','--',filename).splitlines()
            require(len(commits)==1)
            raw=json.loads(git('show','HEAD:'+filename))
            run=int(raw['proof']['run'])
            attempt=int(raw['proof']['attempt'])
            def api(path):
                return sp.check_output(['gh','api',f'repos/{REPO}/actions/'+path],text=True)
            jobs=json.loads(api(f'runs/{run}/attempts/{attempt}/jobs'))['jobs']
            job,=[j for j in jobs if j['name']=='forecast']
            log=api('jobs/'+str(int(job['id']))+'/logs')
            records[filename[:-5]]=witness(raw,filename,commits[0],job,log)
        print('Verified ledger',git('rev-parse','HEAD'),'receipts',len(records))
    AREA.mkdir(parents=True,exist_ok=True)
    (AREA/'witnesses.json').write_bytes(canonical(records))

if __name__=='__main__':
    collect()
