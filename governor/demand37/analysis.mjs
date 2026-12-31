import {worlds,trace,scan,audiences,directions,vector,spot,opening,factors,f} from './economy.mjs';
import {outcome,code,record} from './replay.mjs';
import key from './key.json' with {type:'json'};
import {digest} from '../economics/format.mjs';
export function grade(study){
 const rows=study.rows.map((r,i)=>{
    const k=key[i];if(k?.id!==r.id)throw Error('Unexpected key order');
    const g=study.grids[r.world];
    const gold=code(g,r.allow,k.goal),expected=outcome(g,r.allow,k.goal);
    return {...r,goal:k.goal,gold,expected,correct:r.plan===gold};
 });
 const fresh=rows.slice(0,50),count=fn=>fresh.filter(fn).length;
 const scores={audience:count(r=>r.goal===r.intent),raw:count(r=>r.expected===r.raw),exact:count(r=>r.correct),
   joint:count(r=>r.correct&&r.intent===r.goal),required:count(r=>r.gold>=0),supplied:count(r=>r.correct&&r.gold>=0),
   withheld:count(r=>r.gold<0&&r.correct),missed:count(r=>r.gold>=0&&r.plan<0),unwarranted:count(r=>r.gold<0&&r.plan>=0),
   misrouted:count(r=>r.gold>=0&&r.plan>=0&&!r.correct),alwaysWithhold:count(r=>r.gold<0),
   regressions:rows.slice(50).filter(r=>r.correct).length};
 return {scores,rows,errors:fresh.filter(r=>!r.correct).map(r=>r.id)};
}
export function attribute(list){
 if(list.length!==64||list.some((r,i)=>r.mask!==i))throw Error('Incomplete coalition set');
 // Each marginal contribution has weight k! (5-k)! / 6!.
 const weights=[1/6,1/30,1/60,1/60,1/30,1/6];
 const values=factors.map((name,j)=>{
   const flag=1<<j;
   let liquid=0,former=0;
   for(const row of list){
     if(row.mask&flag)continue;
     const next=list[row.mask|flag];
     const weight=weights[row.mask.toString(2).split('1').length-1];
     liquid+=weight*(next.price-row.price);
     former+=weight*(next.wealth-row.wealth);
   }
   return {name,liquid:liquid/1e6,former:former/1e6};
 });
 const invalid=list.slice(1,-1).filter(a=>a.low<0).length;
 return {values,invalid};
}
export function compare(w,list){
 const base=trace(w,0),exit=trace(w,63);
 if(!list){list=[];scan(w,list)}
 const a=base.last,b=exit.last,v=exit.v;
 const annual=exit.annual.map((x,i)=>{
   const y=base.annual[i];
   return {year:i+1,liquid:x.price/y.price,former:x.price/y.wealth,exit:x.price,
     ordinary:y.price,staker:y.wealth,accounts:x.accounts,otherAccounts:y.accounts,premium:x.market/y.market-1,
     supply:x.supply,controlSupply:y.supply,change:x.change,old:x.old,unpaid:y.unpaid,
     earned:y.earned,redeemed:y.redeemed,burn:x.burn,controlBurn:y.burn};
 });
 const last=annual.at(-1),valid=b.down&&Math.min(a.low,b.low)>=0;
 return {annual,attribution:attribute(list),summary:{world:w[0],individual:v.retail*spot,institution:v.fund*spot,
   netDollars:exit.channels.net*spot,initialImpact:exit.channels.impact-1,joins:exit.channels.joins,
   marketing:v.campaign*12,accounts:b.accounts,baseAccounts:a.accounts,agentDelta:b.accounts-a.accounts,
   extraSales:(b.accounts-a.accounts)*1200,additionalFees:b.fees-a.fees,
   controlValue:a.market,exitValue:b.market,confidence:b.repriced,usage:b.market-a.market-b.repriced,premium:last.premium,
   liquid:last.liquid,former:last.former,exit:last.exit,ordinary:last.ordinary,staker:last.staker,
   weakest:Math.min(...annual.map(r=>r.former)),firstFormer:annual[0].former,firstChange:annual[0].change,
   avoidedAwards:a.earned,avoidedMint:a.redeemed,lowerBurn:a.burn-b.burn,lessSupply:a.supply-b.supply,
   netBp:v.netBp,low:Math.min(a.low,b.low),valid,parity:valid&&last.former>=1&&last.liquid>=1}};
}

// Supplemental scenarios only. These frontiers never change the signed study or its score.
export function boundaries(w){
 const base=trace(w,0),v=base.v;
 const make=(overrides)=>trace(vector({...v,...overrides}),63);
 const ok=t=>t.last.down&&t.last.low>=0&&base.last.low>=0;
 const match=(t,i)=>t.annual[i].price>=base.annual[i].wealth;
 let terminal=null,annual=null,premium=null;
 for(let bp=0;bp<=500;bp++){
    const t=make({liquidity:bp,capture:0,risk:0});
    if(!ok(t))continue;
    if(t.last.market>=1.49*base.last.market)premium??=bp;
    if(match(t,19)){
      terminal??=bp;
      if(t.annual.every((a,i)=>match(t,i)))annual??=bp;
    }
 }
 const gap=f.locked*(v.sell-v.bid)-v.retail-v.fund;
 return {terminal,annual,premiumBp:premium,unmatchedICP:Math.max(0,gap),unmatchedUSD:Math.max(0,gap)*spot};
}
export function retention(){
 const base=trace(worlds[0],0);
 const rows=[];
 for(const entry of [0,20,50,75,100,120]){
   let first=null,all=null,qualified=0;
   for(let keep=0;keep<=120;keep++){
     const t=trace(vector({entry,keep}),63);
     if(!t.last.down||t.last.low<0||t.last.price<base.last.wealth)continue;
     qualified++;
     const point={entry,keep,accounts:t.last.accounts,price:t.last.price,low:t.last.low,
        relative:t.last.price/base.last.wealth,yr1:t.annual[0].price/base.annual[0].wealth};
     first??=point;
     if(t.annual.every((a,i)=>a.price>=base.annual[i].wealth))all??=point;
   }
   rows.push({entry,first,all,qualified});
 }
 return rows;
}
export function book(study){
 return worlds.map((w,i)=>({...compare(w,study.all[i]),directions:study.grids[i].menu}));
}
export async function report(study){
 const {scores,errors}=grade(study),data=book(study);
 const results=data.map(({summary,attribution,directions},i)=>({...summary,attribution,directions,...boundaries(worlds[i])}));
 return {hash:study.hash,record:await digest(record(study)),scores,errors,retention:retention(),stress:stress(),
    both:results.filter(s=>s.parity).length,annual:results.filter(s=>s.valid&&s.weakest>=1).length,
    allAudiences:results.filter(r=>r.directions.every(x=>x===0)&&r.valid).map(r=>r.world),
    results};
}
function csv(rows){
 return rows.map(row=>row.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
export function gridCsv(study){
 const data=[['world','mask',...factors,'liquid_USD','staked_origin_USD','structural_value_USD','agents','year1_delta_ICP','year20_supply_ICP','new_redemptions_ICP','new_awards_ICP','buffer_room_ICP','annual_contraction','preserves_float']];
 study.all.forEach((list,i)=>list.forEach(r=>data.push([worlds[i][0],r.mask,...factors.map((_,j)=>(r.mask>>j)&1),
    r.price/1e6,r.wealth/1e6,r.market*10,r.agents/1000,r.first,r.supply,r.minted,r.awards,r.low,r.checks&1,(r.checks&2)/2])));
 return csv(data);
}
export function pathsCsv(study){
 const data=book(study);
 return csv([['world',...Object.keys(data[0].annual[0])],...data.flatMap((pair,i)=>pair.annual.map(r=>[worlds[i][0],...Object.values(r)]))]);
}
export function attributionCsv(study){
 return csv([['world','factor','liquid_delta_USD','former_delta_USD','intermediate_float_failures'],...book(study).flatMap((pair,i)=>
    pair.attribution.values.map(a=>[worlds[i][0],a.name,a.liquid,a.former,pair.attribution.invalid]))]);
}
export const describe=code=>code<0?'Withhold':audiences[Math.floor(code/4)]+' · '+directions[code%4];
export function decisionsCsv(study){
 const data=[['case','type','request','world','availability','target_audience','learned_audience','expected_direction','raw_direction','target','guarded','exact']];
 for(const r of grade(study).rows)data.push([r.id,r.id[0]==='D'?'New':'Retest',r.text,worlds[r.world][0],r.allow,
   audiences[r.goal],audiences[r.intent],directions[r.expected],directions[r.raw],describe(r.gold),describe(r.plan),r.correct]);
 return csv(data);
}

// Remove a single assumption from the strongest matched pair. Three removals
// correspond to existing masks. The two additional stresses are supplemental.
export function stress(){
 const w=worlds[15],v=trace(w,63).v;
 const table=[
   ['Strong response',{},63],
   ['No change in required return',{liquidity:0,risk:0,capture:0},31],
   ['No extra signups or renewals',{entry:0,keep:0},47],
   ['No extra investor bids',{retailIn:0,retailOut:0,fundIn:0,fundOut:0},51],
   ['15% of principal offered',{sell:.15},null],
   ['Extra 50 bp of AI risk',{risk:100},null]
 ].map(([label,change,mask])=>{
    const {summary:r}=compare(vector({...v,...change}));
    return {label,mask,valid:r.valid,first:r.firstFormer,last:r.former,weakest:r.weakest,liquid:r.liquid,premium:r.premium};
 });
 const base=trace(w,0);
 let bidsBp=null;
 // Hold all strong demand and rate assumptions fixed and vary combined net bids.
 for(let i=0;i<=1000;i++){
   const a=trace(vector({...v,retailIn:i/1e4,retailOut:0,fundIn:0,fundOut:0}),63);
   if(base.last.low>=0&&a.last.low>=0&&a.last.down&&a.annual.every((y,j)=>y.price>=base.annual[j].wealth)){
     bidsBp=i;break;
   }
 }
 const s=compare(w).summary;
 return {table,bidsBp,bidsUSD:bidsBp===null?null:f.locked*spot*bidsBp/1e4,repricingShare:s.confidence/(s.confidence+s.usage)};
}
