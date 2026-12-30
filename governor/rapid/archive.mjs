import {verify} from './api.mjs';
import {test} from './core.mjs';
export const serialize=value=>JSON.stringify(value,(_,v)=>typeof v==='bigint'?String(v):v,2)+'\n';
export function archive(data,report,cutoff,opening){
 const records=[];
 for(const x of data.items){
   if(!x.engine||x.example!==opening||(!opening&&Number(x.issued)>=cutoff))continue;
   const r=report.rows.find(y=>String(x.id)===y.id);
   if(!r)throw Error('Missing record');
   const base64=b=>Buffer.from(b).toString('base64');
   const {status,executed,failed,decided,...packet}=x;
   records.push({...packet,decided:r.decided,score:r.reviewed?x.score:{at:0},early:r.ruleProof?base64(x.early):'',
     slow:r.modelProof?base64(x.slow):'',observations:r});
 }
 return records;
}
export async function audit(artifact){
 for(const r of artifact.records){
   const x={...r,early:Buffer.from(r.early,'base64'),slow:Buffer.from(r.slow,'base64')};
   for(const k of ['issued','seen','filed','deadline','decided'])x[k]=BigInt(x[k]);
   x.prior={...x.prior,read:BigInt(x.prior.read),version:BigInt(x.prior.version)};
   for(const mode of [false,true]){
     const at=await verify(x,mode);
     if(at!==(mode?r.observations.modelProof:r.observations.ruleProof))throw Error('Certificate differs');
     if(test(x,mode,at,artifact.cutoff)!==(mode?r.observations.modelTiming:r.observations.ruleTiming))throw Error('Timing differs');
   }
 }
}
