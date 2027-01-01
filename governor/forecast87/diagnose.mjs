// Post-score diagnostics only. Do not modify forecasts, gates or comparisons.
import assert from 'node:assert/strict';
import report from './report.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import a from './input.json' with {type:'json'};
import labels from './outcomes.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import {forecast,query} from './model.mjs';
import {digest} from './lock.mjs';
import {save} from './io.mjs';
const all=a.test.map(r=>forecast(m,query(r[2])));
assert.equal(digest(all),fixed.archivedHash);
assert.equal(digest(labels),report.outcomes);
const mean=a=>a.reduce((v,z)=>v+z,0)/a.length;
const release=report.release.groups,weekly=report.weekly.groups;
function comparison(group,j,k){
 if(!group.length)return null;
 const delta=group.map(r=>r.losses[j]-r.losses[k]);
 const avg=h=>mean(h.map(r=>r.losses[j]));
 const without=delta.map((_,i)=>mean(delta.filter((_,n)=>i!==n)));
 return {groups:group.length,candidate:avg(group),reference:mean(group.map(r=>r.losses[k])),
  difference:mean(delta),wins:delta.filter(d=>d<0).length,
  leaveOneOut:[Math.min(...without),Math.max(...without)]};
}
const feedback=[release,release.filter(r=>r.events>0),release.filter(r=>r.events===0)].map(a=>comparison(a,0,2));
const predictions=all.map((p,i)=>({g:a.test[i][2][0],y:labels[i],issued:p[0][0]===1,mask:p[1].at(-1)}));
const byClock=[0,1].map(g=>{
 const b=predictions.filter(r=>r.g===g);
 const issued=b.filter(r=>r.issued);
 return {issued:issued.length,issuedEvents:issued.filter(r=>r.y).length,covered:b.filter(r=>r.mask&(1<<r.y)).length,
  allPossible:b.filter(r=>r.mask===(g?15:3)).length,byClass:Array.from({length:g?4:2},(_,k)=>{
   const rows=b.filter(r=>r.y===k);
   return {n:rows.length,covered:rows.filter(r=>r.mask&(1<<k)).length,issued:rows.filter(r=>r.issued).length};
  })};
});
save('diagnostics',{report:digest(report),feedback,byClock,calendar:comparison(release,0,5),
 beforeVsCalendar:comparison(release,2,5),weeklyVs86:comparison(weekly,0,8),weeklyVsRate:comparison(weekly,0,9)});
