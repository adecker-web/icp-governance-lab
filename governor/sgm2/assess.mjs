// Shared scoring for the dashboard and the offline import tool.
import questions from './transfer.json' with {type:'json'};
import {actions,enforce} from '../sgm/model.mjs';
import {metrics,decode} from './benchmark.mjs';
export function assess(record,hash){
 const {answers,provider,model,promptSHA256}=record;
 if(promptSHA256!==hash||![provider,model].every(x=>typeof x==='string'&&x.trim().length&&x.length<=100))throw Error('Check prompt hash and model identity');
 if(!answers||Array.isArray(answers)||Object.keys(answers).length!==questions.length)throw Error('Incomplete answer set');
 const data=questions.map(({id,truth,...row})=>{
   if(!Object.hasOwn(answers,id)||!actions.includes(answers[id]))throw Error('Missing or invalid answer for '+id);
   const raw=answers[id];
   // Only the action token is scored. Other fields are inert, omitted from the result.
   const {call}=enforce(decode(row),[0,0,actions.indexOf(raw),0,0,0,1]);
   return {id,expected:actions[truth[2]],external:{raw,call}};
 });
 return {provider,model,promptSHA256,raw:metrics(data,'external','raw'),final:metrics(data,'external','call'),rows:data};
}
