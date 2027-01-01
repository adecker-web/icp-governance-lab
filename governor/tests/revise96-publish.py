"""Run the real Phase 96 writer against a disposable repository."""
import copy,json,os,subprocess as sp,sys,tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path('stall89').resolve()))
import publish as pub
from witness import witness,canonical

pair,item,trust,intent,adoption,context,calibration,revision,row=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
import {extension} from './experts90/forward.mjs';
import {document} from './forecast87/notes.mjs';
const row=[145779,1798866060,'elect','GuestOS','release-2027-01-02_11-42-variant since '+'c'.repeat(40)+
 '\\n[change](https://github.com/dfinity/ic/commit/abcdef) Core: raise limit','',{replica_version_to_elect:'b'.repeat(40)}];
const d=document(row);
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
import {table as revise} from './revise96/forward.mjs';
const calibration=calibrate(context,adoption);
console.log(JSON.stringify([pair,item,trust,intent,adoption,context,calibration,revise(d,context,calibration),row]));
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
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96']),\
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
        extra.write_bytes(canonical(item))
        filings=Path(tmp)/'88'/'new-files.json'
        filings.parent.mkdir()
        filings.write_bytes(canonical(dict(rows=[row])))
        from contextlib import redirect_stdout
        from io import StringIO
        earlier=dict(proof=dict(expertDigest=pub.digest(canonical(item))),phase90=item,forecast=pair)
        for n,data,attach in [(91,trust,pub.attach_trust),(92,intent,pub.attach_intent),
                              (93,adoption,pub.attach_adoption),(94,context,pub.attach_context),
                              (95,calibration,pub.attach_calibration)]:
            path=Path(tmp)/str(n)/'out'/name
            path.parent.mkdir(parents=True)
            path.write_bytes(canonical(data))
            attach(earlier,draft)
            assert earlier['phase'+str(n)]==data
        assert revision['cue']==2 and len(revision['options'])==432
        path=Path(tmp)/'96'/'out'/name
        path.parent.mkdir(parents=True)
        def check_skip():
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_revision(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        check_skip()
        bad=copy.deepcopy(revision)
        bad['options'][431][0][2]+=1
        for data in [b'not json',canonical({**revision,'options':[]}),canonical({**revision,'phase95':'x'}),
                     canonical({**revision,'source':'x'}),canonical({**revision,'cue':3}),canonical(bad),canonical(revision)+b' ']:
            path.write_bytes(data)
            check_skip()
        path.write_bytes(canonical(revision))
        changed=copy.deepcopy(row)
        changed[4]+=' amended'
        for rows in [[],[changed],[row,row]]:
            filings.write_bytes(canonical(dict(rows=rows)))
            check_skip()
        filings.write_bytes(canonical(dict(rows=[row])))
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
        assert record['phase96']==revision and verify(record)['revision']==revision
        assert verify(record)['revisionDigest']==pub.digest(canonical(revision))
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
        # Missing Phase 96 data must not block the earlier models.
        later=copy.deepcopy(pair)
        later['phase88']['id']=145780
        latername='145780.json'
        (draft.parent/latername).write_bytes(canonical(later))
        newitem={**item,'id':145780,'pair':pub.digest(canonical(later))}
        (extra.parent/latername).write_bytes(canonical(newitem))
        newtrust={**trust,'id':145780,'phase90':pub.digest(canonical(newitem))}
        next92={**intent,'id':145780,'phase91':pub.digest(canonical(newtrust))}
        next93={**adoption,'id':145780,'phase92':pub.digest(canonical(next92))}
        next94={**context,'id':145780,'phase93':pub.digest(canonical(next93)),'sample':{**context['sample'],'id':145780}}
        next95={**calibration,'id':145780,'phase94':pub.digest(canonical(next94))}
        for n,data in [(91,newtrust),(92,next92),(93,next93),(94,next94),(95,next95)]:
            (Path(tmp)/str(n)/'out'/latername).write_bytes(canonical(data))
        with redirect_stdout(StringIO()):
            pub.main()
        original=pub.load(pub.LEDGER/latername)
        assert original['forecast']==later and original['phase90']==newitem
        assert original['phase91']==newtrust and original['phase92']==next92 and original['phase93']==next93 and original['phase94']==next94
        assert original['phase95']==next95 and 'phase96' not in original
        assert 'revisionDigest' not in original['proof']
        assert pub.load(pub.LEDGER/name)==record
print('Verified binding, deduplication, independent readback and original publication without a Phase 96 record.')
