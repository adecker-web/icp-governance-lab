// Phase 63 is an advisory extension. Only the simulation path calls this module.
import {assess} from '../gen51/reviewer.mjs';
import {current,validate} from './api.mjs';
import {schedule} from './ledger.mjs';
import {DAY} from './kernel.mjs';
import {scopeRisk,simulate} from './simulation.mjs';
import opening from './opening.json' with {type:'json'};
import worlds from './worlds.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};

export async function adviser({archive=false}={}){
 const z=archive?await validate(opening):await current(opening.id,opening.wire);
 const pair=z.rows.slice(-2);
 if(!archive&&(z.note||z.clock-z.last>1800||z.clock-pair[0].issued>DAY+1800))
  throw Error('Forecast feed delayed. No new forecast attached.');
 const forecast={ledger:z.id,model:manifest.model,asOf:z.issued,archive,
  questions:pair.map(schedule),coverageNotices:z.gaps.length,
  // Two synthetic banks with identical timing variates. No policy outputs
  // flow back into the model, trial or the public prediction ledger.
  scenarios:Object.fromEntries(Object.entries(worlds).map(([k,x])=>[k,simulate(x.cells,pair[1].probs)]))};
 function attach(row,prior){
  const risk=scopeRisk(row?.facts?.line);
  const call=risk&&prior.call==='Proceed'?'Hold':prior.call;
  return {...prior,originalCall:prior.call,call,scopeReview:risk,
    nextStep:risk?'Check the scope against independent evidence before proceeding.':'Retain normal evidence checks.',
    forecast,advisory:true};
 }
 return {forecast,attach,assess:(row,model)=>attach(row,assess(row,model))};
}
