import assert from 'node:assert/strict';
import {samples,prior} from '../adaptive99/data.mjs';
import {end} from '../survival98/model.mjs';
import {axes,blend,curve} from './model.mjs';
import {save} from './io.mjs';
import history from '../survival98/training.json' with {type:'json'};
import old from '../adaptive99/input.json' with {type:'json'};
import origins from '../survival98/input.json' with {type:'json'};
export function input(){
 const rows=[],calibration=[];
 for(const [id,j,,,seen,y,z,...v] of old.training.lessons){
  rows.push([id,y,z,...v]);
  if(j||!y)continue;
  assert.equal(seen,0);
  const r=history.find(a=>a.id===id),pool=prior(history,r),d=r.x[2];
  const pair=axes.map(k=>blend(v.filter((_,i)=>i%2===k),[1,1,1,1]));
  const delay=Number(BigInt(r.self)/1000000000n);
  const score=curve(d,pair,samples(pool).times).score(delay);
  calibration.push({id,h:r.t+end(d),score});
 }
 calibration.sort((a,b)=>a.h-b.h||a.id-b.id);
 const cases=k=>old[k].map((r,i)=>{
  const s=origins[k][i];
  assert.equal(s.id,r.id);
  return r.d<0?r:{...r,t:s.t};
 });
 return {training:{rows,scores:calibration.map(v=>v.score)},calibration,fresh:cases('fresh'),replay:cases('replay')};
}
if(import.meta.main){
 const data=input();save('input',data);
 console.log(data.training.rows.length,'observations',data.calibration.length,'arrival scores');
}
