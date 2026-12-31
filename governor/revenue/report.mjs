import {replay,plans,design,opening,usd,rowAt,choices,cases,monthly,valuation,unlock,annual,check} from './replay.mjs';
import {coverage} from '../sgm/agent-revenue.mjs';
import {score,pairs} from '../review30/score.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const s=replay();
await check(s);
const winners=cases.map(([name],w)=>{
 const picks=choices(s,w);
 return {name,...picks,excluded:s.rows[w].filter(r=>r[0]===-1).length,
  fees:['funded','descending','best','stable'].map(k=>picks[k]<0?null:plans[picks[k]])};
});
const robust=coverage(s)[0];
const selected=[...new Set([0,...s.picks[0].slice(0,4),robust.id])];
const base=selected.map(id=>{
 const row=rowAt(s,0,id);
 const service=design.products[row.product][0];
 const price=opening.spot*usd;
 return {service,...row,awardEquivalentUSD:row.awards1*price,unredeemedNew1:row.awards1-row.redeemed1,
  monthly:monthly(0,plans[id]),relative:valuation(row),
  years:annual(0,id).filter(y=>[1,5,10,20].includes(y.year))};
});
const report={opening,usd,winners,base,noAgents:rowAt(s,1,0),robust,
 held:[0,.5,.75,.9,1].map(h=>({held:h,soldFractionOfRemainder:.5,buyerFraction:.05,...unlock(h,.5,.05)})),
 llm:{v3:score('v3'),economic:score('economic'),unsafe:pairs.filter(p=>p.economic===0&&p.expected!==0).map(p=>p.id)}};
mkdirSync('build/30',{recursive:true});
writeFileSync('build/30/summary.json',JSON.stringify(report,null,2)+'\n');
console.log('Reference',selected,'Coverage',robust.id,robust.passed.length,'of',cases.length);
