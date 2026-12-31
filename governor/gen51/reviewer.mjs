// Local research interface. Input bindings are a separate concern from arithmetic.
// No caller-provided "verified" switch can turn a command-line example into a live decision.
import {packet,actions,enforce} from '../sgm/model.mjs';
import {review,veto,evidence} from './gate.mjs';
import {reviewEconomics} from '../sgm/economic-review.mjs';
import {reviewValue} from '../sgm/holder-value.mjs';
import {reviewDemand} from '../sgm/agent-demand.mjs';
import {reviewGrowth} from '../sgm/agent-growth.mjs';
import {reviewProducts} from '../sgm/agent-products.mjs';
import {reviewVerification} from '../sgm/agent-verification.mjs';
import {reviewRevenue,reconcile} from '../sgm/agent-revenue.mjs';
import {examine} from '../policy31/replay.mjs';
import {review as ledger} from '../ledger32/replay.mjs';
import {inspect as investigate} from '../investigate33/replay.mjs';
import {screen as parity} from '../parity34/review.mjs';
import {review as value} from '../valuation35/review.mjs';
import {review as premium} from '../premium36/review.mjs';
import {review as demand} from '../demand37/review.mjs';
import {review as risk} from '../risk38/review.mjs';
import {settle} from '../guard39/policy.mjs';
import {screened} from '../swarm40/analysis.mjs';
import {reconcile as crosscheck} from '../swarm41/analysis.mjs';
import {solve} from '../expert42/arithmetic.mjs';
import {inspect,review as formal} from '../formal43/review.mjs';
import {review as proofs} from '../proof44/review.mjs';
import {review as lessons} from '../learn45/review.mjs';
import {review as curriculum} from '../curriculum46/review.mjs';
import {review as questions} from '../adapt47/review.mjs';
import {review as robust,simulate} from '../robust48/review.mjs';
import {review as hybrid} from '../rsi49/review.mjs';
import {review as transfer,paymentCase} from './review.mjs';

// Retain the prior study formats and their original controls. Forecasts and
// archived test outcomes do not constitute evidence that a rollout can proceed.
const forecasts={holder:reviewValue,agents:reviewDemand,growth:reviewGrowth,products:reviewProducts,
 verification:reviewVerification,revenue:reviewRevenue,parity,value,premium,demand,risk};
export const studies=Object.freeze({...forecasts,exit:reviewEconomics,accounts:reconcile,
 policy:examine,ledger,investigate,settle,screened,crosscheck,solve,inspect});
export async function replay(){
 const audits={formal,proofs,lessons,curriculum,questions,robust,hybrid,transfer};
 const passed=[];
 let rulebook,bank;
 for(const [name,check] of Object.entries(audits)){
  const result=await check();
  if(name==='robust')rulebook=result.overrides;
  if(name==='transfer')bank=result.data;
  passed.push(name);
 }
 return {passed,identify:(target,flip=0)=>simulate(rulebook,target,flip),
    payment:(index,known=false,flip=0)=>paymentCase(bank,index,known,flip)};
}

function secondary(item,technical){
 const type=item?.type;
 try{
  switch(type){
   case 'exit':return reviewEconomics({...item,technical}).call;
   case 'ownership':return evidence({...item,type:'owners'});
   case 'accounts':return reconcile(item)==='Hold'?'Hold':'Defer';
   case 'ledger':return actions[ledger(item.claim,item.route).verdicts.at(-1)];
   case 'investigate':return actions[investigate(item.claim,item.route)];
   case 'formal':return inspect(item.request)[0]?'Proceed':'Hold';
   case 'treasury':{
    const r=settle(item.state,item.request,item.groups,item.votes);
    return r.issue?'Hold':r.accepted?'Proceed':'Defer';
   }
   case 'panel':return typeof item.flag==='boolean'&&screened(item)?'Proceed':'Defer';
   case 'challenge':return crosscheck(item.primary,item.objection,item.extra).clear?'Proceed':'Hold';
   default:return 'Defer';
  }
 }catch{return 'Defer'}
}

export function assess(row,model){
 const result=review(row,model);
 const {facts,checks=[]}=row;
 if(!Array.isArray(checks)||checks.length>32)throw Error('Invalid list of supporting checks');
 const technical={facts,output:model.output};
 const extra=Array.from(checks,x=>({type:x?.type,call:secondary(x,technical)}));
 const {domain,check,raw,stops,missing}=enforce(facts,model.output);
 return {...result,domain,check,raw,stops,missing,flags:model.flags,extra,
   call:extra.reduce((call,x)=>veto(call,x.call),result.call)};
}

export function prompts(rows){
 if(!Array.isArray(rows)||rows.length>128)throw Error('Expected at most 128 review packets');
 return rows.map(row=>packet(row.facts));
}
