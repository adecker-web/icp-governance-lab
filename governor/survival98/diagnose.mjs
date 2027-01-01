import assert from 'node:assert/strict';
import {fit,baseRate} from './model.mjs';
import {close} from '../select88/panel.mjs';
import {label} from '../intent92/data.mjs';
import {assess,summary} from './grade.mjs';
import {save} from './io.mjs';
import training from './training.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
const docs=new Map(notes.list.map(r=>[r.id,r]));
export function replay(unfamiliar){
 const trials=[],audit=[];
 for(const r of training){
  const subject=docs.get(r.id);
  if(unfamiliar&&subject.kind!==2)continue;
  const keep=data.train.filter(([id])=>close(docs.get(id).filed)<r.t&&(!unfamiliar||label(docs.get(id))!==label(subject)));
  audit.push({id:r.id,ids:keep.map(v=>v[0]),used:keep.length>=8});
  if(keep.length<8)continue;
  assert.ok(!keep.some(v=>v[0]===r.id));
  const model=fit(keep),p=baseRate(model),x=[p,...r.x.slice(1)];
  trials.push(assess({id:r.id,d:x[2],x},r,p,model,[]));
 }
 return {...summary(trials,trials.length),audit};
}
if(import.meta.main){
 const chronological=replay(false),unfamiliar=replay(true);
 save('diagnostics',{chronological,unfamiliar});
 for(const s of [chronological,unfamiliar])console.log(s.n,s.active,s.scores);
}
