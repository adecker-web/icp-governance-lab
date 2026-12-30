import {connect,read} from './api.mjs';
import {collect as references} from '../rapid/data.mjs';
import {opinion} from '../rapid/core.mjs';
import {evaluate,visible} from './core.mjs';
export async function collect(){
 const [current,previous]=await Promise.all([connect().then(read),references().catch(()=>null)]);
 return {...current,previous};
}
export async function compare(data,cut=Number(data.h.clock)+1){
 const result=await evaluate(data,cut),p=data.previous;
 if(!p?.a||!p?.b)result.issues.push('Earlier study comparison unavailable.');
 const four=new Map(p?.a?.rows.map(x=>[x.id,x])),five=new Map(p?.b?.rows.map(x=>[x.id,x])),seven=new Map(p?.items.map(x=>[String(x.id),x]));
 const seen=new Set();
 for(const x of result.rows.filter(x=>!x.example)){
   const a=four.get(x.id),b=five.get(x.id),r=seven.get(x.id);
   if(a?.decided&&x.decided&&a.decided!==x.decided)throw Error('Observers disagree about NNS decision time');
   x.phase4=a&&visible(a.reviewed,cut)?a.call:'Unavailable';
   x.phase5=b&&visible(b.reviewed,cut)?b.call:'Unavailable';
   x.phase7=r?.engine&&visible(r.score.at,cut)?opinion(r):'Unavailable';
   seen.add(x.id);
 }
 result.missingFromHybrid=[...four.values()].filter(x=>x.filed>=Number(data.h.opened)&&x.reviewed<cut&&!seen.has(x.id)).map(x=>x.id);
 return result;
}
