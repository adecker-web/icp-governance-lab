// Exact decimal presentation of the fixed integer forecasts.
import {units,names,scales,day,plan} from './model.mjs';
import results from './results.json' with {type:'json'};
import {writeFileSync} from 'node:fs';
const date=t=>new Date(t*1000).toISOString().slice(0,10);
const lines=['measure,unit,last_observation,target_utc,horizon_days,observed,forecast,lower_80,upper_80,unchanged,trend_28,original_overlap_model,score_from_utc'];
for(const [k,h,origin,target,base,pred,persist,trend,lo,hi,,,raw] of results.forecasts){
 const decimals=Math.log10(scales[k]);
 const values=[base,pred,lo,hi,persist,trend,raw].map(n=>(n/scales[k]).toFixed(decimals));
 lines.push([names[k],units[k],date(origin),date(target),h,...values,date(target+plan.scoreDelay*day)].join(','));
}
writeFileSync('build/118/forecasts.csv',lines.join('\n')+'\n');
