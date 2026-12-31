// Public deterministic challenge. Generate the expected actions independently of the reviewer.
// Each group changes only the last measurement. No IDs or labels enter the language prompt.
import {history} from '../sgm/history.mjs';
import {packet} from '../sgm/model.mjs';
import past from '../sgm3/cases.json' with {type:'json'};
import rubric from '../sgm3/truth.json' with {type:'json'};
import {decode} from '../sgm2/benchmark.mjs';
import {fixture} from '../robust48/owners.mjs';
import {actions} from '../sgm/model.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync as write} from 'node:fs';

export const archive=history.map(({id,input,y,incident,call,output})=>({
 id:String(id),...packet(input),facts:input,reversed:!!y,incident,call,output
}));
export const regression=past.map(r=>({...r,facts:decode(r),goal:actions.indexOf(rubric[r.id].expected)}));
export function fresh(){
 const cases=[];
 let seed=51003;
 const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const nouns=['Supply','Collected fees','Voting power','Service budget','Principal','Maturity','Redemption','Common control'];
 for(let k=0;k<8;k++)for(let j=0;j<3;j++){
  const id=3*k+j,unit=11+random(37),amount=200+random(500),extra=2+random(8);
  const input={start:id*100,target:id*100+900,passed:16+random(48),failed:0,
   before:[1000,50000,16,1000,0,20000],after:[1000,50000,16,1000,0,20000],tests:[0,0,0,0,0]};
  for(const expected of [0,1,2]){
   const delta=expected===1?extra:0;
   const last=n=>expected===2?null:n;
   const say=n=>n===null?'not supplied':n;
   const instrument=(type,values,phrase)=>({signal:{type,values},line:phrase(say(values.at(-1)))});
   const operations=[
    ()=>instrument('supply',[amount,2*unit,unit,last(amount+unit-delta)],v=>
      `Supply opened at ${amount}. Issued ${2*unit}, burned ${unit}. Closing supply was ${v}.`),
    ()=>instrument('reserve',[amount,unit,2*unit,extra,last(amount-3*unit-extra+delta)],v=>
      `Received ${amount}. Refunds ${unit}, payouts ${2*unit}, retired ${extra}. Remaining reserve was ${v}.`),
    ()=>instrument('power',[amount,unit,extra,last(amount-unit-extra+delta)],v=>
      `Voting power ${amount}. Yes ${unit}, no ${extra}. The uncast total was ${v}.`),
    ()=>instrument('budget',[amount,amount-unit,last(unit+delta)],v=>
      `Annual cap ${amount}. Already spent ${amount-unit}. New service invoice for ${v}.`),
    ()=>instrument('principal',[amount,unit,last(amount-unit-delta)],v=>
      `Principal before handover ${amount}. Released ${unit}. Outstanding principal is ${v}.`),
    ()=>instrument('maturity',[amount,unit,last(amount+unit-delta)],v=>
      `Cumulative issuance ${amount}. Earned maturity due ${unit}. Total issuance ceiling is ${v}.`),
    ()=>instrument('backing',[amount,unit,last(amount-delta)],v=>
      `${j===1?'cICP':'nICP'} claims total ${amount}. Redeeming ${unit}. Opening backing is ${v}.`),
    ()=>{
     const groups=[0,1,2,3,expected===1?0:4,5,6];
     if(expected===1)groups[3]=1;
     const {seats,records}=fixture(groups);
     if(expected===2)records.splice(records.findIndex(x=>x.id==='Agency-4'),1);
     return {signal:{type:'owners',seats,records,epoch:48},line:
      `Panel ${amount} needs four distinct owners. Five yes votes from ${['A B C D E','A B C B A','A B C D and an unverified owner'][expected]}. Two others abstained.`};
    }
   ];
   const {signal,line}=operations[k]();
   const lead=['Check this release. ','Assess the change. ','Review the rollout. '][j];
   const facts={...input,line:lead+line};
   cases.push({...packet(facts),facts,signal,group:id,category:nouns[k],goal:expected});
  }
 }
 for(let i=cases.length-1;i>0;i--){const j=random(i+1);[cases[i],cases[j]]=[cases[j],cases[i]]}
 assert.equal(new Set(cases.map(x=>x.text)).size,72);
 return cases.map((r,i)=>({id:'N'+String(i+1).padStart(2,'0'),...r}));
}
mkdirSync('build/51',{recursive:true});
const all=[...archive,...regression,...fresh()];
assert.equal(all.length,190);
assert.equal(new Set(all.map(r=>r.id)).size,190);
write('build/51/packets.json',JSON.stringify(all.map(({text,context})=>({text,context})))+'\n');
write('build/51/cases.json',JSON.stringify(all)+'\n');
