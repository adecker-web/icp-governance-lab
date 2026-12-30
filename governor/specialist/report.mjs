import {ROOT,SITE,END,SETTLE,periods,closes,ISO} from '../trial/core.mjs';
import {compare,pairedCSV,issues,risks,checks,calls} from './pairs.mjs';

const top='[Live comparison]('+SITE+'?compare) · [Protocol](../PROTOCOL.md) · [Scoring](../pairs.mjs) · [Phase 4 results](../../trial/reports/)';
function block(m){
 const one=(name,x)=>'| '+[name,x.directional,x.abstain,x.coverage,x.ownHits+' / '+x.own,x.ownRate,x.hits+' / '+m.scored,x.rate].join(' | ')+' |';
 return [m.observed+' observed · '+m.paired+' timely pairs · '+m.excluded+' late or unclear · '+m.only4+' Phase 4 only · '+m.only5+' Phase 5 only.',
   '',m.same+' identical calls including '+m.bothAbstain+' shared abstentions. '+m.different+' different calls, including '+m.opposite+' opposite directions. '+m.pending+' NNS decisions pending among timely pairs.',
   '','| Governor | Directional | Abstain | Coverage | Own matches | Own rate | Shared matches | Shared rate |',
   '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',one('Phase 4',m.first),one('Phase 5',m.second),'',
   'On the '+m.scored+' proposals both called directionally and the NNS decided, always choosing Support matched '+m.baseline+' ('+m.baselineRate+').'];
}
const note='Coverage uses all timely pairs. Own rates use each governor’s decided directional calls within those pairs. Shared rates use the same decided proposals for both. A dash means no eligible denominator. Voting power is distinct from voter count. Agreement cannot establish governance quality.';
function mdCase({id,a,b,label,outcome}){
 return '| '+['[#'+id+'](https://dashboard.internetcomputer.org/proposal/'+id+')',a?.call||'—',b?.call||'—',b?risks[b.risk]+' / '+checks[b.check]:'—',outcome,label].join(' | ')+' |';
}
function group(a,b,w){
 const s=compare(a,b,w.end,w.number);
 const desc=['# Week '+w.number+' · Paired comparison','',top+' · [Data]('+w.name+'.csv) · [Original cutoff]('+SITE+'?compare&week='+w.number+')','',
   ISO(Math.max(b.h.opened,w.start))+' to '+ISO(w.end)+' (exclusive). Later decisions appear in the cumulative results.','',
   ...block(s.total),'','## Governance motions','',...block(s.motions),'','## Individual reviews','',
   ...(s.rows.length?['| Proposal | Phase 4 | Phase 5 | Risk / check | NNS | Comparison |','| --- | --- | --- | --- | --- | --- |',...s.rows.map(mdCase)]:['No observed proposals in this period.']),
   '',note,''];
 return {[w.name+'.md']:desc.join('\n'),[w.name+'.csv']:pairedCSV(s.rows)};
}
export function reports(a,b,n){
 if(!Number.isInteger(n)||n<0||n>14)throw Error('Invalid comparison period.');
 if(!n)return {};
 const out={};
 for(const w of periods.slice(0,n))Object.assign(out,group(a,b,w));
 const cut=closes[n-1],s=compare(a,b,cut);
 const lines=['# Phase 5 · Paired results','',top+' · [Cumulative CSV](cumulative.csv) · [Summary](latest.json)','',
   '**'+(n===14?'Settlement check':n===13?'Day 90':'Through week '+n)+'** · '+ISO(b.h.opened)+' to '+ISO(cut)+' (exclusive). Enrollment closes at '+ISO(END)+'.','',
   ...block(s.total),'','## Governance motions','',...block(s.motions),'',note,'',
   '## Original snapshots','','Each group uses the Phase 4 review week where available. A Phase 5-only observation uses its own review time. The cumulative table includes decisions observed after the original week.','',
   ...periods.slice(0,n).map(w=>'- [Week '+w.number+']('+w.name+'.md) · [CSV]('+w.name+'.csv)'),
   '','## Collection notes','',...issues(a,b).map(i=>'**Warning** · '+i+'\n'),
   'Phase 5 reported '+b.h.scans+' scans, '+b.h.gaps+' gaps over ten minutes, '+b.h.missed+' missed records and '+b.h.failures+' worker errors when this report was prepared.',
   '','[Launch measurements](launch.json) and historical replays do not enter these results.',''];
 out['README.md']=lines.join('\n');
 out['cumulative.csv']=pairedCSV(s.rows);
 out['latest.json']=JSON.stringify({publication:n,version:b.h.version,opened:b.h.opened,finish:END,settle:SETTLE,
   cutoff:cut,overall:s.total,motions:s.motions},null,2)+'\n';
 return out;
}
export function launch(b){
 const measurements=b.examples.map(e=>({proposal:e.id,example:true,completed:ISO(e.reviewed),
   risk:risks[e.risk],check:checks[e.check],raw:calls[e.stance],recommendation:e.call,tokens:e.tokens,
   messages:e.steps,instructions:e.instructions,inferenceSeconds:e.reviewed-e.started,elapsedSeconds:e.reviewed-e.captured,
   card:e.card,references:e.refs}));
 if(!b.h.proof||measurements.length!==3)throw Error('Awaiting the launch checks.');
 return JSON.stringify({type:'Phase 5 live deployment check. All three cases are excluded from scoring.',
   version:b.h.version,model:b.h.model,opened:ISO(b.h.opened),finish:ISO(END),settle:ISO(SETTLE),
   probeInstructions:b.h.proofCost,measurements},null,2)+'\n';
}
