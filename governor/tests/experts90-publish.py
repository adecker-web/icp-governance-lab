"""Run the real three-generation writer against a disposable repository."""
import copy,json,os,subprocess as sp,sys,tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path('stall89').resolve()))
import publish as pub
from witness import witness,canonical

pair,item=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
import {extension} from './experts90/forward.mjs';
const d={id:145779,filed:1798866060,version:'b'.repeat(40),text:'GuestOS base changes.',kind:1,hash:'a'.repeat(64)};
const pair=preset(d,[6500,7400,6600]);
console.log(JSON.stringify([pair,extension(d,pair)]));
"""]))
def rejects(action):
    try:
        action()
    except ValueError:
        return
    raise AssertionError('invalid record accepted')

with tempfile.TemporaryDirectory() as tmp:
    pub.AREA=Path(tmp)/'89'
    pub.AREA.mkdir()
    pub.LEDGER=pub.AREA/'ledger'
    pub.REMOTE=str(Path(tmp)/'test.git')
    sp.run(['git','init','-q','--bare',pub.REMOTE],check=True)
    with patch.dict(os.environ,GITHUB_REPOSITORY=pub.REPO,GITHUB_REF='refs/heads/main',GITHUB_SHA='a'*40,
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish','--experts90']),\
                    patch.object(pub.time,'time',return_value=1798866500):
        pub.setup()
        pub.main()
        marker=pub.git('rev-parse','HEAD')
        name='145779.json'
        extra=Path(tmp)/'90'/'out'/name
        extra.parent.mkdir(parents=True)
        draft=pub.AREA/'out'/name
        draft.parent.mkdir()
        draft.write_bytes(canonical(pair))
        rejects(pub.main)
        for field,value in [('lock','x'),('pair','x'),('paths',[]),('states',[]),('id',145800)]:
            extra.write_bytes(canonical({**item,field:value}))
            rejects(pub.main)
        assert marker==pub.git('rev-parse','HEAD')
        extra.write_bytes(canonical(item))
        pub.main()
        commit=pub.git('rev-parse','HEAD')
        pub.main()
        assert marker!=commit==pub.git('rev-parse','HEAD')
        record=pub.load(pub.LEDGER/name)
        assert record['forecast']==pair and record['phase90']==item
        assert record['proof']['content']==pub.digest(canonical(pair))
        assert record['proof']['expertDigest']==pub.digest(canonical(item))
        job=dict(name='forecast',run_id=10001,run_attempt=1,head_branch='main',head_sha='a'*40,id=1234,
                 workflow_name='Publish Phase 89 release forecasts',conclusion='success',
                 steps=[dict(name='Confirm publication window',conclusion='success',completed_at='2027-01-02T05:08:01Z')])
        def verify(data):
            return witness(data,name,commit,job,"Verified public data commit "+commit+" ['145779.json']")
        assert verify(record)['expert']==item
        corrupt=copy.deepcopy(record)
        corrupt['phase90']['paths'][20][26][6]+=1
        rejects(lambda:verify(corrupt))
        del corrupt['phase90']
        rejects(lambda:verify(corrupt))
        pub.LEDGER=pub.AREA/'second'
        pub.setup()
        assert pub.load(pub.LEDGER/name)==record
print('Verified append-only three-generation publication, binding, deduplication and independent readback.')
