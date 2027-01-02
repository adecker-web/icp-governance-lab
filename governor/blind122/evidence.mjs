import {titles,keys} from './run.mjs';
import {normalize} from './reader.mjs';
import {operation} from './score.mjs';
import early from '../../benchmarks/v3/train-titles.json' with {type:'json'};
import earlyKey from '../../benchmarks/v3/train-key.json' with {type:'json'};
import dev from '../../benchmarks/v3/development-titles.json' with {type:'json'};
import devKey from '../../benchmarks/v3/development-key.json' with {type:'json'};
const all=[early,dev,...titles],answers=[earlyKey,devKey,...keys];
const records=all.flatMap((rows,j)=>rows.map(([id,title],i)=>{
 const key=answers[j][i];
 if(key[0]!==id)throw Error('Source order mismatch');
 return Object.freeze({id,title,action:key[1],fn:key[2]});
}));
const byId=new Map(records.map(r=>[r.id,r]));
if(byId.size!==records.length)throw Error('Overlapping sources');
export const source=id=>byId.get(id);
const typed=r=>operation([r.id,r.action,r.fn]);
// Evidence is a separate read. No title-only prediction is changed or re-scored here.
export function inspect(id,record,guess){
 const fixed=byId.get(id);
 if(!fixed||!record||Object.getPrototypeOf(record)!==Object.prototype||
    Object.keys(record).sort().join(',')!=='action,fn,id,title'||
    Object.keys(fixed).some(k=>record[k]!==fixed[k]))return {state:'unavailable'};
 const action=typed(fixed);
 const state=!guess?'no suggestion':guess===action?'agrees':'conflict';
 return {state,action};
}
export function collisions(normalized=false){
 const groups=new Map();
 for(const r of records){
  const k=normalized?normalize(r.title):r.title;
  if(!groups.has(k))groups.set(k,new Map());
  const items=groups.get(k),op=typed(r);
  if(!items.has(op))items.set(op,[]);
  items.get(op).push(r.id);
 }
 const conflicts=[];let lost=0;
 for(const [title,items] of groups){
  if(items.size===1)continue;
  const sizes=[...items.values()].map(ids=>ids.length);
  lost+=sizes.reduce((a,b)=>a+b)-Math.max(...sizes);
  conflicts.push({title,actions:[...items]});
 }
 return {records:records.length,distinct:groups.size,lost,conflicts};
}
export function challenge(rows){
 let trials=0,escaped=0;
 rows.forEach(([id],i)=>{
  const ref=source(id),other=source(rows[(i+1)%rows.length][0]);
  for(const bad of [null,other,{...ref,title:ref.title+' '},{...ref,action:'altered'},
    {...ref,fn:ref.fn===null?'added':null},{...ref,approved:true}]){
   trials++;
   if(inspect(id,bad,typed(ref)).state!=='unavailable')escaped++;
  }
 });
 return [trials,escaped];
}
