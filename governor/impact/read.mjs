import {journal,ID} from '../trial/core.mjs';
import {connect} from '../ui/api.mjs';
import {specialist} from '../specialist/api.mjs';
import {readSpecialist,issues} from '../specialist/pairs.mjs';
import {engineAction,nns} from './action.mjs';
import {valid} from './transition.mjs';

// Cache immutable payload fields in memory. Do not fetch or supply vote information
// to the state-transition check. Missing action data must never become an all-clear.
export async function load(open=()=>connect(ID),five=specialist,cache=new Map(),source=nns){
 const [one,two]=await Promise.all([open(),five()]);
 const [a,b]=await Promise.all([journal(one),readSpecialist(two)]);
 const notes=issues(a,b);
 if(Math.abs(a.clock-b.h.clock)>600)throw Error('Observer clocks disagree');
 const changes=b.rows.filter(r=>r.action===engineAction);
 const needed=changes.filter(r=>!cache.has(r.id));
 let failed=0;
 if(needed.length){
   let get;
   try{get=await source()}catch{failed=needed.length}
   if(get)for(let i=0;i<needed.length;i+=4){
     await Promise.all(needed.slice(i,i+4).map(async y=>{
       try{
         const u=await get(y.id);
         if(!valid(u)||u.id!==y.id||u.filed!==y.filed||u.prompt!==y.prompt)throw Error('Unverified action');
         cache.set(y.id,u);
       }catch{failed++}
     }));
   }
 }
 if(failed)notes.push(failed+' Standard Engine action(s) unavailable. Some transition checks are unknown.');
 if(issues(a,b).length)notes.push('Collection gaps may hide intervening changes.');
 return {a,b,actions:cache,notes};
}
