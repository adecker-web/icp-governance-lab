import {archive} from './history.mjs';
import {fingerprint,difference,reference} from './compare.mjs';
import pins from '../differential/digests.json' with {type:'json'};
function need(ok){if(!ok)throw Error('Invalid restoration control')}
export function check(data){
 const {version,digest,variants}=data;
 need(version===archive.at(-1).next&&pins[version]===digest&&variants.length===4);
 need(variants[3].fixture===fingerprint&&new Set(variants.map(v=>v.fixture)).size===4);
 const names=['Stored value lost','Timer count lost','App record lost','Unchanged app'];
 const groups=variants.map(({fixture,runs},k)=>{
   need(/^[a-f0-9]{64}$/.test(fixture)&&Object.keys(runs).length===archive.length);
   const detections=archive.map(({id,plan})=>{
     need(runs[id].length===2);
     return [plan.adaptive,plan.control].map((ops,arm)=>{
       const trace=reference(ops,plan.shape),pos=ops.indexOf(6);
       const step=difference(trace,[trace,trace,trace],runs[id][arm]);
       // A cleared field only changes the trace if it had a value at upgrade.
       const field=[1,3,2][k];
       const lost=k<3&&trace[4*pos+field]!==0;
       need(step===(lost?pos+1:0));
       if(lost)need(runs[id][arm][0][4*pos+field]===0);
       return step;
     });
   });
   const count=i=>detections.filter(row=>row[i]).length;
   return {name:names[k],adaptive:count(0),ordered:count(1),n:archive.length};
 });
 const total=k=>groups.slice(0,3).reduce((n,g)=>n+g[k],0);
 return {groups,total:total('n'),adaptive:total('adaptive'),ordered:total('ordered'),clean:groups[3].n,
   falseAlerts:groups[3].adaptive+groups[3].ordered};
}
