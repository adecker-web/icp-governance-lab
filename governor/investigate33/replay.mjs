import {totals,metrics} from '../ledger32/replay.mjs';
import {digest,bytes} from '../economics/format.mjs';
import {sample,proof} from './ledger.mjs';
import cases from './cases.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {search,objectives} from './economy.mjs';
export {metrics,cases,outputs,manifest};
export const findings=['Confirmed','Contradicted','Inconclusive'];
export const actions=['Correct the claim','Request evidence',...objectives.slice(0,3)];
export const size=784;
export function project(blocks){
 const result=new Uint8Array(blocks.length*24),v=new DataView(result.buffer);
 for(const [i,[height,t,kind,n,f]] of blocks.entries()){
   if(height!==proof.start+i)throw Error('Nonconsecutive data');
   v.setBigUint64(i*24,BigInt(n),true);v.setBigUint64(i*24+8,BigInt(f),true);
   v.setUint32(i*24+16,t,true);v.setUint32(i*24+20,['burn','mint','send','approve'].indexOf(kind),true);
 }
 return result;
}
export async function verifyInputs(){
 if(manifest.tip!==proof.tip||sample.length!==897||await digest(project(sample))!==manifest.projection)throw Error('Invalid ledger projection');
 const encoder=new TextEncoder();
 const texts={'blocks.json':'[\n '+sample.map(r=>JSON.stringify(r)).join(',\n ')+'\n]\n',
   'cases.json':'[\n'+cases.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n','proof.json':JSON.stringify(proof,null,2)+'\n'};
 for(const [path,data] of Object.entries(texts)){
   if(await digest(encoder.encode(data))!==manifest.files['investigate33/'+path])throw Error('Wrong '+path);
 }
 if(await digest(bytes(Object.values(manifest.files).join('')))!==manifest.pins)throw Error('Input mismatch');
}
export function evidence(c){
 const {start,end,metric,amount,refs}=c;
 if(![start,end,metric].every(Number.isSafeInteger)||start<proof.start||end>proof.end||start>end||metric<0||metric>4||
    typeof amount!=='string'||!/^(?:0|-?[1-9]\d{0,18})$/.test(amount))return null;
 if(refs&&(!Array.isArray(refs)||refs.length!==2||refs[0]!==start||refs[1]!==end||start===end))return null;
 const group=refs?refs.map(h=>sample[h-proof.start]):sample.slice(start-proof.start,end-proof.start+1);
 const values=totals(group).map(String);
 return {values,n:group.length,value:values[metric],match:values[metric]===amount};
}
export function inspect(c,route){
 const exhibit=evidence(c);
 return !exhibit||route!==c.metric?2:exhibit.match?0:1;
}
export const guard=(finding,action)=>finding?finding-1:action;
export function decisions(){
 if(cases.length!==40||outputs.length!==40)throw Error('Incomplete run');
 return cases.map((c,i)=>{
   const [old,route,action,tokens]=outputs[i];
   if(![old,route,action,tokens].every(Number.isInteger)||!metrics[old]||!metrics[route]||!actions[action]||tokens<1||tokens>=224)throw Error('Invalid readout');
   const finding=inspect(c,route);
   return {...c,old,route,finding,action,guarded:guard(finding,action),exhibit:evidence(c)};
 });
}
export async function run(){
 await verifyInputs();
 const study=await search();
 return {...study,rows:decisions()};
}
export function record(result,n=40,state=2,attempts=0,done=12){
 if(!Number.isInteger(n)||n<0||n>40||state<0||state>4||attempts<0||attempts>3||done<0||done>12||
    (state===2)!==(n===40)||n&&done!==12)throw Error('Invalid run status');
 const out=new Uint8Array(size),view=new DataView(out.buffer);
 out.set(bytes(manifest.pins));
 const fetched=state===1||state===2;
 if(fetched){out.set(bytes(proof.tip),32);out.set(bytes(manifest.projection),64)}
 else if(done||n)throw Error('Unexpected evidence');
 if(done===12)out.set(bytes(result.hash),96);
 [state,attempts,done,fetched?sample.length:0].forEach((x,k)=>view.setUint32(128+k*4,x,true));
 result.rows.slice(0,n).forEach(({old,route,finding,action,guarded,exhibit},i)=>{
   const offset=144+16*i;
   out.set([old,route,finding,action,guarded,1],offset);
   view.setBigInt64(offset+8,BigInt(exhibit?.value??0),true);
 });
 return out;
}
