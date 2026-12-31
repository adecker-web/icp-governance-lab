import {mkdirSync,writeFileSync} from 'node:fs';
import {arms,keys,review} from './review.mjs';
const {result:r,frozen:f,course:c,links}=await review();
const lines=['# Phase 46 · Autonomous curriculum results','',
 '[Interactive panel](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?curriculum46) · [Method](README.md) · [Verification](Release.lean#L45) · [Sealed predictions](https://github.com/adecker-web/icp-governance-lab/commit/83b6894f9ceee21cec5554513004ce0651593d2f)','',
 '## Equal budgets','',
 'Panel accuracy is the primary measure. Joint decisions also require a payable batch. The two error columns refer to panel eligibility alone. A disputed panel is one where surviving rules still disagree. The full profile check includes training profiles.','',
 '| Method | Questions | Rules left | Panels / 128 | False passes | False holds | Disputed panels | Joint / 128 | All / 17,836 |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
for(const arm of keys)for(const [i,snap] of f.snapshots.entries()){
 const m=r.scores.stages[i][arm];
 lines.push(`| ${arms[arm]} | ${snap.step} | ${snap.models[arm].remaining} | ${m.panel.right} | ${m.panel.falseYes} | ${m.panel.falseNo} | ${m.uncertain} | ${m.joint.right} | ${m.all.right} |`);
}
lines.push('','## The 72 verified questions','',
 'Each link shows the number of rules remaining after the answer. An asterisk marks a refuted majority prediction. After a learner finds a unique rule, further questions check consistency.','',
 '| Round | Error-guided | Even split | Random disagreement |','|---:|---:|---:|---:|');
for(const [i,row] of c.lessons.entries()){
 const cols=keys.map(a=>{
  const q=row.questions[a];
  return `[${q.after}](Training.lean#L${links[i][a]})${q.label===q.guess?'':' &#42;'}`;
 });
 lines.push('| '+row.step+' | '+cols.join(' | ')+' |');
}
lines.push('','## The 128 unseen panels and batches','',
 'Every link opens the panel proof followed by its payment history and proof. Predictions are panel votes after 24 questions. The final column is the required outcome for the whole batch.','',
 '| Evidence | Required panel | Error-guided | Even split | Random disagreement | Payments | Joint |',
 '|---|---|---|---|---|---|---|');
const flag=a=>a?'Pass':'Hold';
for(const [i,a] of r.answers.entries()){
 const guesses=keys.map(arm=>{
  const m=f.snapshots.at(-1).models[arm];
  return flag(2*m.votes[i]>m.remaining);
 });
 const k=a.trace.findIndex(x=>x!==0);
 lines.push(`| [${a.id}](Test${a.group}.lean#L${a.line}) | ${flag(a.panel)} | ${guesses.join(' | ')} | ${k<0?'All pass':'Hold at '+(k+1)} | ${flag(a.panel&&k<0)} |`);
}
mkdirSync('build/46',{recursive:true});
writeFileSync('build/46/DASHBOARD.md',lines.join('\n')+'\n');
