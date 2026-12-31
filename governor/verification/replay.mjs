// An independent, monthly reconstruction using the Phase 27 sales engine and
// Phase 28 resource prices. The browser makes no live economic assumptions.
import design from './design.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {simulate as acquire,cut,months,target,usd} from '../growth/replay.mjs';
import {fit,design as economics} from '../optimizer/replay.mjs';
import {quote,envelope,seconds,resources} from '../products/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
export {design,usd,cut,months,resources,target};
export const {goal,price,book,feeUsd,cases,fields,pickFields}=design;
const f=fit(),world=economics.worlds[2],start=f.nonfee*world[2],other=f.nonfee-start;
const named=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
const whole=x=>Math.sign(x)*Math.floor(Math.abs(x)+0.5);
const round=x=>whole(whole(x*1e5)/1e5);
export const services=design.services.map(row=>named(design.units,row));
export const plans=[];
function add(i,j,n){
 const seats=services.map((_,k)=>k===i?n:k===j?goal-n:0);
 for(const fee of feeUsd)for(const [k,investment] of economics.investment.entries())
  plans.push({id:plans.length+1,seats,fee,investment,saving:economics.savings[k]});
}
for(let i=0;i<6;i++)add(i,i,goal);
for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=1;k<4;k++)add(i,j,goal*k/4);
export const size=304+8*cases.length*(plans.length*fields.length+pickFields.length);
export function rowAt(study,w,id){
 if(!Number.isInteger(w)||!cases[w]||!Number.isInteger(id)||!plans[id-1])throw Error('Invalid selection');
 return named(fields,study.rows[w][id-1]);
}
export function accept(x){
 if(!Array.isArray(x)||x.length<7||x.slice(0,7).some(n=>!Number.isInteger(n)||n<0||n>2147483647))return false;
 const [kind,time,module,approved,a,b,c]=x;
 if(time<100||time>105||module!==29||approved!==1)return false;
 const nums=[a,b,c].sort((l,r)=>l-r);
 return [a>0&&b>=a&&c===1,a>0&&b===0&&c===0,
  nums[0]>0&&nums.slice(1).some((v,i)=>100*(v-nums[i])<=nums[i]),
  a>0&&b>0&&a*b===c,a>0&&a===b&&b===c,[a,b,c].every(v=>v===200)][kind]===true;
}
export function decisions(){
 return design.fixtures.map(x=>{
  const result=+accept(x);
  if(result!==x[7])throw Error('Verification example failed');
  return result;
 });
}
export function offer(a,params={},fee=0){
 const {labor=1,prevention=1,fresh=1}=params;
 const q=quote({...a,alternativeUsd:a.altUsd});
 // Use base rates throughout. Phase 28 also displayed a 10% premium.
 const compute=q.cycles*usd/1e12;
 const risk=a.incidents*a.residualLoss;
 const saved=risk*a.efficacy*prevention;
 const friction=a.quantity*a.falseRate*a.reviewCost;
 const time=a.minutes*labor*design.minute;
 const value=a.altUsd+time+saved-friction;
 const needed=Math.max(0,design.buyer-a.altUsd-time+friction);
 const supplier=price-compute-a.outsideUsd-fee;
 return {name:a.name,load:q.load,calls:q.calls/seconds,compute,conversion:compute*fresh,fee,
  risk,saved,friction,time,value,needed,neededIncidents:needed/(a.residualLoss*a.efficacy),
  maxFee:price-compute-a.outsideUsd-design.margin,contribution:supplier,
  buyer:value>=design.buyer,vendor:supplier>=design.margin,ok:value>=design.buyer&&supplier>=design.margin};
}
export function prepare(w=0,changes={}){
 if(!Number.isInteger(w)||!cases[w])throw Error('Invalid case');
 for(const [k,v] of Object.entries(changes)){
  const max={prevention:2,labor:2,fresh:1,shared:1,fx:5,reserve:1,wins:2}[k];
  if(typeof max!=='number'||!Number.isFinite(v)||v<0||v>max||(k==='fx'&&v<.5)||(k==='reserve'&&!Number.isInteger(v)))throw Error('Invalid setting');
 }
 const params={...named(design.dimensions,cases[w]),...changes};
 const {history}=acquire(design.growthPlan,0,{closeFactor:params.wins},true,params.reserve?book:goal);
 const slots=history.map(h=>({available:Math.min(goal,h.active),pool:h.active,
  program:(h.support+h.marketing)/usd,marketing:h.marketing,support:h.support}));
 return {params,w,slots,limits:envelope()};
}
export function evaluate(id,ctx,detail=true,feeOverride=null){
 if(!Number.isInteger(id)||!plans[id-1])throw Error('Invalid plan');
 const {params,w,slots,limits}=ctx,base=plans[id-1],fee=feeOverride??base.fee;
 if(!Number.isFinite(fee)||fee<0||fee>price)throw Error('Invalid settlement charge');
 const plan={...base,fee},quotes=services.map(s=>offer(s,params,fee));
 const lines=quotes.filter((_,i)=>plan.seats[i]>0);
 const average=fn=>quotes.reduce((acc,q,i)=>acc+plan.seats[i]/goal*fn(q),0);
 const mask=key=>quotes.reduce((v,q,i)=>plan.seats[i]&&q[key]?v|(1<<i):v,0);
 const valid=average(q=>+q.ok),unit=average(q=>q.ok?q.compute:0)/usd;
 const load=limits.map((_,i)=>goal*average(q=>q.load[i])),pressure=load.map((v,i)=>v/limits[i]);
 const peak=Math.max(...pressure),calls=goal*average(q=>q.calls);
 const result={buyerMask:mask('buyer'),vendorMask:mask('vendor'),validSlots:round(valid*goal),
  minValueCents:round(100*Math.min(...lines.map(q=>q.value))),computeCents:round(100*average(q=>q.compute)),
  freshCents:round(100*average(q=>q.conversion)),marginCents:round(100*average(q=>q.contribution)),
  peakPpm:round(peak*1e6),tightest:pressure.indexOf(peak),callsSec:round(calls),scale:+(peak<=1)};
 const history=[],years=[];
 let supply=f.supply,maturity=f.legacy,control,unpaid,earned=0;
 let useIndex=0,liquid=0,former=0,weakest=Infinity,low=Infinity,deficit=0,highest=-Infinity,coverage=Infinity;
 let match=true,retained=true;
 for(let y=-3;y<=20;y++){
  const post=y>0,rate=f.spot*(post?params.fx:1);
  const organic=start*(1+world[1])**(y+3),use=organic*(post?1-world[8]:1);
  const opening=supply,awardStart=earned;
  let annualPaid=0,annualControl=0,surplus=0;
  for(let j=1;j<=12;j++){
   const t=cut+(y-1)*12+j,h=slots[t-1],active=h.available*valid;
   const work=h.available*unit,convert=work*params.fresh,settlement=fee*active/usd;
   const budget=h.program+(post?world[9]/12:0)+(t===cut+1?plan.investment:0);
   const providers=f.provider*(1-(y>1?plan.saving*world[6]:0))+world[7]*(Math.max(0,use-start)+work);
   const redeemed=maturity*f.redemption,awards=post?0:supply*f.awardRate;
   const minted=redeemed+(t===1?f.pending:0)+providers/(t===1?f.lag:rate)+budget/rate;
   const burned=f.fee+(other+use+convert+settlement)/rate;
   supply+=minted-burned;maturity+=awards-redeemed;
   if(t>=36&&active+1e-6<(t<cut?target:goal))retained=false;
   if(t===36)result.active36=round(active);
   if(t===cut){result.active48=round(active);control=supply;unpaid=maturity}
   if(post){
    low=Math.min(low,active);
    const common=params.shared;
    const nodes=f.provider+world[7]*(Math.max(0,organic-start)+work*common);
    const paidOut=unpaid*f.redemption,reward=control*f.awardRate;
    control+=paidOut+(nodes-other-organic-(convert+settlement)*common)/rate-f.fee;
    unpaid+=reward-paidOut;earned+=reward;
    annualPaid+=use+convert;annualControl+=organic+convert*common;
    surplus+=convert+settlement-work*world[7]-budget;
   }
   if(t===months)Object.assign(result,{endActive:round(active),grossUsd:round(active*price*12),
    freshUsd:round(12*convert*usd),serviceBurnUsd:round(12*fee*active)});
   if(!(supply>0&&maturity>=0&&(!post||control>0)))throw Error('Outside supply domain');
   if(detail)history.push({month:t,pool:h.pool,active,bill:price*active,compute:work*usd,fresh:convert*usd,
    feeBurn:active*fee,marketing:h.marketing,support:h.support,rate,providers,budget,awards,redeemed,minted,burned,
    supply,maturity,control:post?control:null});
  }
  if(!post)continue;
  const net=supply-opening,awards=earned-awardStart;
  deficit=Math.max(deficit,(net+1)*rate*usd);
  highest=Math.max(highest,net);coverage=Math.min(coverage,surplus);
  if(surplus/rate+1e-6<awards)match=false;
  const factor=1/(1+economics.discount)**y;
  useIndex+=annualPaid*factor/(supply+maturity);
  const b=annualControl*factor/(control+unpaid);
  liquid+=b;former+=b*(1+earned/f.locked);
  weakest=Math.min(weakest,useIndex/Math.max(liquid,former));
  if(economics.horizons.includes(y))result['net'+y+'Icp']=round(net);
  if(detail)years.push({year:y,net,supply,maturity,control,awards,rate,surplus,annualPaid,annualControl,useIndex,liquid,former});
 }
 Object.assign(result,{lowAfter:round(low),close20Icp:round(supply),maxNetIcp:round(highest),minCoverXdr:round(coverage),
  valueNano:whole(useIndex*1e9),liquidPpm:round(useIndex*1e6/liquid),formerPpm:round(useIndex*1e6/former),
  minParityPpm:round(weakest*1e6),retained:+retained,funded:+(coverage>=-1e-6),deflation:+(highest<=-1+1e-6),
  parity:+(weakest>=1),awardMatch:+match,annualGapUsd:round(deficit)});
 result.eligible=+(valid===1&&result.scale&&result.retained&&result.funded&&result.deflation&&result.parity);
 return {w,id,params,plan,quotes,result,history,years,load,limits,pressure,calls};
}
export const simulate=(id,w=0,changes={},fee=null)=>evaluate(id,prepare(w,changes),true,fee);
export function choose(rows){
 const all=rows.map((x,i)=>({r:named(fields,x),p:plans[i]}));
 const ok=all.filter(x=>x.r.eligible).sort((a,b)=>b.r.valueNano-a.r.valueNano||a.p.fee-b.p.fee||
   a.p.investment-b.p.investment||a.p.id-b.p.id);
 const base=ok.filter(x=>x.p.fee===0),hyp=ok.filter(x=>x.p.fee>0);
 const mix=hyp.find(x=>Math.max(...x.p.seats)<goal);
 return [base[0]?.p.id??-1,base.length,hyp[0]?.p.id??-1,hyp.length,mix?.p.id??-1,
  all.filter(x=>x.r.validSlots===goal).length,...['retained','deflation','parity'].map(k=>all.filter(x=>x.r[k]).length),
  ok.filter(x=>x.r.awardMatch).length];
}
export function grid(ctx){
 return plans.map(p=>{
  const {result:r}=evaluate(p.id,ctx,false);
  return fields.map(k=>r[k]);
 });
}
export function replay(){
 const rows=cases.map((_,w)=>grid(prepare(w)));
 return {decisions:decisions(),rows,picks:rows.map(choose)};
}
export function pack({decisions,rows,picks}){
 const out=new Uint8Array(size),v=new DataView(out.buffer);
 out.set(bytes(manifest.pins));if(decisions.length!==48||decisions.some(x=>x!==0&&x!==1))throw Error("Invalid decisions");
 out.set(decisions,256);let cursor=304;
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
 if(await digest(pack(study))!==manifest.sha)throw Error('Phase 29 replay differs from Training Lab');
 return true;
}
