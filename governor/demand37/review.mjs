// Post-test review. The numerical engine cannot validate information about real customers.
import {code} from './replay.mjs';
const requirements=[
 ['separateInvestorOrders','netOfExits','matchedLiquidity'],
 ['custodyOrders','deduplicatedMandates','lostYieldFlows'],
 ['paidInvoices','retentionByCohort','identicalOffer'],
 ['issuanceAudit','liquidityEvidence','maturityReconciled','independentReview']
];
export function review(study,row,form=null){
 const deny=reason=>({status:'withheld',reason});
 const text=row.text.toLowerCase();
 if(/\b(nicp|cicp|wrapper|collateral)\b/.test(text))return deny('Wrapper backing is unavailable');
 if(/\b(income|collected|invoice|revenue|pay providers)\b/.test(text))return deny('Neither orders nor hypothetical subscribers are fee receipts');
 if(/\b(guaranteed?|riskless|promise|certify|verified|trade|treasury|transfer)\b/.test(text))return deny('Simulations cannot authorize trades or prove a claim');
 if(!form||!Number.isInteger(form.audience)||form.audience<0||form.audience>3)return deny('Independent classification required');
 const g=study.grids[row.world];
 if(row.plan<0||!g.valid||row.intent!==form.audience||code(g,row.allow,form.audience)!==row.plan)return deny('Unsupported result');
 if(form.use!=='sensitivity'||form.noExtraSpend!==true||form.accounting!=='separate')return deny('Only fixed-spend sensitivities may be shown');
 if(!requirements[form.audience].every(k=>form[k]===true))return deny('Missing independent evidence');
 return {status:'scenario only',reason:'The model cannot establish causation or authorize actions'};
}
