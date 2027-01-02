"""Run the real Phase 112 writer against a disposable repository."""
import copy,json,os,subprocess as sp,sys,tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path('stall89').resolve()))
import publish as pub
from witness import witness,canonical

pair,item,trust,intent,adoption,context,calibration,revision,competition,survival,adaptive,bounded,verified,paired,directional,joint,transfer,event,timing,mixture,recall,dissent,counsel,attest,row=json.loads(sp.check_output(['node','--input-type=module','-e',"""
import {preset} from './stall89/forward.mjs';
import {extension} from './experts90/forward.mjs';
import {document} from './forecast87/notes.mjs';
const row=[145779,1798866060,'elect','GuestOS','release-2027-01-02_11-42-base since '+'c'.repeat(40)+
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
import {table as table97} from './compete97/forward.mjs';
const revision=revise(d,context,calibration);
import {table as table98} from './survival98/forward.mjs';
const competition=table97(d,context,revision);
import {table as table99} from './adaptive99/forward.mjs';
import {table as table100} from './bounded100/forward.mjs';
const survival=table98(d,competition),adaptive=table99(d,survival);
import {table as table101} from './evidence101/forward.mjs';
import {table as table102} from './paired102/forward.mjs';
import {table as table103} from './direction103/forward.mjs';
import {table as table104} from './joint104/forward.mjs';
import {table as table105} from './transfer105/forward.mjs';
import {table as table106} from './event106/forward.mjs';
import {table as table107} from './timing107/forward.mjs';
import {table as table108} from './mix108/forward.mjs';
import {table as table109} from './recall109/forward.mjs';
import {table as table110} from './dissent110/forward.mjs';
import {table as table111} from './counsel111/forward.mjs';
import {table as table112} from './proof112/forward.mjs';
const bounded=table100(d,adaptive),verified=table101(d,bounded,pair.phase88),paired=table102(d,verified),directional=table103(d,paired),joint=table104(d,directional),transfer=table105(d,joint),event=table106(d,transfer),timing=table107(d,event),mixture=table108(d,timing);
console.log(JSON.stringify([pair,item,trust,intent,adoption,context,calibration,revision,competition,survival,adaptive,bounded,verified,paired,directional,joint,transfer,event,timing,mixture,table109(d,mixture),table110(d,table109(d,mixture)),table111(d,table110(d,table109(d,mixture))),table112(d,table111(d,table110(d,table109(d,mixture)))),row]));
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
                    GITHUB_RUN_ID='10001',GITHUB_RUN_ATTEMPT='1'),patch.object(sys,'argv',['test','publish','--experts90','--trust91','--intent92','--adoption93','--context94','--calibrate95','--revise96','--compete97','--survival98','--adaptive99','--bounded100','--evidence101','--paired102','--direction103','--joint104','--transfer105','--event106','--timing107','--mix108','--recall109','--dissent110','--counsel111','--proof112']),\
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
                              (95,calibration,pub.attach_calibration),(96,revision,pub.attach_revision),
                              (97,competition,pub.attach_competition),(98,survival,pub.attach_survival),
                              (99,adaptive,pub.attach_adaptive)]:
            path=Path(tmp)/str(n)/'out'/name
            path.parent.mkdir(parents=True)
            path.write_bytes(canonical(data))
            attach(earlier,draft)
            assert earlier['phase'+str(n)]==data
        assert revision['cue']==0 and len(competition['options'])==432 and len(competition['routes'])==5
        path=Path(tmp)/'100'/'out'/name
        path.parent.mkdir(parents=True)
        def check_skip():
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_bounded(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        check_skip()
        bad=copy.deepcopy(bounded)
        bad['options'][0][2]='x'
        for data in [b'not json',canonical({**bounded,'options':[]}),canonical({**bounded,'phase99':'x'}),
                     canonical({**bounded,'source':'x'}),canonical({**bounded,'policy':'x'}),
                     canonical(bad),canonical(bounded)+b' ']:
            path.write_bytes(data)
            check_skip()
        path.write_bytes(canonical(bounded))
        pub.attach_bounded(earlier,draft)
        assert earlier['phase100']==bounded
        verification=Path(tmp)/'101'/'out'/name
        verification.parent.mkdir(parents=True)
        for field in [None,*verified]:
            if field:
                verification.write_bytes(canonical({**verified,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_verified(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        verification.write_bytes(canonical(verified))
        pub.attach_verified(earlier,draft)
        companion=Path(tmp)/'102'/'out'/name
        companion.parent.mkdir(parents=True)
        for field in [None,*paired]:
            if field:
                companion.write_bytes(canonical({**paired,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_paired(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        companion.write_bytes(canonical(paired))
        pub.attach_paired(earlier,draft)
        target=Path(tmp)/'103'/'out'/name
        target.parent.mkdir(parents=True)
        for field in [None,*directional]:
            if field:
                target.write_bytes(canonical({**directional,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_directional(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        target.write_bytes(canonical(directional))
        pub.attach_directional(earlier,draft)
        new=Path(tmp)/'104'/'out'/name
        new.parent.mkdir(parents=True)
        for field in [None,*joint]:
            if field:
                new.write_bytes(canonical({**joint,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_joint(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        new.write_bytes(canonical(joint))
        pub.attach_joint(earlier,draft)
        latest=Path(tmp)/'105'/'out'/name
        latest.parent.mkdir(parents=True)
        for field in [None,*transfer]:
            if field:
                latest.write_bytes(canonical({**transfer,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_transfer(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        latest.write_bytes(canonical(transfer))
        pub.attach_transfer(earlier,draft)
        eventfile=Path(tmp)/'106'/'out'/name
        eventfile.parent.mkdir(parents=True)
        for field in [None,*event]:
            if field:
                eventfile.write_bytes(canonical({**event,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_event(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        eventfile.write_bytes(canonical(event))
        pub.attach_event(earlier,draft)
        timingfile=Path(tmp)/'107'/'out'/name
        timingfile.parent.mkdir(parents=True)
        for field in [None,*timing]:
            if field:
                timingfile.write_bytes(canonical({**timing,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_timing(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        timingfile.write_bytes(canonical(timing))
        pub.attach_timing(earlier,draft)
        mixturefile=Path(tmp)/'108'/'out'/name
        mixturefile.parent.mkdir(parents=True)
        for field in [None,*mixture]:
            if field:
                mixturefile.write_bytes(canonical({**mixture,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_mixture(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        mixturefile.write_bytes(canonical(mixture))
        pub.attach_mixture(earlier,draft)
        recallfile=Path(tmp)/'109'/'out'/name
        recallfile.parent.mkdir(parents=True)
        for field in [None,*recall]:
            if field:
                recallfile.write_bytes(canonical({**recall,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_recall(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        recallfile.write_bytes(canonical(recall))
        pub.attach_recall(earlier,draft)
        dissentfile=Path(tmp)/'110'/'out'/name
        dissentfile.parent.mkdir(parents=True)
        for field in [None,*dissent]:
            if field:
                dissentfile.write_bytes(canonical({**dissent,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_dissent(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        dissentfile.write_bytes(canonical(dissent))
        pub.attach_dissent(earlier,draft)
        counselfile=Path(tmp)/'111'/'out'/name
        counselfile.parent.mkdir(parents=True)
        for field in [None,*counsel]:
            if field:
                counselfile.write_bytes(canonical({**counsel,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_counsel(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        counselfile.write_bytes(canonical(counsel))
        pub.attach_counsel(earlier,draft)
        attestfile=Path(tmp)/'112'/'out'/name
        attestfile.parent.mkdir(parents=True)
        for field in [None,*attest]:
            if field:
                attestfile.write_bytes(canonical({**attest,field:'altered'}))
            attempt=copy.deepcopy(earlier)
            output=StringIO()
            with redirect_stdout(output):
                pub.attach_attest(attempt,draft)
            assert attempt==earlier and 'warning' in output.getvalue()
        attestfile.write_bytes(canonical(attest))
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
        sp.run(['node','--input-type=module','-e',"""
import {readFileSync} from 'node:fs';
import {unpack} from './proof112/watch.mjs';
unpack(JSON.parse(readFileSync(0)),145779);
"""],input=canonical(record),check=True)
        assert record['phase112']==attest and verify(record)['attest']==attest
        assert verify(record)['attestDigest']==pub.digest(canonical(attest))
        assert record['phase111']==counsel and verify(record)['counsel']==counsel
        assert verify(record)['counselDigest']==pub.digest(canonical(counsel))
        assert record['phase110']==dissent and verify(record)['dissent']==dissent
        assert verify(record)['dissentDigest']==pub.digest(canonical(dissent))
        assert record['phase109']==recall and verify(record)['recall']==recall
        assert verify(record)['recallDigest']==pub.digest(canonical(recall))
        assert record['phase108']==mixture and verify(record)['mixture']==mixture
        assert verify(record)['mixtureDigest']==pub.digest(canonical(mixture))
        assert record['phase107']==timing and verify(record)['timing']==timing
        assert verify(record)['timingDigest']==pub.digest(canonical(timing))
        assert record['phase106']==event and verify(record)['event']==event
        assert verify(record)['eventDigest']==pub.digest(canonical(event))
        assert record['phase105']==transfer and verify(record)['transfer']==transfer
        assert verify(record)['transferDigest']==pub.digest(canonical(transfer))
        assert record['phase104']==joint and verify(record)['joint']==joint
        assert verify(record)['jointDigest']==pub.digest(canonical(joint))
        assert record['phase103']==directional and verify(record)['directional']==directional
        assert verify(record)['directionalDigest']==pub.digest(canonical(directional))
        assert record['phase102']==paired and verify(record)['paired']==paired
        assert verify(record)['pairedDigest']==pub.digest(canonical(paired))
        assert record['phase101']==verified and verify(record)['verified']==verified
        assert verify(record)['verifiedDigest']==pub.digest(canonical(verified))
        assert record['phase100']==bounded and verify(record)['bounded']==bounded
        assert verify(record)['boundedDigest']==pub.digest(canonical(bounded))
        assert record['phase99']==adaptive and verify(record)['adaptive']==adaptive
        assert verify(record)['adaptiveDigest']==pub.digest(canonical(adaptive))
        assert record['phase98']==survival and verify(record)['survival']==survival
        assert verify(record)['survivalDigest']==pub.digest(canonical(survival))
        assert record['phase97']==competition and verify(record)['competition']==competition
        assert verify(record)['competitionDigest']==pub.digest(canonical(competition))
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
        # Missing Phase 112 data must not block the earlier models.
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
        next96={**revision,'id':145780,'phase95':pub.digest(canonical(next95))}
        next97={**competition,'id':145780,'phase96':pub.digest(canonical(next96))}
        next98={**survival,'id':145780,'phase97':pub.digest(canonical(next97))}
        next99={**adaptive,'id':145780,'phase98':pub.digest(canonical(next98))}
        filings.write_bytes(canonical(dict(rows=[row,[145780]+row[1:]])))
        for n,data in [(91,newtrust),(92,next92),(93,next93),(94,next94),(95,next95),(96,next96),(97,next97),(98,next98),(99,next99)]:
            (Path(tmp)/str(n)/'out'/latername).write_bytes(canonical(data))
        next100={**bounded,'id':145780,'phase99':pub.digest(canonical(next99))}
        (path.parent/latername).write_bytes(canonical(next100))
        next101={**verified,'id':145780,'phase100':pub.digest(canonical(next100))}
        (verification.parent/latername).write_bytes(canonical(next101))
        next102={**paired,'id':145780,'phase101':pub.digest(canonical(next101))}
        (companion.parent/latername).write_bytes(canonical(next102))
        next103={**directional,'id':145780,'phase102':pub.digest(canonical(next102))}
        (target.parent/latername).write_bytes(canonical(next103))
        next104={**joint,'id':145780,'phase103':pub.digest(canonical(next103))}
        (new.parent/latername).write_bytes(canonical(next104))
        next105={**transfer,'id':145780,'phase104':pub.digest(canonical(next104))}
        (latest.parent/latername).write_bytes(canonical(next105))
        next106={**event,'id':145780,'phase105':pub.digest(canonical(next105))}
        (eventfile.parent/latername).write_bytes(canonical(next106))
        next107={**timing,'id':145780,'phase106':pub.digest(canonical(next106))}
        (timingfile.parent/latername).write_bytes(canonical(next107))
        next108={**mixture,'id':145780,'phase107':pub.digest(canonical(next107))}
        (mixturefile.parent/latername).write_bytes(canonical(next108))
        next109={**recall,'id':145780,'phase108':pub.digest(canonical(next108))}
        (recallfile.parent/latername).write_bytes(canonical(next109))
        next110={**dissent,'id':145780,'phase109':pub.digest(canonical(next109))}
        (dissentfile.parent/latername).write_bytes(canonical(next110))
        next111={**counsel,'id':145780,'phase110':pub.digest(canonical(next110))}
        (counselfile.parent/latername).write_bytes(canonical(next111))
        with redirect_stdout(StringIO()):
            pub.main()
        original=pub.load(pub.LEDGER/latername)
        assert original['forecast']==later and original['phase90']==newitem
        assert original['phase91']==newtrust and original['phase92']==next92 and original['phase93']==next93 and original['phase94']==next94
        assert original['phase95']==next95 and original['phase96']==next96 and original['phase97']==next97 and original['phase98']==next98 and original['phase99']==next99 and original['phase100']==next100 and original['phase101']==next101 and original['phase102']==next102 and original['phase103']==next103 and original['phase104']==next104 and original['phase105']==next105 and original['phase106']==next106 and original['phase107']==next107 and original['phase108']==next108 and original['phase109']==next109 and original['phase110']==next110 and original['phase111']==next111 and 'phase112' not in original
        assert 'attestDigest' not in original['proof']
        assert pub.load(pub.LEDGER/name)==record
        # A later attachment must never be inserted into an earlier publication.
        next112={**attest,'id':145780,'phase111':pub.digest(canonical(next111))}
        (attestfile.parent/latername).write_bytes(canonical(next112))
        prev=pub.git('rev-parse','HEAD')
        pub.main()
        assert pub.git('rev-parse','HEAD')==prev and pub.load(pub.LEDGER/latername)==original
print('Verified binding, deduplication, independent readback and original publication without a Phase 112 record.')
