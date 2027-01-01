import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {panel} from '../context94/evidence.mjs';
import {source} from '../stall89/data.mjs';
import {close} from '../select88/panel.mjs';
import {cue} from '../revise96/model.mjs';
import {label} from '../intent92/data.mjs';
import {lock} from '../revise96/lock.mjs';
import {inspect,follow} from './evidence.mjs';
import {save} from './io.mjs';
import base from '../context94/input.json' with {type:'json'};
import old from '../revise96/input.json' with {type:'json'};
import fixed from '../revise96/lock.json' with {type:'json'};

const read=k=>JSON.parse(readFileSync('build/'+k+'.json'));
export function extract(){
 source();assert.deepEqual(lock(),fixed);
 const pool=panel(read('87/public-filings'),read('78/seeds').seeds,read('78/writes'));
 const docs=new Map(pool.docs.map(r=>[r.id,r]));
 const train=[],audit=[],labels=[];
 const get=id=>{
  const doc=docs.get(id),early=inspect(doc,pool),later=follow(doc,early,pool);
  audit.push({id,early,later});return {doc,early,later};
 };
 for(const row of base.train){
  const [id,,,mask,dep,,,,,foot,target,y]=row;
  const {doc,early,later}=get(id),c=cue(doc);
  assert.equal(!!target,!!early.targets.length);
  if(c===1||mask===16||dep===3||foot===3||target)continue;
  const name=c===0?doc.version:label(doc);
  if(!labels.includes(name))labels.push(name);
  train.push([id,c,labels.indexOf(name)+1,Number(later.state>0),y]);
 }
 const end=Math.max(...base.train.map(r=>close(docs.get(r[0]).filed)));
 const data={train,labels};
 for(const k of ['fresh','replay'])data[k]=old[k].map(({id,d,x})=>{
  assert.ok(end<docs.get(id).filed);
  const previous=fixed.rows.find(r=>r.id===id);
  assert.equal(previous.d,d);
  if(d<0)return {id,d};
  const {doc,early,later}=get(id);
  const [,c,mask,n,target]=x;
  assert.equal(c,cue(doc));assert.equal(!!target,!!early.targets.length);
  return {id,d,x:[previous.delay[6],c,Number(!!((mask&3)||target||!n)),Number(early.links.length>0)],state:later.state};
 });
 assert.equal(audit.length,75);
 return {data,audit};
}
if(import.meta.main){
 const {data,audit}=extract();
 save('input',data);save('audit',audit);
 console.log('Eligible training rows',data.train.length,'labels',data.labels.length);
 console.log('Watch evidence',audit.filter(r=>r.early.links.length).map(r=>[r.id,r.early.links,r.later.state]));
}
