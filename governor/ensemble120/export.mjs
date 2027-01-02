import {writeFileSync} from 'node:fs';
import {names,units,scales,day} from '../prediction118/model.mjs';
import data from './results.json' with {type:'json'};
import {conditions} from './model.mjs';
const date=t=>new Date(t*1000).toISOString().slice(0,10);
const lines=['measure,unit,origin,target,horizon_days,condition,forecast,lower_80,upper_80,phase118,phase119,equal_weights,median,unchanged,trend,no_pattern_bonus,half_trend,weekly_median,points_unchanged,points_trend,points_half,points_weekly_median,points_phase118,total_points,windows,condition_matches,calibration_errors,score_from_utc'];
for(const [i,f] of data.forecasts.entries()){
 const [k,h,start,target,state,n,same,cal,lo,hi,value]=f;
 const values=[value,lo,hi,...f.slice(11,18),data.details[i][2][1],data.details[i][3][1]];
 const fixed=values.map(v=>(v/scales[k]).toFixed(Math.log10(scales[k])));
 lines.push([names[k],units[k],date(start),date(target),h,conditions[state],...fixed,...f.slice(18),n,same,cal,date(target+2*day)].join(','));
}
writeFileSync('build/120/forecasts.csv',lines.join('\n')+'\n');
