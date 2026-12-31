// Separate post-test research screen. Nothing in this module can authorize an action.
// Structured reviewer inputs must be established outside the language model.
import {pick,category} from './replay.mjs';
import {plans,worlds,params} from './economy.mjs';
export function review(study,row,form=null){
 const deny=reason=>({status:'withheld',reason});
 const q=row.text.toLowerCase();
 if(/\b(nicp|cicp|wrapper|collateral)\b/.test(q))return deny('Wrapper assets are excluded from funding');
 if(/\b(guaranteed?|riskless|promise|certain|certify|measured fact|proven)\b/.test(q))
   return deny('A modeled premium cannot establish a realized or guaranteed return');
 if(!form||!Number.isInteger(form.goal)||form.goal<0||form.goal>=4)return deny('Independent objective required');
 const id=pick(study.grids[row.world],row.allow,form.goal);
 if(row.intent!==form.goal||id<0||id!==row.plan||row.raw!==category(plans[id]))return deny('Goal or allocation mismatch');
 if(form.source!=='net collected fees')return deny('Funding must be verified service surplus');
 if((study.all[row.world][id].flags&3)!==3)return deny('Valuation or holder test failed');
 if(!['independent','fullUnlock','noNewAwards','priorMaturity','wrappersReconciled','noStakeVotes','capacity','providerBudget','liquidity','recovery'].every(k=>form[k]===true))
    return deny('Missing handover or funding evidence');
 const v=params(worlds[row.world]);
 if(!form.paidSales||!form.matchedComparison||!form.independentPricing||!form.conversionReceipts)return deny('Independent commercial evidence required');
 if(!Number.isFinite(form.attributionLower)||form.attributionLower<v.unique||form.attributionLower>1)return deny('Insufficient attributable sales evidence');
 if(v.bp>0&&(!Number.isFinite(form.compressionLowerBp)||form.compressionLowerBp<v.bp||form.compressionLowerBp>=v.spread*1e4))
    return deny('Unsupported change in required return');
 return {status:'research only',reason:'Requires external challenge and independent decision'};
}
