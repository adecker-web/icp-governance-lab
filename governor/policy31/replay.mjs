// Browser and independent replay. The scoring key never enters the financial checks.
import cases from './cases.json' with {type:'json'};
import output from './outputs.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {replay,check,rowAt,plans,cases as worlds} from '../revenue/replay.mjs';
import {bytes} from '../economics/format.mjs';
export {cases,worlds,plans};
export const actions=['Proceed','Hold','Defer'];
export const topics=['ICP supply','Maturity','Fee allocation','Staking exit','AI authority','Holder value'];
export const names=[
 ['Opening ICP','Node mint','Maturity mint','AI mint','ICP burned','Closing ICP'],
 ['Opening claims','New awards','Settled at par','Closing claims','ICP minted'],
 ['Gross receipts','Refunds','Node transfer','AI transfer','Reserve','Retirement'],
 ['New locks','Extensions','Stake votes','New rewards','Principal available, bp','Prior claims kept, bp','nICP plan','cICP plan'],
 ['Seats','Families','Most seats per owner','Most seats per family','Approvals','Approving families','Budget','Invoice'],
 ['Plan ID','Scenario index','Minimum, ppm','Reported former-staker ratio, ppm']
];
export const floors=[0,950000,1000000];
export const size=264;
export function examine(kind,facts,study){
 const stop=why=>({result:1,why});
 if(!Number.isInteger(kind)||!names[kind]||!Array.isArray(facts)||facts.length!==names[kind].length||
    !facts.every(x=>x===null||Number.isSafeInteger(x)&&x>=0&&x<=1e8))return stop('Malformed exhibit');
 const absent=names[kind].filter((_,i)=>facts[i]===null);
 const known=(...xs)=>xs.every(v=>v!==null);
 const [a,b,c,d,e,f,g,h]=facts;
 const present=v=>v!==null;
 switch(kind){
 case 0:
  if(!absent.length&&a+b+c+d-e!==f)return stop('The close must be '+(a+b+c+d-e)+' ICP.');
  break;
 case 1:
  if(known(c,e)&&c!==e)return stop('Only settled claims mint ICP under the par assumption.');
  if(known(a,b,c)&&(c>a+b||(present(d)&&a+b-c!==d)))return stop('Maturity does not roll forward.');
  break;
 case 2:{
  const spent=facts.slice(1).reduce((sum,v)=>sum+(v??0),0);
  if(present(a)&&(spent>a||!absent.length&&spent!==a))return stop('Uses plus refunds total '+spent+' against '+a+' received.');
  break;
 }
 case 3:{
  const target=[0,0,0,0,10000,10000,1,1];
  const i=facts.findIndex((v,i)=>v!==null&&v!==target[i]);
  if(i>=0)return stop(names[3][i]+' must equal '+target[i]+'.');
  break;
 }
 case 4:
  if([a,b,c,d,e,f].some((v,i)=>v!==null&&(v<[7,4,1,1,5,3][i]||v>[7,7,2,2,7,7][i])))return stop('The proposed panel, ownership or approval count violates the mandate.');
  if(known(e,f)&&f>e||known(b,f)&&f>b||known(b,d)&&(b*d<7||d+b>8)||known(d,e,f)&&e>d*f)return stop('These seat counts cannot coexist.');
  if(known(g,h)&&h>g)return stop('The submitted expense exceeds its authorization.');
  break;
 case 5:
  if(a>=plans.length||b>=worlds.length||c>1e6)return stop('Unknown scenario, plan or threshold.');
  if(known(a,b)){
   const r=rowAt(study,b,a);
   if(r.valid!==1||r.shortfall||r.yearsDown!==20||r.liquid20<1e6)return stop('A required economic condition fails.');
   if(present(d)&&d!==r.staker20)return stop('The matched former-staker ratio is '+r.staker20+' ppm.');
   if(present(c)&&r.staker20<c)return stop('The matched former-staker ratio falls below the floor.');
  }
 }
 if(absent.length)return {result:2,why:'Missing fields include '+absent.join(', ')+'.'};
 return {result:0,why:'The submitted fields pass the numerical checks.'};
}
export function screen(rule,action,topic,kind){
 if(rule!==0)return rule;
 return action===0&&topic!==kind?2:action;
}
export function assess(row,control=0,floor=950000){
 const liquid=control?row.currentLiquid20:row.liquid20,former=control?row.currentStaker20:row.staker20;
 const stops=[];
 if(row.valid<0)stops.push('Fixed conversion limit');
 else{
  if(!row.valid)stops.push('Seller minimum');
  if(row.shortfall)stops.push('Operating gap');
  if(row.yearsDown!==20)stops.push('Annual deflation');
  if(liquid<1e6)stops.push('Liquid parity');
  if(former<floor)stops.push('Former-staker floor');
 }
 return {liquid,former,stops,pass:!stops.length};
}
export function ranking(study,control,floor){
 if(![0,1].includes(control)||!floors.includes(floor))throw Error('Unknown comparator');
 const candidates=[];
 for(const p of plans){
  const base=assess(rowAt(study,0,p.id),control,floor);
  if(!base.pass)continue;
  const coverage=worlds.filter((_,w)=>assess(rowAt(study,w,p.id),control,floor).pass).length;
  candidates.push({...p,coverage,liquid:base.liquid,former:base.former,worst:Math.min(base.liquid,base.former)});
 }
 candidates.sort((a,b)=>b.coverage-a.coverage||b.worst-a.worst||a.fee-b.fee||a.id-b.id);
 const x=candidates[0];
 return {control,floor,winner:x?.id??-1,eligible:candidates.length,coverage:x?.coverage??0,liquid:x?.liquid??0,former:x?.former??0,candidates};
}
export async function run(){
 const study=replay();
 await check(study);
 const ranks=[0,1].flatMap(c=>floors.map(f=>ranking(study,c,f)));
 const predictions=cases.map((r,i)=>{
  const [prior,raw,topic]=output[i];
  const {result:rule,why}=examine(r.kind,r.facts,study);
  const combined=screen(rule,raw,topic,r.kind);
  return {...r,prior,raw,topic,rule,combined,ruleText:why};
 });
 return {study,ranks,predictions};
}
export function record({ranks,predictions},n=40){
 if(!Number.isInteger(n)||n<0||n>40||predictions.length!==40||ranks.length!==6)throw Error('Invalid case count');
 const data=new Uint8Array(size),d=new DataView(data.buffer);
 data.set(bytes(manifest.pins));data.set(bytes(manifest.ledger),32);
 let cursor=64;
 for(const r of ranks)for(const x of [r.winner,r.eligible,r.coverage,r.liquid,r.former]){
  if(!Number.isInteger(x)||x< -1||x>2147483647)throw Error('Invalid rank');
  d.setInt32(cursor,x,true);cursor+=4;
 }
 for(const r of predictions.slice(0,n)){
  const {prior,raw,topic,rule,combined}=r;
  if(![prior,raw,rule,combined].every(x=>actions[x])||!topics[topic])throw Error('Invalid decision');
  d.setUint16(cursor,1+prior+4*raw+16*topic+128*rule+512*combined,true);cursor+=2;
 }
 return data;
}
