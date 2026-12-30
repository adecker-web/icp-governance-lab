import {roles,models} from './train.mjs';
export {roles};
export const labels=['Registry ≥4%','Rollback ≥4%','Learner ≥4%','Probes ≥4%','Forecast spread ≥2 points','Increase ≥25 points','First stage','Control ≥2.75%'];
export const checks=['Regression','Differential tests','Adaptive tests','Stateful tests','Peer review'];
const positive=x=>Number.isSafeInteger(x)&&x>0;
const valid=(a,len,f)=>Array.isArray(a)&&a.length===len&&Array.from(a).every(f);
export function features(x){
 if(!x||!valid(x.risks,4,p=>positive(p)&&p<10000)||!positive(x.control)||x.control>=10000||
    !Number.isInteger(x.start)||x.start<0||!positive(x.target)||x.start>=x.target||x.target>10000||
    typeof x.guard!=='boolean'||!valid(x.tests,5,t=>[0,1,2].includes(t)))throw Error('Incomplete panel evidence');
 const a=x.risks.slice(0,3);
 return [...x.risks.map(p=>p>=400),Math.max(...a)-Math.min(...a)>=200,x.target-x.start>=2500,x.start===0,x.control>=275].map(Number);
}
// No reviewer takes any other panel member's vote as an input.
export function warning(k,v){
 const m=models[k];
 if(k<2)return v[k];
 const bits=m.slice(0,4).map(j=>v[j]);
 if(k<4){
   const side=bits[m[4]];
   return m[7+side*2+bits[m[5+side]]];
 }
 if(k<6){
   const score=(i,j)=>bits.reduce((p,b,z)=>p*(b?m[i+1+z]:m[i]+2-m[i+1+z]),m[i])*(m[j]+2)**4;
   return Number(score(9,4)>=score(4,9));
 }
 const ds=[];
 for(let i=4;i<m.length;i+=2)ds.push([bits.reduce((n,v,j)=>n+Number(v!==(m[i]>>j&1)),0),m[i],m[i+1]]);
 return Number(ds.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,3).reduce((n,t)=>n+t[2],0)>=2);
}
export function assess(seats,check,attested){
 if(!valid(seats,7,s=>s&&['model','family','operator','owner','host'].every(k=>positive(s[k]))&&typeof s.yes==='boolean')||
   ![0,1,2].includes(check)||typeof attested!=='boolean')throw Error('Invalid panel');
 const count=(xs,k)=>new Set(xs.map(x=>x[k])).size;
 const capped=k=>seats.every(x=>seats.filter(y=>y[k]===x[k]).length<=2);
 const yes=seats.filter(x=>x.yes),families=count(seats,'family'),support=count(yes,'family');
 const diverse=count(seats,'model')===7&&families>=4&&capped('family');
 const independent=count(seats,'operator')===7&&capped('owner')&&capped('host');
 const reason=check===2?'Missing evidence':check===1?'Safety stop':!diverse?'Invalid roster':
   yes.length<5?'Too few approvals':support<3?'Too few approving families':'Threshold met';
 const call=reason==='Threshold met'?'Proceed':'Hold';
 const strict=check?'Hold':!diverse||!independent||!attested?'Defer':call;
 return {approvals:yes.length,families,support,independent,reason,call,strict};
}
export function decide(x,omit){
 const v=features(x);
 if(!Number.isInteger(omit)||omit<0||omit>7)throw Error('Invalid draw');
 const members=roles.map((_,i)=>i).filter(k=>k!==omit);
 const seats=members.map(k=>({model:k+1,family:1+(k>>1),operator:1,owner:1,host:1,yes:!warning(k,v)}));
 const check=x.tests.includes(2)?2:x.tests.includes(1)||x.guard||x.control>=400?1:0;
 return {members,votes:seats.map(s=>s.yes),...assess(seats,check,false)};
}
export function explanations(x,k){
 const v=features(x),vote=warning(k,v),used=roles[k][2];
 const evidence=used.map(j=>(v[j]?'✓ ':'− ')+labels[j]);
 // Enumerate changes to the reviewer's private input vector only.
 for(let size=1;size<=used.length;size++)for(let mask=1;mask<2**used.length;mask++){
   const change=used.filter((_,j)=>mask>>j&1);
   if(change.length===size&&warning(k,v.map((bit,j)=>change.includes(j)?1-bit:bit))!==vote)
     return {evidence,change:change.map(j=>labels[j])};
 }
 return {evidence,change:[]};
}
