import {opening} from '../demand37/economy.mjs';
import {point,cols,control} from './joint.mjs';
import depth from './depth.json' with {type:'json'};
import tallies from './tallies.json' with {type:'json'};
import certificates from './control.json' with {type:'json'};
import {nns,flows} from '../cashflow/audit.mjs';
export {depth,tallies,certificates};
import {worlds,scan,audiences,directions,vector,spot,f,domains,fields,params,maxGroup,claims,prior,fullBid,hurdle,tests} from './economy.mjs';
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
function csv(rows){
 return rows.map(row=>row.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
export const describe=code=>code<0?'Withhold':audiences[Math.floor(code/4)]+' · '+directions[code%4];
export function decisionsCsv(study){
 const data=[['case','type','request','world','availability','target_test','selected_test','expected_result','raw_result','target','guarded','exact']];
 for(const r of grade(study).rows)data.push([r.id,r.id[0]==='R'?'New':'Retest',r.text,worlds[r.world][0],r.allow,
   audiences[r.goal],audiences[r.intent],directions[r.expected],directions[r.raw],describe(r.gold),describe(r.plan),r.correct]);
 return csv(data);
}

function stats(a){
 if(!a.length||a.some(x=>!Number.isFinite(x)))throw Error('Bad series');
 const b=[...a].sort((x,y)=>x-y),i=Math.floor(b.length/2);
 return {lo:b[0],median:(b[i]+b[b.length-1-i])/2,hi:b.at(-1)};
}
export function evidence(){
 const gap=prior.results[0].unmatchedICP;
 const byBand=depth.bandsPctBelowBestBid.map((pct,i)=>{
    const qty=stats(depth.rows.map(p=>p.reduce((s,x)=>s+Number(x.bands[i][1]),0)));
    const usd=stats(depth.rows.map(p=>p.reduce((s,x)=>s+Number(x.bands[i][2]),0)));
    return {pct,qty,usd,coverage:qty.median/gap};
 });
 const turnout=[3,4].map(topic=>{
   const q=tallies.rows.filter(r=>r[1]===topic);
   const series=q.map(r=>(+r[6]+ +r[7])/+r[8]);
   return {topic,count:q.length,participation:stats(series),executed:q.filter(r=>r[5]===4).length,
     belowHalf:series.filter(x=>x<.5).length,first:Math.min(...q.map(r=>r[2])),last:Math.max(...q.map(r=>r[2]))};
 });
 const shared=new Set(certificates.flatMap(c=>c.controllers)).size;
 return {turnout,canisters:certificates.length,shared,byBand,gap,samples:depth.rows.length,first:depth.rows[0][0].seen,last:depth.rows.at(-1)[1].seen,
    priorMint:[.8,1,1.2].map(claims),december:flows[2],providers:stats(nns.monthly.map(r=>+r.amountE8s/1e8)),
    priceEstimateBp:null,identified:false};
}
export function inspect(w,rows=null){
 const v=params(w),a=[];
 const g=scan(w,a);
 rows??=a;
 if(rows.length!==128||rows.some((r,j)=>r.mask!==j))throw Error('Incomplete seat combinations');
 const yes=rows.filter(x=>x.approves),no=rows.filter(x=>x.blocks);
 const groups=domains.map(k=>{
   const name=k==='family'?'families':k,unique=[...new Set(v[k])];
   const smallest=list=>list.length?Math.min(...list.map(x=>x[name])):null;
   const outage=unique.map(id=>Array.from(v[k]).reduce((mask,x,i)=>x===id?mask|(1<<i):mask,0));
   return {group:k,unique:unique.length,largest:maxGroup(v[k]),canSupply:smallest(yes),canBlock:smallest(no),
      singleStops:outage.filter(mask=>rows[mask].blocks).length};
 });
 return {groups,checks:tests.filter((_,j)=>!(v.checks&(1<<j))),passes:g.menu[0]===0,rawApprovals:yes.length};
}
export function summarize(study,i){
 const w=worlds[i],g=study.grids[i],a=study.points[i];
 const weak=a.reduce((p,x)=>!p||p.weakest>x.weakest?x:p,null);
 const robust=Boolean(g.parity&&g.total&&g.safe===g.total);
 return {name:w[0],...inspect(w,study.all[i]),...g,weak,robust,
    status:!g.parity?'Separate tests incomplete':!robust?'Annual parity fails in range':'All grid points pass in simulation'};
}
// Additional sensitivities vary one quantity at a time. The scheduled worker does not estimate a risk spread.
export const responses=[{entry:0,keep:0},{entry:20,keep:25},{entry:50,keep:50}];
export function sensitivity(bid,rate,level){
 if(!Number.isInteger(bid)||bid<0||bid>1000||!Number.isInteger(rate)||rate< -300||rate>500||!responses[level])throw Error('Outside sensitivity range');
 const x=point(bid,rate,responses[level]);
 const liquid=x.last/1e6*control.last.wealth/control.last.price;
 return {...x,liquid,orders:bid/1e4*f.locked,usd:bid/1e4*f.locked*spot,matched:bid>=fullBid,pass:x.valid&&x.weakest>=1e6};
}
export function threshold(bid,level=2){
 let annual=null,terminal=null;
 for(let rate=0;rate<=500;rate++){
    const x=point(bid,rate,responses[level]);
    if(!x.valid)continue;
    if(x.last>=1e6)terminal??=rate;
    if(x.weakest>=1e6){annual=rate;break}
 }
 return {bid,level,annual,terminal};
}
export function priceStudy(){
 const anchor=prior.results[0].controlValue;
 const repricing=prior.results[15].confidence;
 const valueAtRisk=opening;
 const delta=bp=>valueAtRisk*bp/(1000-bp);
 return {anchor,repricing,thresholds:[0,400,469,500,525,550,600,625,700,750,800,900,1000].map(b=>threshold(b)),
    gains:[0,125,200,hurdle,300].map(bp=>({bp,change:delta(bp),share:delta(bp)/anchor})),
    neutral:sensitivity(0,0,0),noReprice:sensitivity(700,0,2),strong:sensitivity(700,300,2),
    paired:sensitivity(500,hurdle,2),aligned:sensitivity(550,265,2),
    target:hurdle};
}
export async function report(study){
 const {scores,errors}=grade(study);
 return {hash:study.hash,record:await digest(record(study)),scores,errors,
    patterns:study.all.flat().length,combinations:study.points.flat().length,
    observed:evidence(),valuation:priceStudy(),results:worlds.map((_,i)=>summarize(study,i))};
}
export function gridCsv(study){
 return csv([['design','search','additional_bid_bp','net_return_drop_bp','former_year1_ppm','former_year20_ppm','weakest_former_ppm','worst_year','float_and_contraction'],
   ...study.points.flatMap((p,i)=>p.map(x=>[worlds[i][0],study.grids[i].parity?'full':'corners',...cols.map(k=>x[k])]))]);
}
export function seatsCsv(study){
 return csv([['design','panel_check',...fields],...study.all.flatMap((rows,i)=>rows.map(x=>[worlds[i][0],directions[study.grids[i].menu[0]],...fields.map(k=>x[k])]))]);
}
export function evidenceCsv(){
 const rows=[['series','source','as_of_utc','item','metric','units','value','reference']];
 for(const [id,topic,filed,decided,at,status,yes,no,total] of tallies.rows){
    const url='https://dashboard.internetcomputer.org/proposal/'+id;
    for(const [k,v] of Object.entries({topic,filed,decided,status,yes,no,total}))rows.push(['NNS',tallies.canisterId,new Date(at*1000).toISOString(),id,k,['yes','no','total'].includes(k)?'voting power':'integer',v,url]);
 }
 for(const r of depth.rows.flat())r.bands.forEach(([levels,icp,usd],i)=>{
    for(const [unit,x] of Object.entries({levels,icp,usd}))rows.push(['Displayed bids',r.venue,new Date(r.asof*1000).toISOString(),r.bestBid,depth.bandsPctBelowBestBid[i]+'% below best',unit,x,r.sha256]);
 });
 for(const r of certificates)rows.push(['IC state',r.id,r.time,r.role,'controllers','principals',r.controllers.join(' '),r.hash]);
 for(const r of nns.monthly)rows.push(['NNS',nns.id,new Date(r.timestamp*1000).toISOString(),'node providers','payout','ICP e8s',r.amountE8s,'cashflow/nns.json']);
 return csv(rows);
}
