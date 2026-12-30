import {history as earlier} from '../simulation/history.mjs';
import {history as controls} from '../veto/history.mjs';
import {decide} from './model.mjs';
export function evidence(r){
 const tests=[Number(r.action==='Regression'),...[r.lab,r.adaptive,r.stateful,r.council].map(t=>t?Number(!!(t.flags||t.control)):2)];
 return {start:r.input.start,target:r.bp,control:r.rules,guard:r.input.guard,risks:[...r.input.risks,r.prob[5]],tests};
}
export const history=earlier.map((r,i)=>{
 const baseline=controls[i],input=evidence(r),omit=Number(r.id)%8;
 if(r.id!==baseline.id)throw Error('Different historical action');
 const plan=decide(input,omit);
 const alternatives=Array.from({length:8},(_,i)=>decide(input,i).call);
 return {...baseline,input,plan,omit,alternatives,revealed:null,committed:null};
});
