import {scenarios,trace,prepare,simulate,plans,f,spot} from './economy.mjs';
import {hurdle} from './analysis.mjs';
// Additional browser controls. These cannot alter the certified search.
export function scenario({sell=10,buy=5,depth=25,premium=0,multiple=5,fresh=50}={}){
 for(const [x,min,max] of [[sell,0,100],[buy,0,100],[depth,1,100],[premium,0,200],[multiple,0,20],[fresh,0,100]]){
   if(!Number.isFinite(x)||x<min||x>max)throw Error('Invalid sensitivity');
 }
 const s=scenarios[0].slice();
 s[8]=sell/100;s[9]=buy/100;s[10]=depth/100;s[11]=premium/100;s[7]=multiple;s[6]=fresh/100;
 return s;
}
export function matchedHurdle(id){
 let terminal=null,annual=null;
 for(let k=0;k<=2000;k++){
    const s=scenario({buy:10,premium:k/10}),v=prepare(s),r=simulate(v,plans[id]);
    if(!r?.parity)continue;
    terminal??=k;
    if(r.worst>=1e6&&trace(s,id).annual.every(h=>h.former>=1&&h.liquid>=1)){annual=k;break}
 }
 return {terminal,annual};
}
export function studyRisk(id){
 const base=trace(scenarios[0],id),v=base.v;
 const matched=matchedHurdle(id),reference=hurdle(id);
 const threshold=trace(scenario({premium:reference.terminal/10}),id);
 const overlap=trace(scenario({buy:10,premium:matched.annual/10}),id);
 const at=(t)=>({former:t.last.former,liquid:t.last.liquid,min:Math.min(...t.annual.map(a=>a.former)),first:t.annual[0].former});
 const buyers=[];
 for(const premium of [0,50,100]){
    for(let i=0;i<=400;i++){
       const s=scenario({buy:i/10,premium}),r=simulate(prepare(s),plans[id]);
       if(r?.worst>=1e6&&trace(s,id).annual.every(h=>h.former>=1&&h.liquid>=1)){
          buyers.push({premium,bidFraction:i/1000,bidICP:i/1000*f.locked,bidUSD:i/1000*f.locked*spot});break;
       }
       if(i===400)buyers.push({premium,bidFraction:null,bidICP:null,bidUSD:null});
    }
 }
 return {id,reference,atThreshold:at(threshold),matched,atMatchedAnnual:at(overlap),buyers,
    equalizeICP:Math.max(0,v.net),equalizeUSD:Math.max(0,v.usd)};
}
