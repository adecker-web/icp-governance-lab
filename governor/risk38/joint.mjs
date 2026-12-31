// Reprice the full exit against the matched Phase 37 control at every anniversary.
import {trace,worlds as prior,vector as input,params as original} from '../demand37/economy.mjs';
import {params,missing} from './economy.mjs';
const response=original(prior[15]);
export const control=trace(prior[15],0);
export const cols=['bid','rate','first','last','weakest','year','valid'];
export function point(bid,rate,overrides={}){
 const w=input({...response,retailIn:Math.max(bid,0)/1e4,retailOut:Math.max(-bid,0)/1e4,fundIn:0,fundOut:0,
   liquidity:Math.max(rate,0),capture:0,risk:Math.max(-rate,0),...overrides});
 const x=trace(w,63);
 const ratios=x.annual.map((y,i)=>Math.round(1e6*y.price/control.annual[i].wealth));
 const weakest=Math.min(...ratios),year=ratios.indexOf(weakest)+1;
 const valid=+(control.last.low>=0&&x.last.down&&x.last.low>=0);
 return {bid,rate,first:ratios[0],last:ratios[19],weakest,year,valid};
}
export function joint(w,full=false){
 const {bidLow,rateLow,bidHigh,rateHigh}=params(w);
 if(bidLow===missing||rateLow===missing)return [];
 const rows=[];
 const bStep=full?1:Math.max(1,bidHigh-bidLow),rStep=full?1:Math.max(1,rateHigh-rateLow);
 const n=(1+Math.floor((bidHigh-bidLow)/bStep))*(1+Math.floor((rateHigh-rateLow)/rStep));
 if(n>13500||n<1)throw Error('Size outside study');
 for(let b=bidLow;b<=bidHigh;b+=bStep)
   for(let r=rateLow;r<=rateHigh;r+=rStep)rows.push(point(b,r));
 return rows;
}
export function ranges(worlds,grids){
 return worlds.map((w,i)=>{
   const rows=joint(w,grids[i].parity===1);
   const g=grids[i];
   g.total=rows.length;g.safe=rows.filter(x=>x.valid&&x.weakest>=1e6).length;
   return rows;
 });
}
