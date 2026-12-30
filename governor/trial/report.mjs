import {START,END,SETTLE,closes,periods,ISO,stamp,date,pct,summarize,csv,warnings,totals,SITE,ROOT} from './core.mjs';

const nav='[Live trial]('+SITE+'?trial) · [Protocol](../PROTOCOL.md) · [Scoring code](../core.mjs)';
const tableHeader='| Group | Observed | Timely | Late or unclear | Support | Reject | Abstain | Pending | Match | Differ | Agreement | Coverage | Always support |';
const tableLine='| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';
function line(label,m){
  return '| '+[label,m.observed,m.timely,m.excluded,m.support,m.reject,m.abstain,m.open,m.agreed,m.disagreed,m.agreement,m.coverage,m.alwaysSupport].join(' | ')+' |';
}
const explanation='Agreement uses timely Support or Reject calls with a known NNS decision. Coverage uses all timely reviews. The baseline always chooses Support on the same scored cases. Pending includes undecided abstentions. An em dash means no denominator. These comparisons measure agreement, not network benefit.';
function overview(m){
  return m.scored?
    '**'+m.agreed+' of '+m.scored+'** timely directional decisions agreed with the NNS ('+m.agreement+'). The always-support baseline matched '+m.baseline+' of '+m.scored+' ('+m.alwaysSupport+').':
    'No timely directional recommendation has a known decision in this group. Agreement is undefined.';
}
function decisions(m){
  return 'Among timely reviews the NNS adopted '+m.adopted+', rejected '+m.rejected+' and had '+m.open+' pending. Execution failed after '+m.failed+' adoption(s). Voting power was unavailable for '+m.unavailable+' decided case(s).';
}
const rowHeader='| Proposal | Reviewed UTC | Governor | NNS | Yes power | No power | Execution | Comparison |';
const rowSep='| --- | --- | --- | --- | ---: | ---: | --- | --- |';
function proposal(r){
  return '| '+['[#'+r.id+'](https://dashboard.internetcomputer.org/proposal/'+r.id+')',ISO(r.reviewed).slice(0,19).replace('T',' '),
    '['+r.call+']('+SITE+'#proposal-'+r.id+')',r.outcome,r.tally?.yes??'—',r.tally?.no??'—',r.execution,r.result].join(' | ')+' |';
}
function frozen(rows,week){
  const snap=summarize(rows,week.end);
  const items=snap.items.filter(r=>r.week===week.number);
  const group=snap.weeks[week.number-1];
  const late=snap.items.filter(r=>r.week<week.number&&r.seen>=week.start);
  const text=['# Week '+week.number+' · AI governor and NNS', '',nav+' · [All weeks](README.md) · [Download data]('+week.name+'.csv)', '',
    stamp(week.start)+' to '+stamp(week.end)+' (exclusive). This publication preserves the state observed by the close of the period.', '',
    overview(group.overall),'',decisions(group.overall),'',tableHeader,tableLine,line('This group',group.overall),line('Motions in group',group.motions),
    line('Trial to date',snap.overall),line('Motions to date',snap.motions),'',explanation,'','## New reviews','',
    ...(items.length?[rowHeader,rowSep,...items.map(proposal)]:['No new proposals were observed in this interval.']),
    '','## Earlier reviews resolved this week','',
    ...(late.length?[rowHeader,rowSep,...late.map(proposal)]:['No previously pending decisions were recorded this week.']),
    '','Yes and no represent the first available NNS voting power after the decision. See the CSV for the original deadline, decision time, total voting power and tally time. The [cumulative results](README.md) include later settlements and scan warnings.',''].join('\n');
  return {[week.name+'.md']:text,[week.name+'.csv']:csv(items)};
}
function index(data,n,snap){
  const {health:h}=data, m=snap.overall;
  const covered=periods.slice(0,n);
  const title=n===14?'Settlement check':n===13?'90-day close':'Through week '+n;
  const lines=['# Phase 4 · Weekly NNS comparisons','',nav+' · [Cumulative CSV](cumulative.csv) · [Machine-readable summary](latest.json)','',
    '**'+title+'** · '+stamp(START)+' to '+stamp(snap.cutoff)+' (exclusive). Enrollment ends '+stamp(END)+'.','',
    overview(m),'',decisions(m),'',tableHeader,tableLine,line('All timely and late reviews',m),line('Governance motions',snap.motions),
    ...covered.map(w=>line('[Week '+w.number+']('+w.name+'.md)',snap.weeks[w.number-1].overall)),'',explanation,'',
    '## Weekly publications','','Each linked week preserves the decisions known at its close. The table above assigns later decisions to their original groups. Week 13 spans six days.','',
    ...covered.map(w=>'- [Week '+w.number+' · '+date(w.start)+' to '+date(w.end)+']('+w.name+'.md) · [CSV]('+w.name+'.csv)'),
    ...(n===14?['','[Settlement report](settlement.md)']:[]),'','## Data quality','',
    'At collection the observer reported '+h.scans+' trial scans, '+h.gaps+' gaps over ten minutes and a longest gap of '+h.longestGap+' seconds. The sample includes observed proposals only.',
    ...warnings(data).map(s=>'\n**Warning** · '+s),'',
    'The public [review policy]('+ROOT+'/blob/main/governor/src/Policy.mo) has no voting authority. A decision to adopt is separate from successful execution.',''];
  return lines.join('\n');
}
// The repository keeps immutable weekly snapshots and refreshes the cumulative
// files only at a new cutoff. Regeneration must agree with earlier publications.
export function outputs(data,n){
  if(n===0)return {};
  if(!Number.isInteger(n)||n<1||n>14||closes[n-1]>data.clock)throw Error('Period has not closed.');
  const files={};
  for(const week of periods.slice(0,n))Object.assign(files,frozen(data.rows,week));
  const snap=summarize(data.rows,closes[n-1]);
  if(n===14){
    const late=snap.items.filter(r=>r.seen>=END);
    files['settlement.md']=['# Post-trial settlement check','',nav+' · [Cumulative report](README.md)','',
      'This check adds no new reviews. The enrollment window ended '+stamp(END)+'. Decisions were followed through '+stamp(SETTLE)+' (exclusive).',
      '',overview(snap.overall),'',decisions(snap.overall),'','## Decisions observed after enrollment ended','',
      ...(late.length?[rowHeader,rowSep,...late.map(proposal)]:['No additional decisions were observed.']),
      '','Unresolved proposals at this cutoff remain pending and unscored.',''].join('\n');
  }
  files['cumulative.csv']=csv(snap.items);
  files['README.md']=index(data,n,snap);
  const {items,...summary}=snap;
  files['latest.json']=JSON.stringify({protocol:1,publication:n,from:START,end:END,settlement:SETTLE,
    ...summary,healthAtCollection:{scans:data.health.scans,gaps:data.health.gaps,longestGap:data.health.longestGap,
      skipped:data.health.skipped,overflow:data.health.overflow}},null,2)+'\n';
  return files;
}
