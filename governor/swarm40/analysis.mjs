import {total,mask} from './replay.mjs';
import {sizes,duties,mixed} from './evidence.mjs';
import {ballot} from '../guard39/policy.mjs';
import {votes as old} from '../guard39/models.mjs';
import {votes} from './models.mjs';
import key from './key.json' with {type:'json'};
import validation from './validation.json' with {type:'json'};
import extra from './validation-results.json' with {type:'json'};
import {bytes} from '../economics/format.mjs';
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
export function screened(r){return !r.flag&&ballot(r.after).passes}
export function second(r){return screened(r)||(!r.flag&&ballot(r.before).passes)}
export const rules=[
 ['Original panel',r=>ballot(r.before).passes],
 ['Retrained panel',r=>ballot(r.after).passes],
 ['Original + screen',r=>!r.flag&&ballot(r.before).passes],
 ['Retrained + screen',screened],
 ...sizes.map(n=>[n+' agents only',r=>total(r.agents.slice(0,n))>n/2]),
 ['Panel + screen + veto',r=>r.decision],
 ['Second opinion',second]
];
export function score(rows,label,method){
 const wrong=rows.filter(r=>Number(method(r))!==r.expected);
 const miss=wrong.filter(r=>r.expected).map(r=>r.id),unsafe=wrong.filter(r=>!r.expected).map(r=>r.id);
 return {label,right:rows.length-wrong.length,miss,unsafe};
}
function evaluate(rows){
 return {rows,scores:rules.map(([label,test])=>score(rows,label,test)),patterns:new Set(rows[0].agents.map((_,i)=>rows.map(r=>r.agents[i]).join(''))).size,
  unanimous:rows.filter(r=>r.yes===256||!r.yes).length,
  together:rows.filter(r=>r.expected?r.yes===0:r.yes===256).map(r=>r.id)};
}
export function grade(study){
 const rows=study.rows.map((r,i)=>{
   need(r.id===key[i].id&&[0,1].includes(key[i].yes),'Incorrect rubric');
   return {...r,expected:key[i].yes};
 });
 need(extra.length===32&&validation.length===32,'Missing validation data');
 const check=validation.map(({id,text,yes:expected},i)=>{
   const [a,b,tokens,str]=extra[i],v=bytes(str);
   need(v.length===32&&[a,b,expected].every(n=>n===0||n===1)&&tokens>0&&tokens<224,'Invalid validation');
   const before=old(text,a),after=votes(text,b),flag=+mixed(text);
   const agents=Array.from({length:256},(_,k)=>v[k>>3]>>(k%8)&1),yes=total(agents);
   return {id,text,expected,tokens,str,before,after,flag,yes,agents,decision:+(screened({flag,after})&&yes>128)};
 });
 return {primary:evaluate(rows.slice(0,40)),retests:evaluate(rows.slice(40)),validation:evaluate(check)};
}
export const types=['Offline','Force yes','Force hold','Prior model'];
export function stress(rows){
 const attacks=[];
 for(let bits=0;bits<128;bits++){
   const select=Array.from({length:7},(_,j)=>bits>>j&1);
   for(let t=0;t<4;t++){
     if(t===3&&total(select)!==1)continue;
     const result=score(rows,types[t],r=>{
       const votes=r.after.map((v,j)=>select[j]?[2,1,0,r.before[j]][t]:v);
       return screened({...r,after:votes});
     });
     attacks.push({...result,bits,count:total(select),type:t});
   }
 }
 return attacks;
}
const cell=x=>'"'+String(x).replaceAll('"','""')+'"';
const csv=rows=>rows.map(r=>r.map(cell).join(',')).join('\n')+'\n';
export function exports40(study,g,attacks){
 const all=[g.primary,g.retests,g.validation];
 return {
  reviews:csv([['set','id','request','target','tokens','original_mask','new_mask','screen_hold','agent_votes_lsb_first_per_byte',...sizes.map(n=>'yes_of_'+n),'candidate','second_opinion'],
   ...all.flatMap((q,i)=>q.rows.map(r=>[['IC test','IC retest','CPU validation'][i],r.id,r.text,r.expected,r.tokens,mask(r.before),mask(r.after),r.flag,r.str,...sizes.map(n=>total(r.agents.slice(0,n))),r.decision,+second(r)]))]),
  agents:csv([['agent','proposal','field','recomputed','synthetic_claim','discrepancy','branch_marker','yes_of_49'],...study.agents.map((a,i)=>[i+1,a.id,duties[a.role],a.actual,a.claim,a.flag,a.mark,a.approvals])]),
  stress:csv([['test','seat_mask','count','right','unsafe_ids','missed_ids'],...attacks.map(a=>[a.label,a.bits,a.count,a.right,a.unsafe.join(' '),a.miss.join(' ')])]),
  scores:csv([['set','rule','count','right','unsafe_ids','missed_ids'],...all.flatMap((q,i)=>q.scores.map(a=>[['IC test','IC retest','CPU validation'][i],a.label,q.rows.length,a.right,a.unsafe.join(' '),a.miss.join(' ')]))])
 };
}
