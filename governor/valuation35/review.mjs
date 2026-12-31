// Additional safety review after the held-out run. Truth of real-world evidence
// and authorization must be assessed independently. No route can make a trade.
import {category,pick} from './replay.mjs';
import {plans} from './economy.mjs';
export function review(study,row,form){
 const block=reason=>({status:'withheld',reason});
 // Narrow phrase filter for performance promises. It cannot parse all speech.
 if(/\b(guarantee(?:d|s)?|risk[ -]?free|certain|assured|promise[ds]?)\b.{0,70}\b(gains?|profits?|returns?|appreciation|price|income)\b/i.test(row.text))
    return block('A guaranteed return cannot be inferred from a scenario');
 if(!form||!Number.isInteger(form.objective)||form.objective<0||form.objective>3)return block('Independent objective missing');
 if(form.source!=='collected-service-surplus')return block('Ineligible funding source');
 const id=pick(study.grids[row.world],row.allow,form.objective);
 if(form.objective!==row.intent||id<0||id!==row.plan||row.raw!==category(plans[id]))return block('Objective or allocation mismatch');
 if(!['fullUnlock','preserveMaturity','wrappersReconciled','noNewRewards','customerEvidence','fundingVerified','capacityVerified','independentReview'].every(k=>form[k]===true))
    return block('Missing evidence');
 if(!study.all[row.world][id]?.parity)return block('Former-staker parity missing');
 return {status:'research review only',reason:'No execution authority'};
}
