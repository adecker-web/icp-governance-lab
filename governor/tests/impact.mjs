import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {OPEN,rules,execution,screen,audit,csv} from '../impact/core.mjs';
import {seed,transition,signal} from '../impact/transition.mjs';
import {engineAction} from '../impact/action.mjs';
import {history} from '../impact/history.mjs';
import {files} from '../impact/report.mjs';
import {prepare,score} from '../impact/panel.mjs';
import {SETTLE,END,closes,WEEK,ISO} from '../trial/core.mjs';

const archive=history(read('impact/replay.csv','utf8'));
assert.equal(archive.length,62);
assert.ok(archive.every(x=>x.call==='Abstain'));
assert.deepEqual(archive.filter(x=>signal(x.flag)).map(x=>[x.id,x.prior,x.state]),
 [['144977','144973','Failed'],['144991','144987','Failed']]);
assert.equal(archive.filter(x=>x.state==='Executed'&&x.flag==='No flag').length,59);
assert.deepEqual(archive.filter(x=>x.flag==='Unknown').map(x=>x.id),['144192']);
assert.deepEqual(Array.from({length:13},(_,i)=>rules(i)),['Support','Abstain','Reject','Abstain','Reject',...Array(8).fill('Abstain')]);
const x={id:'99',filed:OPEN,firstStatus:1,firstDeadline:OPEN+110,reviewed:OPEN+5,motion:false,call:'Support',policy:'0.2.2',
  decided:OPEN+100,seen:OPEN+120,outcome:3,executed:0,executedSeen:0,failed:OPEN+135,failedSeen:OPEN+140};
const y={id:x.id,filed:OPEN,reviewed:OPEN+20,action:'Install Code',card:4,call:'Reject',initial:1,
  deadline:OPEN+100,stance:1,risk:1,check:5,prompt:'Sample text #145778 https://example.com/proposal/145778'};
const a={clock:SETTLE,rows:[x]},b={h:{clock:SETTLE,opened:OPEN-250},rows:[y]};
const one=(u={},v={},t=SETTLE)=>audit({...a,rows:[{...x,...u}]},{...b,rows:[{...y,...v}]},new Map(),t);
const first=one();
assert.equal(first.totals.againstAdoption,1);
assert.equal(first.totals.matrix.phase5.failed.Reject,1);
assert.equal(first.totals.matrix.always.failed.Support,1);
assert.equal(first.totals.matrix.rules.failed.Reject,1);
assert.equal(first.totals.matrix.phase4.failed.Support,1);
assert.equal(first.totals.changed,0);
assert.equal(one({reviewed:x.decided}).totals.disagreements,1); // Phase 4 late, Phase 5 timely.
assert.equal(one({reviewed:x.decided}).totals.paired,0);
assert.equal(one({},{reviewed:x.decided}).totals.disagreements,0);
assert.equal(one({},{deadline:y.reviewed}).totals.late,1);
assert.equal(one({},{initial:3}).totals.late,1);
assert.equal(one({},{call:'Abstain'}).totals.changed,1);
assert.equal(one({},{call:'Abstain'}).totals.disagreements,0);
assert.equal(one({},{call:'Abstain'}).totals.matrix.phase5.failed.Abstain,1);
assert.equal(one({},{},x.seen).rows[0].status,'Pending');
assert.equal(one({},{},x.seen).rows[0].failed,0);
assert.equal(one({},{},x.decided+WEEK-1).rows[0].event,'Follow-up');
assert.equal(one({},{},x.decided+WEEK).rows[0].event,'Failed');
assert.equal(execution({...x,executedSeen:x.failedSeen,executed:x.failed},SETTLE),'Conflict');
assert.equal(execution({...x,failedSeen:0,failed:0},SETTLE),'Missing');
assert.equal(execution({...x,failedSeen:SETTLE},SETTLE),'Missing');
assert.equal(execution({...x,failed:x.decided+WEEK,failedSeen:x.decided+WEEK},SETTLE),'After window');
const other=one({outcome:2,failedSeen:0,failed:0},{card:0,call:'Support',stance:0});
assert.equal(other.totals.againstRejection,1);assert.equal(other.rows[0].event,'Unobserved');
assert.equal(other.totals.paired,0);
const motion=one({motion:true},{action:'Motion',call:'Abstain',card:6,stance:2});
assert.equal(motion.rows[0].event,'Motion');assert.equal(motion.totals.motions,1);
assert.equal(one({filed:OPEN-1},{filed:OPEN-1}).totals.observed,0);
assert.equal(audit({...a,rows:[]},b).totals.unlinked,1);
assert.equal(audit(a,{...b,rows:[]}).totals.noModel,1);
assert.equal(audit(a,{...b,rows:[],examples:[y]}).totals.disagreements,0);
assert.throws(()=>one({filed:OPEN+1}),/Filing times/);
assert.throws(()=>one({motion:true}),/Action mismatch/);
assert.throws(()=>one({},{},SETTLE+1));
assert.ok(!csv(first.rows).includes('https'));
assert.throws(()=>csv([{...first.rows[0],test:'=UNSAFE()'}]));
const q={old:seed.next,next:'2'.repeat(40),progress:0.4};
assert.equal(transition(seed,q),'No flag');assert.equal(transition(q,{...q,progress:0}),'No flag');
assert.equal(transition(q,seed),'Split changed');assert.equal(transition({...q,progress:0},seed),'Start mismatch');
assert.equal(transition({...q,progress:NaN},seed),'Unknown');
const pre={...x,failed:0,failedSeen:0,executed:OPEN+110,executedSeen:OPEN+133};
const next={...y,id:'101',filed:OPEN+140,reviewed:OPEN+144,action:engineAction};
const actions=new Map([[x.id,{...q,id:x.id,filed:y.filed,prompt:y.prompt}],[next.id,{...seed,id:next.id,filed:next.filed,prompt:next.prompt}]]);
const check=(u={},v={},w=actions)=>screen({...a,rows:[{...pre,...u}]},{...b,rows:[{...y,action:engineAction},{...next,...v}]},w).get(next.id).test;
assert.equal(check(),'Split changed');
assert.equal(check({executedSeen:next.filed}),'Unknown');
assert.equal(check({},{prompt:'Different'}),'Unknown');
assert.equal(check({},{},new Map()),'Unknown');

const trial=files({a,b,actions},14);
assert.equal(Object.keys(trial).length,32);
assert.match(trial['opening.csv'],/^id.*\n$/);
assert.ok(trial['week-01.csv'].includes('Follow-up'));
assert.ok(trial['week-02.csv'].includes('Failed'));
assert.equal(JSON.parse(trial['latest.json']).cutoff,ISO(SETTLE));
assert.deepEqual(files({a,b,actions},14,14),{});
assert.deepEqual(Object.keys(files({a,b,actions},14,13)).sort(),['README.md','latest.json','settlement.csv','settlement.md']);
assert.throws(()=>files({a,b,actions},13,14));
assert.throws(()=>files({a:{...a,clock:END},b,actions},14));
assert.equal(closes.length,14);
const {blank,packet,key}=prepare(first,b);
assert.doesNotMatch(JSON.stringify(packet),/145778|example\.com|Reject|Adopted|Abstain|Support/);
const ballot=(n,choice)=>({...blank,reviewer:'person-'+n,organization:'team-'+n,lockedBeforeReveal:true,outsideSSGI:true,
 entries:[{...blank.entries[0],conflict:false,outcomeKnown:false,criticalRiskUnresolved:false,choice,
 safety:'Checked',control:'Checked',cost:'Checked',utility:'Checked',alternative:'Checked',downside:'Checked',falsifier:'Checked',
 source:'https://example.org/doc',sourceDate:ISO(OPEN)}]});
const team=[ballot(1,'Reject'),ballot(2,'Reject'),ballot(3,'Support')];
assert.equal(score(key,team).model,1);
assert.equal(score(key,[team[0],ballot(2,'Support'),team[2]]).nns,1);
assert.equal(score(key,[team[0],ballot(2,'Insufficient'),team[2]]).unresolved,1);
assert.throws(()=>score(key,team.slice(1)));
assert.throws(()=>score(key,[team[0],team[0],team[2]]));
assert.throws(()=>score(key,[...team.slice(0,2),{...team[2],organization:'TEAM-1'}]));
for(const bad of [{conflict:true},{outcomeKnown:true},{sourceDate:ISO(OPEN+30)},{source:''},{criticalRiskUnresolved:true}]){
 const t=structuredClone(team);Object.assign(t[0].entries[0],bad);
 const res=score(key,t);assert.equal(res.unresolved,1);assert.equal(res.lower,'0.0%');assert.equal(res.upper,'100.0%');
}
assert.equal(score({...key,cases:[{...key.cases[0],status:'Agreed'}]},team).lower,'—');
console.log('Phase 6 passed timing, outcomes, exclusions, state continuity, blind review and 14 reporting cutoffs.');
