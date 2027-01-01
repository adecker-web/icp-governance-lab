import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {methods,forecast,serial} from './model.mjs';
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import panel from './panel.json' with {type:'json'};
import decoder from './decoder.json' with {type:'json'};
import old from '../forecast87/lock.json' with {type:'json'};
export const digest=a=>hash(JSON.stringify(a));
export function queries(row){
 const [id,...p]=decoder.probabilities.find(a=>a[0]===row.id);
 assert.equal(id,row.id);
 return row.day.map(([d,w,s])=>[row.kind,d,w,s,...p]);
}
export function lock(){
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const rows=[...panel.fresh,...panel.replay].map(r=>{
  const q=queries(r),a=q.map(x=>forecast(m,x));
  assert.ok(a.every(v=>v[0][0]===1));
  return {id:r.id,adoption:a[0][1],days:a.map(([h,,,v],i)=>[h[2],...v,...r.day[i].slice(3)])};
 });
 return {protocol:hash(readFileSync('select88/PROTOCOL.md')),pins,phase87:digest(old),input:digest(panel),
  decoder:digest(decoder),units:'basis points',adoption:methods,daily:['calendar',...methods,'feedback87','before87'],
  prospective:{from:'2027-01-02T05:00:00.000Z',releases:20,origins:21,allowBackfill:false},
  raw:digest([...panel.fresh,...panel.replay].flatMap(r=>queries(r).map(x=>forecast(m,x)))),rows};
}
if(import.meta.main)save('lock',lock());
