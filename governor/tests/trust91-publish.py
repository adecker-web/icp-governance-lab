"""Run the real Phase 91 writer against a disposable repository."""
import copy,json,os,subprocess as sp,sys,tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path('stall89').resolve()))
import publish as pub
from witness import witness,canonical

pair,item,trust=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
import {extension} from './experts90/forward.mjs';
const d={id:145779,filed:1798866060,version:'b'.repeat(40),text:'GuestOS base changes.',kind:1,hash:'a'.repeat(64)};
const pair=preset(d,[6500,7400,6600]);
import {sidecar} from './trust91/forward.mjs';
const item=extension(d,pair);
console.log(JSON.stringify([pair,item,sidecar(item)]));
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
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish','--experts90','--trust91']),\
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
        shadow=Path(tmp)/'91'/'out'/name
        shadow.parent.mkdir(parents=True)
        from contextlib import redirect_stdout
        from io import StringIO
        base=dict(proof=dict(expertDigest=pub.digest(canonical(item))),phase90=item,forecast=pair)
        for payload in [None,b'not json',canonical({**trust,'phase90':'x'}),canonical({**trust,'paths':[]})]:
            attempt=copy.deepcopy(base)
            if payload is not None:
                shadow.write_bytes(payload)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_trust(attempt,draft)
            assert attempt==base and 'warning' in output.getvalue()
        shadow.write_bytes(canonical(trust))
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
        assert verify(record)['trust']==trust and verify(record)['trustDigest']==pub.digest(canonical(trust))
        assert record['phase91']==trust
        corrupt=copy.deepcopy(record)
        corrupt['phase90']['paths'][20][26][6]+=1
        rejects(lambda:verify(corrupt))
        del corrupt['phase90']
        rejects(lambda:verify(corrupt))
        pub.LEDGER=pub.AREA/'second'
        pub.setup()
        assert pub.load(pub.LEDGER/name)==record
        # A new eligible release with no Phase 91 output must still publish its original record.
        later=copy.deepcopy(pair)
        later['phase88']['id']=145780
        latername='145780.json'
        (draft.parent/latername).write_bytes(canonical(later))
        newitem={**item,'id':145780,'pair':pub.digest(canonical(later))}
        (extra.parent/latername).write_bytes(canonical(newitem))
        with redirect_stdout(StringIO()):
            pub.main()
        original=pub.load(pub.LEDGER/latername)
        assert original['forecast']==later and original['phase90']==newitem
        assert 'phase91' not in original and 'trustDigest' not in original['proof']
        assert pub.load(pub.LEDGER/name)==record
print('Verified binding, deduplication, independent readback and original publication without a Phase 91 record.')
