import {connect,read} from './api.mjs';
import {evaluate} from './core.mjs';
import {journal,ID} from '../trial/core.mjs';
import {connect as four} from '../ui/api.mjs';
import {specialist} from '../specialist/api.mjs';
import {readSpecialist} from '../specialist/pairs.mjs';

export async function collect(){
 const [main,a,b]=await Promise.all([connect().then(read),
    four(ID).then(journal).catch(()=>null),specialist().then(readSpecialist).catch(()=>null)]);
 return {...main,a,b};
}
export async function score(data,cutoff=Number(data.h.clock)+1){
 const {a,b,h}=data,report=await evaluate(data,cutoff);
 if(!a||!b)report.issues.push('Existing governor comparison temporarily incomplete.');
 if(a&&b){
   if(Math.abs(a.clock-Number(h.clock))>600||Math.abs(b.h.clock-Number(h.clock))>600)report.issues.push('Observer times disagree.');
   const start=Number(h.opened);
   const ids=new Set(data.items.filter(x=>!x.example&&Number(x.seen)<cutoff).map(x=>String(x.id)));
   report.missingFromRapid=a.rows.filter(x=>x.filed>=start&&x.reviewed<cutoff&&!ids.has(x.id)).map(x=>x.id);
 }
 for(const x of report.rows){
   if(x.example)continue;
   const p=a?.rows.find(y=>y.id===x.id),q=b?.rows.find(y=>y.id===x.id);
   x.policy=p&&p.reviewed<cutoff?p.call:'Unavailable';
   x.specialist=q&&q.reviewed<cutoff?q.call:'Unavailable';
   x.specialistSeconds=q&&q.reviewed<cutoff?q.reviewed-x.filed:null;
   if(p&&p.decided&&x.decided&&p.decided!==x.decided)throw Error('Decision timestamp differs between observers');
 }
 return report;
}
export const seconds=n=>new Date(n*1000).toISOString().replace('.000Z','Z');
