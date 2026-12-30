// Research extension of SSGI's single reviewer. Technical evidence retains
// priority. No economic estimate can issue an approval or mutate a journal.
import {enforce} from './model.mjs';
import {cases,policies,fields,horizons} from '../economics/format.mjs';
import run from '../economics/results.json' with {type:'json'};
import observations from '../economics/observations.json' with {type:'json'};
export const {stats}=run;
export function yearRow(scenario,policy,year){
 const ci=cases.findIndex(c=>c.id===scenario),pi=policies.findIndex(p=>p.id===policy);
 if(ci<0||pi<0||!Number.isInteger(year)||year<1||year>20)throw Error('Outside the Phase 24 study');
 const row=run.rows[ci][pi][year-1];
 return Object.fromEntries(fields.map((field,i)=>[field,row[i]]));
}
export function compare(scenario,policy,year){
 const reference=yearRow(scenario,'keep',year);
 const choice=yearRow(scenario,policy,year);
 const difference=choice.supply-reference.supply;
 return {reference,choice,difference,relativeSupply:difference/reference.supply,
  equalValue:reference.supply/choice.supply-1,neutralCapChange:difference/reference.supply,
  coverage:choice.demandXdrYear/choice.neutralXdrYear};
}
export function stress(scenario,policy,year,capChange,sellFraction){
 if(!Number.isFinite(capChange)||Math.abs(capChange)>1||!Number.isFinite(sellFraction)||sellFraction<0||sellFraction>1)
  throw Error('Invalid stress inputs');
 const {reference,choice}=compare(scenario,policy,year);
 return {relativeUnitValue:(1+capChange)*reference.supply/choice.supply-1,
   principalOffered:Math.round(choice.released*sellFraction)};
}
// Counts only incremental conversions funded by paying agents, with no
// substitution, inventory drawdown or increase in provider costs.
export function agentDemand(scenario,policy,year,monthlyXdr){
 if(!Number.isFinite(monthlyXdr)||monthlyXdr<1||monthlyXdr>10000)throw Error('Invalid monthly budget');
 const r=yearRow(scenario,policy,year);
 const gapXdr=Math.max(0,r.neutralXdrYear-r.demandXdrYear);
 return {gapXdr,agents:Math.ceil(gapXdr/(12*monthlyXdr))};
}
// With awards stopped immediately, only replacement issuance responds to
// a changed budget. The taper still earns rewards and cannot use this identity.
export function immediateBudget(scenario,year){
 const {difference}=compare(scenario,'end',year);
 const c=cases.find(x=>x.id===scenario);
 const rate=observations.stock.spot_xdr_10000[1]*c.xdrFactor/10000;
 return Math.round(c.budget-difference*rate/year);
}
// Input is an explicit policy alternative. A free-form rollout note must never
// be inferred to authorize changes to rewards or neuron locks.
export function reviewEconomics({scenario,policy,year,technical}){
 if(policy==='keep'||!horizons.includes(year))throw Error('Choose an exit policy and study horizon');
 const economics=compare(scenario,policy,year);
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 const all=cases.map(c=>compare(c.id,policy,year));
 const fewer=all.filter(x=>x.difference<0).length;
 const netDown=all.filter(x=>x.choice.netYear<0).length;
 const path=Array.from({length:20},(_,i)=>compare(scenario,policy,i+1));
 const firstLower=path.findIndex(x=>x.difference<0)+1;
 const firstNetBurn=path.findIndex(x=>x.choice.netYear<0)+1;
 const blockers=['independent tests of the replacement governance and recovery process',
   'operating costs','redemption behavior','market liquidity','voter participation'];
 if(policy==='cash')blockers.push('funding for accelerated payouts');
 const call=prior?.call==='Hold'?'Hold':'Defer';
 return {prior,economics,fewer,netDown,firstLower,firstNetBurn,call,blockers,
   signal:economics.difference<0?'Less supply':economics.difference>0?'More supply':'Same supply',
   robust:fewer===cases.length||all.every(x=>x.difference>0)};
}
