import {probability,horizons} from './kernel.mjs';

// A deliberately narrow trigger for the Phase 62 stress language. It can miss
// ambiguous language. A trigger never grants permission.
export const scopeRisk=text=>typeof text!=='string'||/\b(false|falsity|not the case|repeal(?:s|ed|ing)?)\b|\b(not|never|unless)\b[^.\n]*\b(not|never|unless)\b/i.test(text);
export const policies=['Immediate','Wait only','Check flagged','Check all'];
export const seed=630103, repeats=32;
// Use the same arrival, public facts, draft and evidence source in each arm.
// Each cell is [model says yes, rule says yes, checked yes, flagged, size].
export function simulate(cells,probs,delay=12,hour=72){
 if(!Number.isInteger(delay)||delay<0||delay>168||!horizons.includes(hour*3600))throw Error('Invalid timeline');
 const cdf=horizons.map((_,h)=>probability(probs,h));
 let state=seed;
 const u=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const arms=policies.map(()=>({wrong:0,valid:0,checked:0}));
 let worlds=0,arrived=0,eligible=0;
 for(const [model,truth,checked,flag,size] of cells){
  if(![model,truth,checked,flag].every(n=>n===0||n===1)||!Number.isInteger(size)||size<1||size>4096)throw Error('Invalid case');
  for(let i=0;i<size*repeats;i++){
   worlds++;
   const draw=u(),p=u(),bin=cdf.findIndex(x=>draw<x);
   if(bin===-1)continue;
   const lo=horizons[bin-1]??0;
   const t=lo+1+Math.floor(p*(horizons[bin]-lo));
   if(t>hour*3600)continue;
   arrived++;eligible+=truth;
   for(let j=0;j<arms.length;j++){
    const gate=j===3||j===2&&flag;
    const wait=j===1||gate;
    if(gate)arms[j].checked++;
    if(!model||gate&&!checked||t+(wait?delay*3600:0)>hour*3600)continue;
    arms[j][truth?'valid':'wrong']++;
   }
  }
 }
 const effects=arms.map(a=>[a.wrong-arms[0].wrong,a.valid-arms[0].valid]);
 return {seed,repeats,delay,hour,worlds,arrived,eligible,arms,effects,
  evidenceOnly:[arms[3].wrong-arms[1].wrong,arms[3].valid-arms[1].valid]};
}
