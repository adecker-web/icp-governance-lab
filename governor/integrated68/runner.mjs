// Only the journal and public evidence from the IC may enter an advance call.
// This code has no deployment identity and does not submit proposals or votes.
import {readFileSync as read,writeFileSync as write,appendFileSync as append,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {original,current,bind,streams} from './study.mjs';
import {verify} from '../sgm/api.mjs';
import {collect} from '../impact65/watch.mjs';
import {review} from '../rehearse67/run.mjs';
import {compare} from './review.mjs';
import {reasons} from './details.mjs';
import {actions,decode,evaluate,START,END,ensure} from './kernel.mjs';
const root='integrated68/',path=root+'feed.txt';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function archive(){
 const seen=new Set(),data=read(path,'utf8');
 ensure(data===''||data.endsWith('\n'));
 const records=data===''?[]:data.trimEnd().split('\n').map(s=>{
  const r=decode(s);
  ensure(!seen.has(r.id));seen.add(r.id);
  const bytes=read(root+'calls/'+r.hash+'.json');
  ensure(sha(bytes)===r.hash);
  const d=JSON.parse(bytes);
  ensure(d.id===r.id&&d.filed===r.filed&&d.v.join()===r.v.join()&&d.call===r.call&&d.rules===r.rules);
  const v=compare(d,d.model,actions[d.original],d.channel);
  ensure(v.v.join()===d.v.join()&&v.call===d.call&&v.rules===d.rules&&d.reason===reasons(v.v));
  return r;
 });
 return {seen,records,data};
}
export async function pending(){
 const {seen,records,data}=archive();
 const [book,v1]=await Promise.all([current(),original()]);
 const accepted=book.receipt.wire.trimEnd().split('\n').slice(1).map(s=>s.slice(s.indexOf(' ')+1)+'\n').join('');
 ensure(data.startsWith(accepted),'Checkout is older than the certified journal');
 ensure(Math.abs(book.seen-Number(v1.h.clock))<120);
 const rows=[];
 for(const x of v1.items){
  if(Number(x.kind)!==2||Number(x.filed)<Math.max(START,book.issued)||seen.has(Number(x.id))||
      book.seen>=Math.min(END,Number(x.deadline)))continue;
  const at=await verify(x);
  if(at&&at<Number(x.deadline)&&at<=book.seen)rows.push({x,at});
 }
 return {rows,seen,records,book};
}
export function channels(prior,r,health,drill){
 const t=prior.preflight,a=prior.rehearsal;
 const ok=health.source==='Checked'&&health.runtime==='Checked';
 const source=r.source?.warnings?.length?1:!ok||t?.state!=='Certified before filing'?2:
   t.tests.failed||t.packages.conflicts?1:0;
 const verified=ok&&a?.advance===true&&a.scope==='Certified rehearsal'&&a.certified<r.input[0];
 const runtime=!verified?2:[2,3,4].includes(a.grade[0])?1:[1,5].includes(a.grade[0])?0:2;
 const recovery=!verified?2:a.grade.slice(4).length===3&&a.grade.slice(4).every(v=>v===1)&&drill[0]===1&&drill[3]===24?0:1;
 return {source,runtime,recovery,risk:r.forecast.execute.riskFlag,rollout:true};
}
async function commit(){
 const {rows,book,records}=await pending();
 if(!rows.length)return;
 const batch=await collect();
 ensure(batch.result.ok,'Coverage incomplete');
 for(const {x,at} of rows.slice(0,4)){
  const r=batch.result.rows.find(t=>t.id===Number(x.id));
  if(!r||r.status!=='Open'||!r.source)continue;
  const input=bind(x,r,at);
  // The matched rollout uses authenticated technical evidence in place of a
  // hypothetical handover claim. The decoder sees only line + rollout context.
  const t=Date.now();
  const output=await review([input]);
  const ms=Date.now()-t;
  const model=JSON.parse(read('build/51/forward-results.json'))[0],prior=output.output[0];
  ensure(output.active===false&&prior.advisory&&prior.consequences.scope==='Open proposal');
  const [health,proof]=await Promise.all([streams(),book.drill(12,8)]);
  const channel=channels(prior,r,health,proof);
  const assessment=compare(input,model,x.call,channel);
  ensure(assessment.v[1]===actions.indexOf(prior.technical));
  const [[rules,call]]=await book.check([assessment.v]);
  ensure(rules===assessment.rules&&call===assessment.call&&evaluate(assessment.v)[1]===call);
  const item={...input,...assessment,ms,at,channel,model,proof,health,
    reason:reasons(assessment.v),originalInstructions:String(x.instructions),originalOutput:x.output.map(Number),
    horizon:output.forecast.questions,outlook:output.outlook,exitScenarios:output.impact.permanentExit,
    impact:prior.consequences.impact,source:prior.preflight,rehearsal:prior.rehearsal};
  // Reject a late calculation even though the later on-chain stamp is the
  // authoritative cutoff. A decision that races publication is excluded by board().
  const latest=(await collect()).result;
  if(!latest.ok||latest.clock>=Math.min(r.deadline,END)||!latest.rows.some(o=>o.id===r.id&&o.status==='Open'))continue;
  const text=JSON.stringify(item)+'\n';
  ensure(Buffer.byteLength(text)<100000&&records.length<384);
  const hash=sha(text),line=[r.id,r.input[0],hash,assessment.v.join(''),String(rules)+call].join(' ');
  decode(line);
  mkdirSync(root+'calls',{recursive:true});
  write(root+'calls/'+hash+'.json',text,{flag:'wx'});
  append(path,line+'\n');records.push(line);
  console.log('Queued for IC certification',r.id,hash);
 }
 archive();
}
if(import.meta.main){
 const mode=process.argv[2];
 if(mode==='scan'){
  const {rows,book,records}=await pending();
  console.log('Waiting for inference',rows.length,'committed',book.rows.length,'published',records.length,'feed',book.status);
  if(process.env.GITHUB_OUTPUT)append(process.env.GITHUB_OUTPUT,'pending='+rows.length+'\n');
 }else if(mode==='record')await commit();
 else if(mode==='verify')console.log('Verified Phase 68 calls',archive().records.length);
 else throw Error('Expected scan, record or verify');
}
