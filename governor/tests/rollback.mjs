import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {audit,capture,closes,json,unpack} from '../rollback/archive.mjs';
import {match,inspect,eligibility} from '../rollback/score.mjs';
import {verify} from '../rollback/api.mjs';
import {summarize,flag,predict} from '../rollback/metrics.mjs';
import {history} from '../rollback/history.mjs';
import {END,DAY} from '../trial/core.mjs';
const open=JSON.parse(read('rollback/reports/opening.json'));
const r=await audit(open);
assert.equal(r.examples.length,4);
const data=unpack(open),h=data.obs.h;
const demo=data.obs.items.find(x=>+x.id===144973);
const old=summarize(history);
assert.deepEqual([old.n,old.releases,old.events,old.incidents],[58,13,2,1]);
assert.deepEqual(old.results.map(x=>[x.hits,x.falseAlarms]),[[0,0],[0,0],[0,0],[0,0],[2,5]]);
assert.equal(old.results[4].hours,null);
assert.equal(old.results[4].alertReleases,1);
assert.equal(old.rules.falseAlarms,0);
assert.equal(old.rules.hits,2);
assert.equal(old.results[4].brier,0.02945068);
assert.equal(flag([],[]),'unknown');
assert.equal(inspect(demo),'total exports capped at 1100');
const a=demo.previous.caps,b=demo.candidate.caps;
assert.equal(flag(a,a),'no new conflict');
assert.equal(flag(b,a),'no new conflict');
assert.deepEqual(predict(195,'unknown',1,0,demo.score),[0,0]);
assert.deepEqual(predict(195,'no new conflict',4,0,{stance:0,risk:0,check:0,margin:25}),[195,175]);
assert.deepEqual(predict(195,'no new conflict',0,1,{stance:1,margin:65}),[320,570]);
assert.ok(await verify(demo));
for(const change of [{example:false},{prompt:'unbound'},{chance:0},{id:123},{ref:123},{passed:150},
  {previous:{...demo.previous,digest:[1]}},{score:{...demo.score,stance:0}}])
 await assert.rejects(verify({...demo,...change}));
assert.throws(()=>inspect({...demo,rules:1}));
const t=Number(h.opened)+120;
const x={...demo,example:false,id:900000,issued:t+10,seen:t+15,deadline:t+240,filed:t,score:{...demo.score,at:t+30}};
const y={id:'900000',phase9:t+15,early:t+18,slow:t+38,decision:t+61,watch:'Reversed',
 reversal:{prob:[298,120,154,154],y:1,ready:true,incident:'900002'}};
const raw=[{...x,engine:true}],clock=t+8*DAY;
const go=(cert=t+36,stop=t+3600,items=[x],ref=y)=>match({h:{...h,clock,notices:[{id:900002,at:stop,version:x.requested.next,kind:'Reverse request'}]},
  items},{rows:[ref],missing:[],issues:[]},raw,clock,()=>cert);
const good=await go();
assert.equal(good.summary.n,1);
assert.equal(good.summary.results[4].hours,.99);
assert.equal((await go(0)).summary.n,0);
assert.equal((await go(t+61)).summary.n,0);
assert.equal((await go(t+36,t+37)).summary.n,0);
assert.equal((await go(t+36,t+37,[])).summary.n,0);
assert.equal((await go(t+36,t+500,[x],{...y,reversal:{...y.reversal,ready:false},watch:'Following'})).summary.n,0);
assert.equal(eligibility(y,x,t+240,0),'Late forecast');
assert.equal(eligibility(y,x,END,0),'Late forecast');
await assert.rejects(go(t+36,t+3600,[{...x,deadline:t+239}]));
await assert.rejects(go(t+36,t+3600,[x,x]));
const base=data.base;
for(const [i,cut] of closes.entries()){
 const bump=p=>({h:{...p.h,clock:cut+500},items:[]});
 const d={obs:{...bump(data.obs),items:[]},base:{ev:bump(base.ev),p9:bump(base.p9)}};
 const snap=await capture(d,i+1);
 const empty=await audit(JSON.parse(json(snap)));
 assert.equal(empty.summary.n,0);
}
assert.equal(closes.at(-1),END+7*DAY);
console.log('Verified five forecasts, source control, tampering, incident timing, missing and late inputs, and all 14 report windows.');
