import {score,veto} from './gate.mjs';
import {review as prior,measure,sum,plan,guard} from '../memory50/review.mjs';
import {play} from '../rsi49/review.mjs';
import {digest} from '../economics/format.mjs';
import receipt from './receipt.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import results from './results.json' with {type:'json'};
import payment from './payment.json' with {type:'json'};
const need=ok=>{if(!ok)throw Error('Phase 51 evidence mismatch')};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=x=>digest(new TextEncoder().encode(JSON.stringify(x)+'\n'));
const scoresPin='ddae339cb2001fccc6deac88548bb1eebf3d7d34a34b2dd3306fa78164fd0c6f';
const transferPin='09f062eef0fcceeeac4e0adea2fbdf15019ba809c8b6d503469b191f87c1d423';
const hits=s=>sum(s.hits);
function route(data,row,known=false,transfer=payment){
 // Only the synthetic operation oracle can supply this tag. Never use the fault mask to plan.
 need(typeof known==='boolean');
 const tag=known?Math.floor(row[0]/6):null;
 let current=plan(row,data.display.at(-1).model);
 if(known){
  current=plan(row,data.display[0].model);
  for(const s of data.display.slice(1))current=guard(current,plan(row,s.model),tag);
 }
 const proposed=plan(row,transfer.model);
 return {current,proposed,order:guard(current,proposed,tag)};
}
function paymentCase(data,index,known=false,flip=0){
 need(Number.isSafeInteger(index)&&index>=0&&index<data.rows.length&&Number.isSafeInteger(flip)&&flip>=0&&flip<=17);
 const row=data.rows[index],path=route(data,row,known);
 const replay=play(row,path.order,flip);
 need(flip<=replay.reports);
 return {...path,...replay};
}
async function review(scores=results,transfer=payment){
 need(await hash(scores)===scoresPin&&await hash(transfer)===transferPin);
 const payload=Uint8Array.from(atob(receipt.checkpoint),x=>x.charCodeAt(0));
 need(payload.length===8616&&await digest(payload)===manifest.model&&
   manifest.model==='2ac15c83480bd2d4c9d651940d99b2df0cf971e41a83afc45ce2c49794e7571a');
 const audit=new DataView(payload.buffer,8448);
 const rounds=Array.from({length:7},(_,r)=>Array.from({length:6},(_,k)=>audit.getUint32(24*r+4*k,true)));
 const {rows,metrics}=scores;
 need(rows.length===190&&metrics.length===3&&new Set(rows.map(r=>r.id)).size===190);
 const sets=[rows.slice(0,58),rows.slice(58,118),rows.slice(118)];
 for(const [i,set] of sets.entries()){
  for(const [k,m] of Object.entries(metrics[i]))need(same(m,score(set,k)));
 }
 for(const r of sets[2])need(r.calls.combined===veto(r.calls.technical,r.calls.rules));
 const data=await prior();
 const paths=data.rows.map(r=>route(data,r,false,transfer)),safe=data.rows.map(r=>route(data,r,true,transfer));
 need(paths.every(t=>same(t.current,t.order)));
 const counts=plans=>plans.map((p,i)=>play(data.rows[i],p.current,1).reports);
 const old=counts(paths),protectedOld=counts(safe);
 await measure(data.rows,paths.map(p=>p.proposed),transfer.trial,old,old);
 await measure(data.rows,safe.map(p=>p.order),transfer.shield,protectedOld,protectedOld,true);
 need(paths.filter(p=>!same(p.current,p.proposed)).length===transfer.different);
 return {sets,metrics,rounds,decoder:scores.decoder,transfer,data,
  payments:[data.display.at(-1).result,transfer.trial,data.display.at(-1).shield,transfer.shield]
   .map(r=>({early:hits(r),cost:r.cost})),blocked:sum(data.blocked)};
}
export {review,route,paymentCase};
