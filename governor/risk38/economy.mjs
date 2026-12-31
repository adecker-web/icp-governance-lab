// Each mask enumerates one subset of seven review positions. It never authorizes an action.
import design from './design.json' with {type:'json'};
import prior from '../demand37/summary.json' with {type:'json'};
import {f,spot} from '../demand37/economy.mjs';
export {f,spot,prior,design};
export const {worlds,audiences,directions}=design;
export const domains=design.fields.slice(0,6);
export const hurdle=prior.results[15].annual;
export const fullBid=Math.round(prior.results[0].unmatchedICP/f.locked*1e4);
export const missing=-999;
export const fields=['mask','seats','families','approves','blocks','operator','owner','host','controller','source','familiesLeft'];
export const tests=['Reproducible execution','Open independent challenge','Tested rollback and recovery','Independent pay, appointment and rules'];
export const claims=multiplier=>{
 if(!Number.isFinite(multiplier)||multiplier<0||multiplier>10)throw Error('Invalid maturity stress');
 let due=f.pending,old=f.legacy;
 for(let i=0;i<12;i++){const x=old*f.redemption*multiplier;due+=x;old-=x}
 return Math.ceil(due);
};
export const floor=claims(.8),center=claims(1),ceiling=claims(1.2);
export const params=w=>Object.fromEntries(design.fields.map((k,i)=>[k,w[i+1]]));
export const vector=v=>['Custom',...design.fields.map((k,i)=>v[k]??worlds[19][i+1])];
export function check(w){
 const v=params(w);
 if(w.length!==13||domains.some(k=>typeof v[k]!=='string'||!/^[0-6]{7}$/.test(v[k]))||
    w.slice(7).some(n=>!Number.isInteger(n))||v.checks<0||v.checks>15||v.cap< -1||v.cap>20000000)throw Error('Invalid panel or bounds');
 for(const [lo,hi,max] of [[v.bidLow,v.bidHigh,10000],[v.rateLow,v.rateHigh,500]]){
   if(lo===missing&&hi===missing)continue;
   if(lo>hi||lo< -500||hi>max)throw Error('Invalid evidence range');
 }
 return v;
}
export function count(ids,mask){
 let seen=0,total=0;
 for(let i=0;i<7;i++)if(mask&(1<<i)){
   const x=1<<Number(ids[i]);
   if(!(seen&x))total++;seen|=x;
 }
 return total;
}
export function maxGroup(ids){
 return Math.max(...Array.from(ids,id=>ids.split(id).length-1));
}
export const interval=(a,b,target)=>a===missing?3:a>=target?0:b<target?1:2;
export function scan(w,all=[]){
 const v=check(w);
 const distinct=count(v.operator,127)===7&&count(v.family,127)>=4&&domains.every(k=>maxGroup(v[k])<=2);
 const panel=distinct&&v.checks===15;
 const mint=v.cap===-1?3:v.cap>=ceiling?0:v.cap<floor?1:2;
 const menu=[+!panel,mint,interval(v.bidLow,v.bidHigh,fullBid),interval(v.rateLow,v.rateHigh,hurdle)];
 for(let mask=0;mask<128;mask++){
   const seats=count('0123456',mask),families=count(v.family,mask),familiesLeft=count(v.family,127-mask);
   const approves=+(seats>=5&&families>=3),blocks=+(7-seats<5||familiesLeft<3);
   const groups=Object.fromEntries(domains.filter(k=>k!=='family').map(k=>[k,count(v[k],mask)]));
   all.push({mask,seats,families,approves,blocks,...groups,familiesLeft});
 }
 return {menu,valid:+distinct,parity:+menu.every(x=>x===0)};
}
export function search(){
 const all=worlds.map(()=>[]);
 const grids=worlds.map((w,i)=>scan(w,all[i]));
 return {all,grids};
}
