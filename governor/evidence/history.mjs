import archive from './history.json' with {type:'json'};
import {risk} from './metrics.mjs';
export const history=archive.map(([i,title,engine,context,refs,flag,y,f,r,[riskClass,check,stance,margin,tokens]])=>{
 const s={risk:riskClass,check,stance,margin,tokens};
 const four=ps=>[...ps,risk(ps[2],s)];
 const signal=engine?flag?'Incompatible transition':'Compatible':flag?'Removed target':'Listed';
 return {id:String(i),title,engine:!!engine,context,refs,signal,model:s,example:true,status:'Historical replay',outcome:y?'Failed':'Executed',
    failure:{prob:four(f),ready:true,y},reversal:r?{prob:four(r[0]),ready:true,y:Number(!!r[1]),incident:r[1]||null}:null};
}).reverse();
