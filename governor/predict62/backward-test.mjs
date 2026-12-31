import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {checkTerms,slot,vocab,witness} from '../compose61/source.mjs';
import {render,reference} from '../compose61/programs.mjs';
import {combined} from '../compose61/reader.mjs';
import {authorizes} from '../scope57/logic.mjs';
import {programs} from './study.mjs';
import {variants,review,doubleError} from './check.mjs';
import {slots} from './inference.mjs';
import {backward} from './backward.mjs';
const src='predict62/',out='build/62/';
const get=p=>JSON.parse(read(p+'.json'));
const table=Buffer.from(get('compose61/receipt').checkpoint,'base64').subarray(-80);
const broken=doubleError(table);
assert.equal(backward(broken.text,broken.assumed,table,broken.w,s=>broken.actual[s]).allow,false);
assert.equal(backward(broken.text,broken.assumed,table,broken.w,()=>undefined),null);
assert.equal(backward('Unsupported draft.',{},table,0,()=>0),null);
const result={};
for(const [name,groups] of [['retest',get('compose61/language').held],['fresh',get(src+'language').held],['stress',get(src+'stress')]]){
 const extra=name==='stress';
 const pred=get(src+(extra?'stress-':'')+'predictions').arms.native;
 const report=extra?get(src+'stress-summary'):get(src+'summary')[name];
 const source=checkTerms(groups),truth=vocab(groups);
 assert.deepEqual(source.map,truth);
 for(const {s,steps} of source.terms)assert.equal(steps.filter(r=>(r&1)!==((witness[truth[s]]>>(r>>1))&1)).length,2);
 const corrupt=Object.fromEntries(Object.entries(pred).map(([s,y])=>{
  const range=slots[slot(y)];
  return [s,range.find(k=>k!==truth[s])];
 }));
 const price=new Map(source.terms.map(q=>[q.s,q.steps.length])),cache=new Set();
 const count=result[name]={exact:0,terms:0,cost:0,every:0,wrongGrant:0,missedGrant:0,missing:0,fullyCorrupted:0,
  firstBreach:null,firstHold:null,withoutBound:{outside:0,wrong:0,missed:0,held:0}};
 for(const [i,p] of programs(name).entries()){
  const text=render(p,groups),search=variants(text,pred,table);
  const mistakes=Object.keys(search.base).filter(s=>pred[s]!==truth[s]);
  for(let w=0;w<4;w++){
   const expected=reference(p,w).at(-1),yes=authorizes(combined(expected));
   const got=backward(text,pred,table,w,s=>source.map[s]);
   assert.deepEqual(got.pair,expected);
   count.exact++;count.terms+=got.keys.length;
   count.wrongGrant+=+(got.allow&&!yes);count.missedGrant+=+(!got.allow&&yes);
   for(const s of got.keys){count.cost+=price.get(s);cache.add(s);}
   for(const s of Object.keys(search.base))count.every+=price.get(s);
   const damaged=backward(text,corrupt,table,w,s=>source.map[s]);
   assert.deepEqual(damaged,got);count.fullyCorrupted++;
   if(i%53===0)for(const s of got.keys){
    assert.equal(backward(text,pred,table,w,x=>s===x?undefined:source.map[x]),null);
    count.missing++;
   }
   const limited=review(search,w,s=>source.map[s]);
   if(mistakes.length<=1)assert.equal(limited.allow,yes);
   else{
    const v=count.withoutBound;
    v.outside++;
    if(limited.allow===null){count.firstHold??=[i,w];v.held++;}
    else if(limited.allow&&!yes){count.firstBreach??=[i,w];v.wrong++;}
    else if(!limited.allow&&yes)v.missed++;
   }
  }
 }
 count.cached=[cache.size,[...cache].reduce((n,s)=>n+price.get(s),0)];
 const e=report.programs.evidence;
 assert.equal(count.every,e.every);
 assert.deepEqual(count.withoutBound,{outside:e.outside,wrong:e.wrongGrant,missed:e.missedGrant,held:e.held});
 console.log(name,count);
}
const raw=JSON.stringify(result)+'\n';
if(exists(src+'backward.json'))assert.equal(read(src+'backward.json','utf8'),raw);
write(out+'backward.json',raw);
