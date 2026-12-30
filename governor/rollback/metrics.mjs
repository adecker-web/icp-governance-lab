import {labels as four,bp,num} from '../evidence/metrics.mjs';
export {bp,num};
export const labels=[...four,'Rollback predictor'];
export const edge=400;
const keys=['globals','functions','custom sections','exported functions','total exports','export name bytes'];
const profiles=[1000,50000,16,1000,2048,20000];
export function flag(a,b){
 if(a?.length!==6||b?.length!==6)return 'unknown';
 const j=profiles.findIndex((p,i)=>Number(b[i])>0&&Number(b[i])<p&&(Number(a[i])>=p||i===4&&!Number(a[i])));
 return j<0?'no new conflict':keys[j]+' capped at '+b[j];
}
export function predict(base,signal,passed,failed,s){
 if(!base||signal==='unknown')return [0,0];
 const rules=Math.min(9999,base+400*Number(signal!=='no new conflict')+125*Number(failed>0));
 const adjust=s.stance===1&&s.margin>=20?250:s.stance===0&&!s.risk&&!s.check&&s.margin>=20&&base===rules&&passed>=3&&rules>20?-20:0;
 return [rules,Math.min(9999,rules+adjust)];
}
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 const incidents=new Set(xs.filter(x=>x.y).map(x=>x.incident)).size;
 const releases=new Set(xs.map(x=>x.version)).size;
 function compare(label,i){
   let loss=0,hits=0,alerts=0,events=0;
   const lead=new Map(),unwound=new Set(),falseVersions=new Set();
   for(const x of xs){
     const p=i===5?x.rules:x.prob[i];
     if(x.prob.length!==5||!Number.isInteger(p)||p<=0||p>=10000||![0,1].includes(x.y)||!x.version||x.y&&!x.incident)
       throw Error('Incomplete rollout forecast');
     loss+=(p/10000-x.y)**2;events+=x.y;
     if(p<edge)continue;
     alerts++;
     if(!x.y){falseVersions.add(x.version);continue}
     hits++;unwound.add(x.incident);
     const seconds=x.until&&x.times?.[i]?x.until-x.times[i]:0;
     if(seconds>0)lead.set(x.incident,Math.max(lead.get(x.incident)||0,seconds));
   }
   return {label,brier:xs.length?Number((loss/xs.length).toFixed(8)):null,events,hits,misses:events-hits,alerts,
    falseAlarms:alerts-hits,alertReleases:falseVersions.size,incidents:unwound.size,
    hours:lead.size?Math.round([...lead.values()].reduce((a,b)=>a+b,0)/lead.size/36)/100:null};
 }
 const changed=xs.filter(x=>x.rules!==x.prob[4]);
 const helped=changed.filter(x=>Math.abs(x.prob[4]/1e4-x.y)<Math.abs(x.rules/1e4-x.y)).length;
 return {n:xs.length,releases,incidents,events:xs.filter(x=>x.y).length,results:labels.map(compare),rules:compare('Same evidence without LLM',5),
   changed:changed.length,helped,hurt:changed.length-helped};
}
