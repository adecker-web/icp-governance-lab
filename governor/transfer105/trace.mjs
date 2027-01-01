// Post-score attribution only. No trajectory or evaluation label feeds training.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source,ns} from '../stall89/data.mjs';
import {notes} from '../evidence101/memory.mjs';
import history from '../survival98/training.json' with {type:'json'};
import old from '../survival98/input.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import {save} from './io.mjs';

export function extract(){
 source(); // Verify both source digests before reading individual registry writes.
 const read=name=>JSON.parse(readFileSync('build/78/'+name+'.json'));
 const state=new Map(read('seeds').seeds.map(a=>[a.key,a.state?.revision])),events=[];
 for(const w of read('writes')){
  if(!state.has(w.key))continue;
  const old=state.get(w.key),now=w.state?.revision;
  if(old&&now&&old!==now)events.push([w.ns,w.v,w.key,now]);
  state.set(w.key,now);
 }
 return [...history,...old.fresh,...old.replay].filter(r=>r.t&&r.x[1]===0).map(r=>{
  const d=notes.get(r.id);
  const kids=r.peers.map(id=>notes.get(id)).filter(v=>v.base===d.version&&v.filed<r.t);
  const stream=events.filter(([time,,,rev])=>BigInt(time)>=ns(r.t)&&BigInt(time)<ns(r.t+43200)&&
   (rev===d.version||kids.some(v=>v.version===rev)));
  return {id:r.id,t:r.t,training:history.includes(r),children:kids.map(v=>v.id),stream};
 });
}
export function analyze(rows){
 const delta=report.rows.map(r=>{
  const score=i=>r.tests.reduce((s,v)=>{
   const a=v.next[i]-10000*v.tomorrow,b=v.by[i]-10000*r.y;
   return s+a*a+b*b+(a-b)**2;
  },0)*(60/r.tests.length);
  return {id:r.id,vs103:score(0)-score(5),vs104:score(2)-score(5)};
 });
 const weak=report.families.find(r=>r.joint>=r.baseline);
 const subset=delta.filter(r=>!weak.ids.includes(r.id));
 const gain=subset.reduce((s,v)=>s+v.vs103,0);
 const harmed=subset.filter(v=>v.vs103<0);
 assert.equal(harmed.length,1);
 const family=rows.find(r=>r.id===144832);
 const target=notes.get(family.id);
 const matches=family.stream.filter(v=>v[3]!==target.version&&BigInt(v[0])<ns(family.t+28800));
 assert.equal(new Set(matches.map(v=>v[2])).size,4);
 const maxChildren=Math.max(...rows.filter(v=>v.training).map(v=>v.children.length));
 const last=BigInt(matches.at(-1)[0]);
 const ahead=Number((ns(family.t+43200)-last)/1000000000n);
 return {delta,weakGroup:{n:subset.length,id:harmed[0].id,net:gain,without:gain-harmed[0].vs103,scale:60*1e8},
  release:family.id,maxChildren,children:family.children,byHourEight:matches.length,secondsBeforeNext:ahead};
}
if(import.meta.main){
 const rows=process.argv.includes('--inputs')?extract():JSON.parse(readFileSync('transfer105/paths.json'));
 const trace=analyze(rows);
 save('paths',rows);save('trace',trace);
 console.log(trace.weakGroup,trace.children,trace.maxChildren,trace.byHourEight,trace.secondsBeforeNext);
}
