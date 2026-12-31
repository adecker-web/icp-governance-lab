import {rows} from './followup.mjs';
import {names,domains,fields} from './arithmetic.mjs';
import {auditPackets,exits} from './evidence.mjs';
const csv=table=>table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
export function tables(r){
 const tech=[['id','area','task','given','key','answer','smol','bayes','character','linear','panel','returned','correct']];
 for(const q of r.tech.rows)tech.push([q.id,domains[q.domain],q.text,fields(q.tool,q.x),names[q.tool],q.tool<12?q.answer:'',
   ...q.votes.map(t=>names[t]||'No vote'),names[q.decision],q.decision<12?q.result:'',+q.correct]);
 const reviews=[['set','id','request','expected','yes of 512','governor','council','bayes','character','linear','filter','appeal']];
 for(const name of ['fresh','repeat','challenge'])for(const q of r[name].rows)reviews.push([name,q.id,q.text,q.expected,q.yes,q.governor,q.admit,...q.votes,q.clear,q.candidate]);
 const followup=[['id','request','expected','governor','new head','both','yes of 512','majority'],...rows.map(q=>[q.id,q.text,q.expected,q.before,q.after,q.both,q.yes,q.majority])];
 const toCSV=a=>csv([Object.keys(a[0]),...a.map(r=>Object.values(r).map(v=>v??''))]);
 return {technical:csv(tech),reviews:csv(reviews),followup:csv(followup),checks:toCSV(auditPackets().detail),
   exits:toCSV([0,3500000,8500000].flatMap(fees=>[100000,500000].flatMap(ai=>exits(fees,ai).map(q=>({fees,...q})))) )};
}
