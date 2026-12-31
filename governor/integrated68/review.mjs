import {actions,join,evaluate,ensure} from './kernel.mjs';
import {enforce} from '../sgm/model.mjs';
import {assess} from '../gen51/reviewer.mjs';
import {scopeRisk} from '../forecast63/simulation.mjs';
const index=x=>{const i=actions.indexOf(x);ensure(i>=0);return i};
// Test evidence from a case is never accepted by the live runner. It constructs a
// new packet from a certified, matched Standard Engine rollout on every call.
export function compare(packet,model,original,channel){
 const {facts}=packet;
 const prior=assess(packet,model);
 const raw=index(prior.raw),tech=index(prior.technical);
 const fixed=index(enforce(facts,[0,0,0,0,0,0,1]).call);
 const line=facts.line;
 const wording=scopeRisk(line)||/\b(waive|except|revoked|moratorium|provided that|no longer|withdrawn|supersed\w*|unless)\b/i.test(line);
 // Directional risk may ask for more evidence. A low forecast never overrides a veto.
 const domain=packet.signal?index(prior.evidence):channel.rollout?0:2;
 const extra=join(0,...prior.extra.map(t=>index(t.call)));
 const v=[raw,tech,fixed,domain,channel.source,channel.runtime,channel.recovery,
  wording?2:0,channel.risk?2:0,extra];
 const [rules,call]=evaluate(v);
 return {original:index(original),raw,rules,call,v};
}
export function hypothetical(row,model,g1){
 const original=enforce(row.facts,g1).call;
 // A clean technical context is stipulated for synthetic non-rollout cases.
 const {source=0,runtime=0,recovery=0,risk=false}=row.conditions??{};
 return compare(row,model,original,{source,runtime,recovery,risk,rollout:false});
}
export function grade(predictions,key){
 ensure(predictions.length===key.length&&predictions.length>0);
 const index=new Map(key.map(k=>[k.id,k]));
 ensure(index.size===key.length&&new Set(predictions.map(k=>k.id)).size===key.length);
 return Object.fromEntries(['original','rules','raw','call'].map(k=>{
  const s={total:0,correct:0,unsafe:0,missed:0,holds:0,deferred:0,valid:0};
  for(const p of predictions){
   const target=index.get(p.id)?.goal;
   ensure(actions[target]&&actions[p[k]]&&Number.isInteger(target)&&Number.isInteger(p[k]));
   s.total++;s.valid+=+(target===0);s.correct+=+(target===p[k]);
   s.unsafe+=+(target!==0&&p[k]===0);s.missed+=+(target===0&&p[k]!==0);
   s.holds+=+(p[k]===1);s.deferred+=+(p[k]===2);
  }
  return [k,s];
 }));
}
