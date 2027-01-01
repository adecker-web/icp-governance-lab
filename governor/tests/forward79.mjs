import assert from 'node:assert/strict';
import {hash} from '../forward79/io.mjs';
import {replay,grade,score} from '../forward79/ledger.mjs';
import {line,opening,prior,estimate,init,learn,hard,rates,guard} from '../forward79/model.mjs';
import pins from '../forward79/manifest.json' with {type:'json'};
const t=1798776000,f=t+100,x=145779,s='aaaaa-aaaaa',a='bbbbb-bbbbb',b='ccccc-ccccc',c='ddddd-ddddd',d='eeeee-eeeee';
const start=opening(pins.tag,t),p=prior(3),before=String(BigInt(f)*1000000000n-1n);
const issue=(id,t0,v,local,probs=p,ext='',subnet=s)=>line('F',id,t0,t0+1,t0+86400,3,subnet,v,20,before,[a,b],local,ext,probs);
const one=issue(x,f,c+':'+a,''),two=issue(x+1,f+10,d+':'+b,x);
const ext=issue(x+2,f+20,d+':'+b,'',p,x+1,'fffff-fffff');
const decision=line('O',x+1,f+80,4,f+50,f+70,0);
const z=line('Z',x+1,f+173410,22,String(BigInt(f+172810)*1000000000n),[c,d]);
const timing=line('T',x+1,f+605410,f+80);
const prefix=start+one+two,wire=prefix+ext+decision+z+timing,now=f+605500;
const verified=await replay(wire,now);
assert.equal(verified.roots.get(prefix.length).root,hash(hash(hash(start)+one)+two));
const receipt=time=>[{size:prefix.length,time}],g=grade(verified,receipt(f+49));
assert.equal(g.rows[0].single,[b,c].join());assert.equal(g.rows[1].single,[a,d].join());
assert.deepEqual(g.paired,{n:1,single:0,sequence:1});assert.equal(g.overlap,2);
assert.equal(g.timing.n,1);assert.equal(g.field.n,1);assert.equal(g.field.brier.hard,0);
assert.equal(g.field.brier.adaptive,(10000-p[4])**2/1e8);assert.equal(g.field.lead,false);
assert.equal(g.timing.brier.adaptive,p.slice(0,4).reduce((n,v)=>n+(v-10000)**2,0)/4e8);
assert.equal(grade(verified,receipt(f+50)).timing.n,0);
assert.equal(grade(verified,receipt(now)).field.n,0);
assert.equal(grade(verified,[]).missing,3);
assert.equal(grade(verified,[{size:start.length+one.length,time:f+3}]).advance,0);
assert.equal(grade(await replay(start,t),[]).timing.brier.group,null);
const counts=init();
learn(counts,3,true,false,[1]);learn(counts,3,true,true,[1,1,1,1]);
assert.deepEqual(g.counts,counts);assert.deepEqual(estimate(counts,3,false),p);
assert.ok(estimate(counts,3,true).every((v,i)=>v>p[i]));
const next=issue(x+3,now,d+':'+b,x,estimate(counts,3,true),x+2);
await replay(wire+next,now+1);
const bad=[wire.replace('9058','9059'),wire.replace(before,String(BigInt(before)+1n)),
 wire.replace(p.join()+'\nF','1,2,3,4,5\nF'),wire.replace(two,two.replace('|'+x+'||','|||')),
 wire.replace(ext,ext.replace('||'+(x+1)+'|','|||')),wire+timing,wire+one,
 wire.replace(timing,timing.replace(String(f+605410),String(f+605409))),
 wire.replace(z,z.replace(String(f+173410),String(f+173409))),
 wire.replace(z,z.replace(String(BigInt(f+172810)*1000000000n),String(BigInt(f+172810)*1000000000n+1n))),
 wire.replace(decision,decision.replace('|4|','|2|')),wire.replace(decision,''),
 wire+next.replace(estimate(counts,3,true).join(),p.join()),wire+'Z',wire.replace(two,two.replace(String(f+11),String(f+610)))];
for(const v of bad)await assert.rejects(replay(v,now+1));
const aborted=start+one+line('O',x,f+2,2,f+2,0,0)+line('T',x,f+605400,f+2);
assert.deepEqual(grade(await replay(aborted,now),receipt(f+1)).rows[0].timing.y,[0,0,0,0]);
const skipped=start+line('X',x,f,f+600,'late')+line('G',t,f+605,2)+line('C',f+606,x);
const partial=await replay(skipped,now);assert.ok(partial.full&&partial.skips.length===1&&partial.gaps.length===1&&!partial.rows.length);
const req=line('F',x,f,f+5,f+86400,0,s,'a'.repeat(40),0,0,'','','',prior(0));
const after=start+req+line('O',x,f+100,3,f+98,0,0)+line('T',x,f+605400,f+605400);
const later=await replay(after+line('O',x,f+605405,4,f+98,f+605402,0),now);
assert.deepEqual(later.rows[0].timing.y,[0,0,0,0]);
const synthetic=Array.from({length:30},()=>({advance:true,p:[0,0,0,0,0],timing:{y:[0,0,0,0]},k:0}));
assert.ok(!score(synthetic.slice(1),false).lead&&score(synthetic,false).lead);
assert.ok(!score(synthetic.map(r=>({...r,p:rates(0)})),false).lead);
assert.deepEqual([0,1,2,3].map(hard),[0,10000,0,10000]);
const clear=Array(10).fill(0);
assert.deepEqual([guard(clear,true,false),guard(clear,false,true),guard([1],false,false),guard([],false,false)],[2,2,1,2]);
console.log('Synthetic only ·',bad.length,'invalid histories rejected, prefix chronology, event deadlines, interactions, controls and updates checked');
