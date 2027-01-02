import {compare,replace,opportunities,supported} from './gate.mjs';
import {changes,step} from './changes.mjs';
import {evaluateCases,scores} from './caution.mjs';
const check=v=>{if(!v)throw Error('Invalid Phase 125 data')};
const code=s=>s==='match'?1:s==='unavailable'?0:-1;
export function decide(window,seconds,overhead,offset){
 if(![window,seconds,overhead,offset].every(x=>Number.isSafeInteger(x)&&x>=0)||offset>=3600)return [];
 const n=opportunities(window,seconds,overhead);
 return [n,Number(offset<n)];
}
export function trials(p,b){
 const wrong='a'.repeat(64),revision='b'.repeat(40);
 const change=patch=>({...b,files:b.files.map(f=>f.role===p.role?{...f,...patch}:f)});
 const bad=[[p,null],[p,{...b,revision}],[p,{...b,files:b.files.filter(f=>f.role!==p.role)}],
  [p,{...b,files:[...b.files,...b.files]}],[p,change({file:'other.wasm.gz'})],
  [p,change({bytes:p.bytes+1})],[p,change({digest:wrong})],[p,change({service:wrong})],
  [p,change({module:wrong})],[p,change({service:null})],[p,{...b,finish:b.start-1}]];
 for(const patch of [{digest:null},{declared:wrong},{bytes:0},{payload:null},{embedded:revision},
  {embedded:null},{description:null},{origin:p.id+1},{kind:'Motion'},{role:0},{file:'wrong.gz'},
  {module:wrong},{service:null},{revision}])bad.push([{...p,...patch},b]);
 return bad.map(([x,y],i)=>[p.id,i,code(compare(x,y))]);
}
export function inputs(s){
 const {history,builds,control,programs,observations,records,first}=s;
 const {steps}=observations;
 check(history.map(p=>p.id).join(',')==='137686,137687,137688,137689,137690,137691,144846,144847,137919,137920');
 check(builds.length===3&&new Set(builds.map(b=>b.revision)).size===3);
 const extra=[],paths=[],evidenceRows=[];
 const pair=control[0],root=programs.find(p=>p.id===137920);
 const old={revision:pair.revision,start:1,finish:1,files:[{role:1,bytes:pair.bytes,
  file:pair.target,module:pair.moduleSha256,digest:pair.sha256,service:root.source}]};
 for(const [i,p] of history.entries()){
  const source=programs.find(x=>x.id===p.id);
  check(supported(p)&&source?.digest===p.digest&&source.module===p.module&&source.bytes===p.bytes);
  const b=i<8?builds.find(x=>x.revision===p.revision):old;
  check(b&&b.revision===p.revision&&b.files.some(f=>f.role===p.role));
  const verdict=code(compare(p,b));
  if(i<8){
   check(b.start>p.decided&&b.finish>b.start&&p.deadline>p.opened&&p.decided>p.opened);
   evidenceRows.push([p.id,p.role,verdict,Math.min(p.deadline,p.decided)-p.opened,b.finish-b.start,600]);
   extra.push(...trials(p,b));
  }
  // For the rejected control, project from the same version as the corrected filing.
  const prior=step(i===8?history[9]:p,steps);
  check(prior&&prior.index>0);
  const projection=replace(p,steps[prior.index-1]);
  const delta=changes(p,records.find(v=>v.id===p.id),programs,steps);
  check(i===8?!delta:JSON.stringify(projection.after)===JSON.stringify(steps[prior.index]));
  paths.push([p.id,verdict,prior.index,+projection.collision,delta?1:0,delta?.added.length??-1,
    delta?.removed.length??-1,delta?.mentioned.length??-1,delta?+delta.interfaceChanged:-1]);
 }
 const tests=evaluateCases(s.examples,s.earlier.predictions,s.regression.rows,s.key);
 const {head,open}=first.data.scan;
 check(first.data.phase===125&&first.data.stage==='evidence'&&first.data.scan.rows.length===open);
 return {evidenceRows,tests,paths,extra,context:[head,open,builds.length]};
}
export function evaluate({evidenceRows,tests,paths,extra,context}){
 const files=evidenceRows.map(r=>[...r,decide(r[3],r[4],r[5],0)[0]]);
 const count=(arr,fn)=>arr.filter(fn).length;
 const summary=[[files.length,count(files,r=>r[2]===1),count(files,r=>r[6]===3600),
  paths.length,count(paths,r=>r[1]===-1),count(paths,r=>r[3]===1),count(paths,r=>r[4]===1),
  count(paths,r=>r[5]>0),count(paths,r=>r[8]===1),extra.length,count(extra,r=>r[2]===1)],
  ...scores(tests),context];
 return {summary,files,tests,paths,extra};
}
export function serial(seal,r){
 return 'SSGI125 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
