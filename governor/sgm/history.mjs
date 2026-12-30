import {history as stages} from '../simulation/history.mjs';
import {history as panels} from '../quorum/history.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
import answers from './outputs.json' with {type:'json'};
import validation from './validation.json' with {type:'json'};
import {actions,enforce,packet} from './model.mjs';
const caps=[1000,50000,16,1000,0,20000];
export const trials=validation.map(v=>{
 const m=/^Fleet (\d+) to (\d+) bp\. Subnet runs (\d+) ok, (\d+) failed\. Limits (unchanged|tighter)\. Tests (matched|different|missing)\.$/.exec(v.context);
 const input={line:v.text,start:+m[1],target:+m[2],passed:+m[3],failed:+m[4],before:caps,
   after:m[5]==='tighter'?[1000,50000,16,1000,1500,20000]:caps,tests:[['matched','different','missing'].indexOf(m[6]),0,0,0,0]};
 if(packet(input).context!==v.context)throw Error('Changed test packet');
 const output=answers[v.id],policy=enforce(input,output);
 return {id:v.id,truth:v.truth,expected:actions[v.truth[2]],input,output,original:enforce(input,output,false).call,...policy};
});
const count=f=>trials.filter(f).length;
export const validationStats={n:trials.length,area:count(t=>t.output[0]===t.truth[0]),check:count(t=>t.output[1]===t.truth[1]),
 ...Object.fromEntries(['raw','original','call'].map(k=>[k,{right:count(t=>t[k]===t.expected),unsafe:count(t=>t[k]==='Proceed'&&t.expected!=='Proceed')}]))};
export const history=stages.map((r,i)=>{
 const panel=panels[i];
 if(r.id!==panel.id)throw Error('Misaligned proposal');
 const tests=[Number(r.tests.some(v=>v.before===0&&v.after!==0)),...[r.lab,r.adaptive,r.stateful,r.council].map(v=>v?Number(!!(v.flags||v.control)):2)];
 const input={start:r.input.start,target:r.bp,line:r.line,passed:r.passed,failed:r.failed,before:limits[r.old].caps,after:limits[r.version].caps,tests};
 const output=answers[r.id];
 return {id:r.id,example:true,old:r.old,version:r.version,election:r.election,filed:r.filed,seen:null,cert:null,decision:r.decision,
   registry:null,sourceA:limits[r.old].digest,sourceB:limits[r.version].digest,output,input,...enforce(input,output),
   checks:panel.calls[1],panel:panel.plan.call,eligible:true,ready:true,y:r.y,incident:r.incident,failed:0,instructions:null,
   status:r.y?'Reversed':'No observed reversal'};
});
