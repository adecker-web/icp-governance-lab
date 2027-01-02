import {writeFileSync} from 'node:fs';
import {names,units,scales,day} from '../prediction118/model.mjs';
import data from './results.json' with {type:'json'};
import {methods,conditions} from './model.mjs';
const date=t=>new Date(t*1000).toISOString().slice(0,10);
const lines=['measure,unit,origin,target,horizon_days,condition,selected_method,forecast,lower_80,upper_80,unchanged,trend,half_trend,weekly_median,phase118,windows,condition_matches,calibration_errors,score_from_utc'];
for(const [k,h,start,target,state,m,...r] of data.forecasts){
 const values=r.slice(0,8).map(v=>(v/scales[k]).toFixed(Math.log10(scales[k])));
 lines.push([names[k],units[k],date(start),date(target),h,conditions[state],methods[m],...values,r[8],r[9],r[11],date(target+2*day)].join(','));
}
writeFileSync('build/119/forecasts.csv',lines.join('\n')+'\n');
