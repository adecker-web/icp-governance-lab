"""Run the real Phase 95 writer against a disposable repository."""
import copy,json,os,subprocess as sp,sys,tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path('stall89').resolve()))
import publish as pub
from witness import witness,canonical

pair,item,trust,intent,adoption,context,calibration=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
import {extension} from './experts90/forward.mjs';
const d={id:145779,filed:1798866060,version:'b'.repeat(40),text:'GuestOS base changes.',kind:1,commits:6,base:'c'.repeat(40),hash:'a'.repeat(64)};
const pair=preset(d,[6500,7400,6600]);
import {sidecar} from './trust91/forward.mjs';
const item=extension(d,pair);
import {table} from './intent92/forward.mjs';
const trust=sidecar(item);
import {table as forecast} from './adoption93/forward.mjs';
const intent=table(pair,item,trust);
import {table as choices} from './context94/forward.mjs';
const adoption=forecast(pair,item,trust,intent);
const sample={id:d.id,version:d.version,base:d.base,entry:['rs/replica/src/main.rs','rs/replica/src/main.rs'],
 files:Array.from({length:5},()=>['2'.repeat(64),'3'.repeat(64)]),packages:[1,2]};
import {table as calibrate} from './calibrate95/forward.mjs';
const context=choices(d,sample,pair,item,trust,intent,adoption);
console.log(JSON.stringify([pair,item,trust,intent,adoption,context,calibrate(context,adoption)]));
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
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95']),\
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
        extra92=Path(tmp)/'92'/'out'/name
        extra92.parent.mkdir(parents=True)
        earlier=copy.deepcopy(base)
        pub.attach_trust(earlier,draft)
        for payload in [None,b'not json',canonical({**intent,'phase91':'x'}),canonical({**intent,'daily':[]})]:
            attempt=copy.deepcopy(earlier)
            if payload is not None:
                extra92.write_bytes(payload)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_intent(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        extra92.write_bytes(canonical(intent))
        pub.attach_intent(earlier,draft)
        extra93=Path(tmp)/'93'/'out'/name
        extra93.parent.mkdir(parents=True)
        assert earlier['phase92']==intent
        damaged=copy.deepcopy(adoption)
        damaged['daily'][19][6][4]+=1
        for payload in [None,b'not json',canonical({**adoption,'phase92':'x'}),canonical({**adoption,'daily':[]}),
                        canonical({**adoption,'issue':[5000,5000]}),canonical(damaged)]:
            attempt=copy.deepcopy(earlier)
            if payload is not None:
                extra93.write_bytes(payload)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_adoption(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        extra93.write_bytes(canonical(adoption))
        pub.attach_adoption(earlier,draft)
        extra94=Path(tmp)/'94'/'out'/name
        extra94.parent.mkdir(parents=True)
        assert earlier['phase93']==adoption
        broken=copy.deepcopy(context)
        broken['options'][431][2]+=1
        for payload in [None,b'not json',canonical({**context,'phase93':'x'}),canonical({**context,'options':[]}),
                        canonical({**context,'features':[0,0,0,0]}),canonical(broken)]:
            attempt=copy.deepcopy(earlier)
            if payload is not None:
                extra94.write_bytes(payload)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_context(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        extra94.write_bytes(canonical(context))
        pub.attach_context(earlier,draft)
        assert earlier['phase94']==context
        extra95=Path(tmp)/'95'/'out'/name
        extra95.parent.mkdir(parents=True)
        bad=copy.deepcopy(calibration)
        bad['options'][431][0][3]+=1
        for payload in [None,b'not json',canonical({**calibration,'phase94':'x'}),canonical({**calibration,'options':[]}),
                        canonical({**calibration,'id':145780}),canonical(bad),canonical(calibration)+b' ']:
            attempt=copy.deepcopy(earlier)
            if payload is not None:
                extra95.write_bytes(payload)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_calibration(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        extra95.write_bytes(canonical(calibration))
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
        assert record['phase95']==calibration
        assert verify(record)['calibration']==calibration and verify(record)['calibrationDigest']==pub.digest(canonical(calibration))
        assert record['phase94']==context
        assert verify(record)['context']==context and verify(record)['contextDigest']==pub.digest(canonical(context))
        assert record['phase92']==intent and record['phase93']==adoption
        assert verify(record)['adoption']==adoption and verify(record)['adoptionDigest']==pub.digest(canonical(adoption))
        assert verify(record)['intent']==intent and verify(record)['intentDigest']==pub.digest(canonical(intent))
        corrupt=copy.deepcopy(record)
        corrupt['phase90']['paths'][20][26][6]+=1
        rejects(lambda:verify(corrupt))
        del corrupt['phase90']
        rejects(lambda:verify(corrupt))
        pub.LEDGER=pub.AREA/'second'
        pub.setup()
        assert pub.load(pub.LEDGER/name)==record
        # Missing Phase 95 data must not block the earlier models.
        later=copy.deepcopy(pair)
        later['phase88']['id']=145780
        latername='145780.json'
        (draft.parent/latername).write_bytes(canonical(later))
        newitem={**item,'id':145780,'pair':pub.digest(canonical(later))}
        (extra.parent/latername).write_bytes(canonical(newitem))
        newtrust={**trust,'id':145780,'phase90':pub.digest(canonical(newitem))}
        (shadow.parent/latername).write_bytes(canonical(newtrust))
        next92={**intent,'id':145780,'phase91':pub.digest(canonical(newtrust))}
        (extra92.parent/latername).write_bytes(canonical(next92))
        next93={**adoption,'id':145780,'phase92':pub.digest(canonical(next92))}
        (extra93.parent/latername).write_bytes(canonical(next93))
        next94={**context,'id':145780,'phase93':pub.digest(canonical(next93)),'sample':{**context['sample'],'id':145780}}
        (extra94.parent/latername).write_bytes(canonical(next94))
        with redirect_stdout(StringIO()):
            pub.main()
        original=pub.load(pub.LEDGER/latername)
        assert original['forecast']==later and original['phase90']==newitem
        assert original['phase91']==newtrust and original['phase92']==next92 and original['phase93']==next93 and original['phase94']==next94
        assert 'phase95' not in original
        assert 'calibrationDigest' not in original['proof']
        assert pub.load(pub.LEDGER/name)==record
print('Verified binding, deduplication, independent readback and original publication without a Phase 95 record.')
