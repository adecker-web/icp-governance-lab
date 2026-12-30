import {history as prior} from '../simulation/history.mjs';
import {inputFor,decide,compare} from './model.mjs';
// The frozen cohort includes only executed increases. No ballot, execution
// or seven-day label enters inputFor or the on-chain replay.
export const history=prior.map(x=>{
 const input=inputFor(x),plan=decide(input);
 if(!x.ready||!x.executed||!x.decision||x.executed<x.decision||x.decision<=x.filed)throw Error('Incomplete replay #'+x.id);
 return {id:x.id,version:x.version,old:x.old,filed:x.filed,start:x.input.start,target:x.bp,
   input,plan,calls:compare(input,'Adopted'),decision:x.decision,executed:x.executed,failed:0,at:null,
   wait:null,instructions:null,ready:true,eligible:true,example:true,y:x.y,incident:x.incident,status:'Historical execution'};
});
