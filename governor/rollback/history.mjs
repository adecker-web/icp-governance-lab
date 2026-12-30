import {history as prior} from '../evidence/history.mjs';
import {flag,predict} from './metrics.mjs';
import packets from './packets.json' with {type:'json'};
import sources from './limits.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
export const history=packets.map(x=>{
 const id=String(x.id),v=prior.find(y=>y.id===id).reversal;
 const signal=flag(sources[x.old].caps,sources[x.next].caps);
 const [risk,check,stance,margin,tokens]=outputs[id];
 const score={risk,check,stance,margin,tokens};
 const [rules,chance]=predict(v.prob[2],signal,x.passed,x.failed,score);
 return {...x,id,signal,rules,prob:[...v.prob,chance],score,y:v.y,incident:v.incident?String(v.incident):null,
   ready:true,example:true,status:'Historical replay',version:x.next,early:0,until:0,times:[]};
}).reverse();
