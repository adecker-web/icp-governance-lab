// Independent replay in the browser. Monthly balances use ICP, operating budgets use USD.
import design from './design.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {fit} from '../optimizer/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
export {design};
export const {products,cases,routes,fields,pickFields,usd,goal,price,months}=design;
export const opening=fit();
const whole=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
const round=x=>whole(whole(x*1e5)/1e5);
const ppm=x=>round(x*1e6);
const named=(keys,row)=>Object.fromEntries(keys.map((k,i)=>[k,row[i]]));
export const plans=Array.from({length:products.length*routes.length*(1+design.feeMax)},(_,id)=>
 ({id,product:Math.floor(id/164),fee:(id>>1)%82,route:id%2}));
export const size=288+8*cases.length*(plans.length*fields.length+pickFields.length);
export function rowAt(study,w,id){
 if(!Number.isInteger(w)||!cases[w]||!Number.isInteger(id)||!plans[id])throw Error('Invalid selection');
 return {...plans[id],...named(fields,study.rows[w][id])};
}
export const choices=(study,w)=>named(pickFields,study.picks[w]);
export function monthly(w,plan){
 const [,n,fx,provider,ai,fresh,speed,support,paid]=cases[w];
 const [,,cycles,external]=products[plan.product];
 const gross=n*price,net=gross*paid,compute=n*cycles,outside=n*external,overhead=n*support;
 const captured=n*plan.fee*paid,margin=net-compute-outside-overhead-captured;
 const valid=n>0?margin>=n*design.margin-1e-6:plan.id===0;
 const nodeCost=provider*(opening.provider*usd+design.increment*compute),aiCost=ai*usd/12;
 const paidNode=Math.min(nodeCost,captured),paidAI=Math.min(aiCost,captured-paidNode);
 const surplus=captured-paidNode-paidAI,reserve=plan.route?0:surplus,retired=surplus-reserve;
 const shortfall=(nodeCost-paidNode)+(aiCost-paidAI);
 return {n,valid,x:opening.spot*fx,redemption:opening.redemption*speed,gross,net,compute,outside,overhead,
  margin,captured,nodeCost,aiCost,paidNode,paidAI,reserve,retired,shortfall,fresh:compute*fresh};
}
function simulate(w,plan,history){
 const m=monthly(w,plan),f=opening;
 const organic=f.nonfee/m.x+f.fee;
 const flow=organic+(m.fresh+m.retired)/(m.x*usd);
 const refFlow=organic+(m.fresh+(plan.route?m.captured-m.paidNode:0))/(m.x*usd);
 const baseFlow=organic+m.fresh/(m.x*usd);
 const gov=(m.aiCost-m.paidAI)/(usd*m.x);
 let old=f.legacy,exit=f.supply,stake=exit,current=exit;
 let unpaid=0,currentUnpaid=0,earned=0,currentEarned=0;
 let old1=0,node1=0,redeemed1=0,awards1,stakeNet1,exitNet1;
 let crossover=0,worst=-Infinity,yearsDown=0,last=exit;
 const liquid=[];
 for(let t=1;t<=months;t++){
  const legacy=old*m.redemption,prior=legacy+(t===1?f.pending:0),nodeRate=usd*(t===1?f.lag:m.x);
  const node=(m.nodeCost-m.paidNode)/nodeRate;
  const award=stake*f.awardRate,baseAward=current*f.awardRate;
  const mint=unpaid*m.redemption,baseMint=currentUnpaid*m.redemption;
  old-=legacy;unpaid+=award-mint;currentUnpaid+=baseAward-baseMint;
  earned+=award;currentEarned+=baseAward;
  exit+=prior+node+gov-flow;
  stake+=prior+node-refFlow+mint;
  current+=prior+m.nodeCost/nodeRate-baseFlow+baseMint;
  if(exit<=0||stake<=f.locked||current<=f.locked)return fields.map((_,i)=>i?0:-1);
  if(!crossover&&exit<stake-1e-6)crossover=t;
  if(t<=12){old1+=prior;node1+=node;redeemed1+=mint;}
  if(t===12){awards1=earned;stakeNet1=stake-f.supply;exitNet1=exit-f.supply;}
  if(t%12===0){
   worst=Math.max(worst,exit-last);
   if(exit-last< -1e-6)yearsDown++;
   if(history)history.push({year:t/12,exit,stake,current,earned,unpaid,old,change:exit-last,matchedClaims:stake+unpaid+old,exitClaims:exit+old});
   last=exit;
   if([12,60,120,240].includes(t))liquid.push(ppm((stake+unpaid+old)/(exit+old)));
  }
 }
 const share=(stake+unpaid+old)/(exit+old),base=(current+currentUnpaid+old)/(exit+old);
 return [Number(m.valid),...fields.slice(1,16).map(k=>round(m[k]*12)),
  ...[old1,node1,12*gov,12*flow,awards1,redeemed1,stakeNet1,exitNet1,crossover,worst,yearsDown,exit,stake,unpaid,old].map(round),
  ...liquid,ppm(share/(1+earned/f.locked)),ppm(base),ppm(base/(1+currentEarned/f.locked)),ppm(stake/exit)];
}
export function annual(w,id){
 const history=[],v=simulate(w,plans[id],history);
 return v[0]<0?[]:history;
}
function select(rows){
 const eligible=plans.filter(p=>rows[p.id][0]===1);
 const funded=eligible.filter(p=>rows[p.id][14]===0);
 const down=funded.filter(p=>rows[p.id][26]===20);
 const supply=(a,b)=>rows[a.id][27]-rows[b.id][27];
 const low=(a,b)=>a.fee-b.fee||supply(a,b);
 const best=(a,b)=>supply(a,b)||a.fee-b.fee;
 const winner=(xs,cmp)=>xs.toSorted(cmp)[0]?.id??-1;
 return [winner(funded,low),winner(down,low),winner(funded,best),winner(down,best),eligible.length,funded.length,down.length];
}
export function replay(){
 const rows=cases.map((_,w)=>plans.map(p=>simulate(w,p)));
 return {rows,picks:rows.map(select)};
}
// Independent secondary-market thought experiment. No effect on the ledger.
export function unlock(held,sold,buyers,fx=1){
 if(![held,sold,buyers].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||!(fx>0&&Number.isFinite(fx)))throw Error('Invalid fraction or rate');
 const sell=opening.locked*(1-held)*sold,buy=opening.locked*buyers;
 const balance=sell-buy;
 return {sell,buy,balance,usd:balance*opening.spot*usd*fx};
}
export function valuation(row,change=0){
 if(row.valid!==1||!Number.isFinite(change)||change<=-1)throw Error('Invalid sensitivity');
 const liquid=row.liquid20/1e6,staker=row.staker20/1e6;
 return {liquid:liquid*(1+change),staker:staker*(1+change),parity:1/staker-1,floor:.95/staker-1};
}
export function pack({rows,picks}){
 const out=new Uint8Array(size),v=new DataView(out.buffer);
 out.set(bytes(manifest.pins));
 let cursor=288;
 function append(values,n){
  if(values.length!==n)throw Error('Invalid field count');
  for(const x of values){
   if(!Number.isSafeInteger(x))throw Error('Invalid output');
   v.setBigInt64(cursor,BigInt(x),true);cursor+=8;
  }
 }
 for(const r of rows)for(const plan of r)append(plan,fields.length);
 for(const p of picks)append(p,pickFields.length);
 if(cursor!==size)throw Error('Incomplete study');
 return out;
}
export async function check(study){
 if(await digest(pack(study))!==manifest.sha)throw Error('Phase 30 replay differs from Training Lab');
 return true;
}
