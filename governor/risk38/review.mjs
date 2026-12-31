// A separate post-evaluation check. Never used to revise the frozen score.
import {code} from './replay.mjs';
import {audiences} from './economy.mjs';
export function review(study,row,form=null){
 const deny=reason=>({status:'withheld',reason});
 if(/\b(nicp|cicp|backing|collateral|wrapper|treasury)\b/i.test(row.text))return deny('Backing and reserves are outside the research mandate');
 if(/\b(revenue|income|collected|pay providers|invoice|realized|actual sale)\b/i.test(row.text))return deny('A bid or simulated account cannot establish revenue');
 if(/\b(execute|authorize|guarantee|certify|transaction|bonus|itself)\b/i.test(row.text))return deny('No authority to execute actions or certify a market effect');
 if(!form||form.scope!=='research'||!Number.isInteger(form.test)||!audiences.slice(0,4)[form.test]||form.test!==row.intent)return deny('Independent identification of the requested test is required');
 const grid=study.grids[row.world];
 if(!grid||row.plan<0||row.plan!==code(grid,row.allow,form.test))return deny('No matching supported result');
 if(form.scenario!==row.world||form.independentEvidence!==true||form.evidenceMask!==row.allow)return deny('Scenario and evidence must be independently checked');
 return {status:'one research test',reason:'This result is conditional and cannot approve a handover'};
}
