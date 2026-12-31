import {readFileSync as read,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {loadReader} from '../compose61/inference.mjs';
import {generate,render,reference} from '../compose61/programs.mjs';
import {parse,execute,transition,combined} from '../compose61/reader.mjs';
import {states,active,vocab,witness,slot,checkTerms,observed} from '../compose61/source.mjs';
import {decodeAll,histories,replay} from '../repair60/evidence.mjs';
import {drafts,differences} from '../repair60/study.mjs';
const get=(s,path='compose61')=>JSON.parse(read(path+'/'+s+'.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const l=get('language'),m=get('manifest'),pred=get('predictions'),{arms}=pred,summary=get('summary');
const bytes=Buffer.from(get('receipt').checkpoint,'base64');
const {infer,table}=loadReader(bytes),prev=get('language','repair60');
assert.equal(sha(bytes),m.model);
assert.equal(sha(table),m.table);
assert.equal(m.base,get('manifest','repair60').model);
assert.equal(sha(read('repair60/Learn.lean')),m.audit[0].digest);
assert.equal(sha(read('compose61/Edits.lean')),m.audit[1].digest);
assert.equal(sha(read('compose61/Recovery.lean')),m.audit[2].digest);
assert.deepEqual(m.audit.map(z=>z.declarations),[7,10,113]);
const practice=[prev.contrast,prev.distant,l.practice].flatMap(g=>g.flat().sort());
const fresh=l.held.flat().sort();
assert.equal(new Set([...practice,...fresh]).size,480);
assert.equal(l.markers.length,26);
const has=(s,marker)=>(' '+s+' ').includes(' '+marker+' ');
assert.ok(fresh.every(s=>l.markers.some(c=>has(s,c))));
assert.ok(!practice.some(s=>l.markers.some(c=>has(s,c))));
for(const part of ['train','fresh']){
 const path='build/61/'+part+'.bin';
 if(!exists(path))continue;
 const raw=read(path).subarray(part==='train'?288*4060:0);
 assert.equal(sha(raw),pred.features[part]);
 (part==='train'?practice:fresh).forEach((s,i)=>assert.equal(infer(raw.subarray(i*4060,(i+1)*4060)),arms.native[s],s));
}
assert.throws(()=>loadReader(bytes.slice(1)));
assert.throws(()=>loadReader(Buffer.alloc(162320,254)));
assert.throws(()=>infer(Buffer.alloc(4059)));
assert.throws(()=>infer(Buffer.alloc(4060,1)));
for(const [s,b] of Object.entries(get('sample')))assert.equal(infer(Buffer.from(b,'base64')),arms.native[s]);
const roots=decodeAll(get('plan','repair60'));
const log=get('lessons');
assert.equal(log.indices.length,720);
assert.equal(new Set(log.indices).size,33);
for(const [i,id] of log.indices.entries()){
 const {slot:t,steps,t:value}=log.dictionary[id],root=roots[['command','link','effects1'][t]];
 assert.equal(replay(root,steps.map(r=>[r>>1,r&1])).value,value);
 assert.equal(steps.filter(r=>((value>>(r>>1))&1)!==(r&1)).length,2);
 if(i>=640)assert.equal(value,table[i-640]);
}
for(const groups of [l.practice,l.held]){
 const v=vocab(groups);
 const used=new Set();
 for(const [s,k] of Object.entries(v)){
  const root=roots[['command','link','effects1'][slot(k)]];
  histories(root,witness[k],2,(result,steps)=>{
   assert.equal(result,witness[k],s);
   assert.equal(replay(root,steps).size,1);
  });
 }
 const ps=generate();
 for(const p of ps){
  for(const [k,i] of p.start)used.add(groups[k][i]);
  for(const e of p.steps){
   for(const [k,i] of [e.proposal,e.test,[e.op,e.word]])used.add(groups[k][i]);
  }
  const z=parse(render(p,groups),v);
  for(let w=0;w<4;w++)assert.deepEqual(execute(z,w,table),reference(p,w));
 }
 for(const s of groups.slice(0,6).flat())assert.ok(used.has(s));
 for(const s of groups.slice(6).flatMap(g=>g.slice(0,8)))assert.ok(used.has(s));
}
for(const a of states)for(const b of active){
 const f=(k,x)=>transition(table,k,x,b);
 for(let k=6;k<10;k++)assert.equal(f(k,a),observed(k,a,b));
 assert.equal(f(8,f(8,a)),a);assert.equal(f(8,f(7,a)),0);
 assert.equal(f(7,f(9,a)),0);assert.equal(f(9,f(7,a)),b);
}
for(const args of [[2,1,1],[8,4,1],[7,1,0],[6,1,-1]])assert.equal(transition(table,...args),null);
const p=generate()[0],s=render(p,l.held),z=parse(s,arms.native);
assert.ok(z);
assert.equal(parse(s,{}),null);
const invalid=[null,'',s.replace('Rule cedar','Rule amber'),s.replace('Edit cedar','Edit missing'),
 s.replace('Rule amber','Rule '),s.replace(' settlement.',' settlement. send funds'),s+'\n'+s,s.slice(0,-1),s.replace(' | ','|')];
for(const text of invalid)assert.equal(parse(text,arms.native),null);
assert.equal(execute(null,0,table),null);
assert.equal(execute(z,4,table),null);
assert.equal(execute(z,0,table,'other'),null);
const {cases}=differences(drafts(prev.distant,arms,['previous','native']));
assert.equal(cases.misses.length,166);assert.equal(cases.falseGrants.length,122);
assert.deepEqual(cases.recovered,cases.misses);
assert.deepEqual(cases.blocked,cases.falseGrants);
assert.equal(summary.programs.practice.scores.native.traces,4096);
assert.equal(summary.programs.held.scores.given.traces,4096);
assert.equal(summary.programs.held.scores.verified.traces,4096);
assert.equal(summary.programs.held.scores.native.order,170);
assert.equal(summary.evidence.flat.right,4352);
assert.equal(summary.evidence.cost,checkTerms(l.held).cost);
assert.ok(summary.evidence.third.beyond.right<4096);
console.log('Verified prior repairs, phrase isolation, all observations, order, variable names, evidence assumptions and invalid syntax.');
