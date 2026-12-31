import {mkdirSync,writeFileSync} from 'node:fs';
import {methods,rounds,review,labels} from './review.mjs';
const {frozen:f,result:r,grid:g,teaching:t,corrections}=await review();
const lines=['# Phase 45 · Recursive learning results','',
 '[Interactive replay](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learn45) · [Method](README.md) · [Classifier proof](Winner.lean#L322) · [Predictions before scoring](https://github.com/adecker-web/icp-governance-lab/commit/e80cf09dffd62ef6dae074ef3a074c06df997e9e)','',
 '## Held-out histories','',
 'Each entry counts the model’s unassisted predictions. A reason error means a hold was correct but its explanation was wrong. The last column is a separate post-study diagnostic across 48 descriptions and 128 indicator combinations.','',
 '| Method | Stage | Histories / 96 | Decisions / 672 | False pay | False hold | Reason errors | Diagnostic errors / 6,144 |',
 '|---|---|---:|---:|---:|---:|---:|---:|'];
for(const [arm,name] of Object.entries(methods)){
 for(const [i,stage] of rounds.entries()){
  const m=r.metrics[i][arm];
  lines.push(`| ${name} | ${stage} | ${m.exact} | ${m.right} | ${m.falsePay} | ${m.falseHold} | ${m.wrongReason} | ${g.scores[i][arm].wrong} |`);
 }
}
lines.push('','## What the recursive model retained','',
 '| Stage | New histories | Cumulative steps | New errors kept | Replayed steps | Ordinary updates | Correction updates |',
 '|---|---:|---:|---:|---:|---:|---:|');
for(const [i,s] of t.entries()){
 const d=s.details.recursive;
 lines.push(`| [${rounds[i]}](${s.name}.lean) | ${s.rows.length} | ${d.examples} | ${d.newErrors.length} | ${d.extra} | ${d.updates[0]} | ${d.updates[1]} |`);
}
lines.push('','| History | Step | Rejected | Proved |','|---|---:|---|---|');
for(const {h,i,k,y,z,line} of corrections)lines.push(`| [${h.id}](${t[i].name}.lean#L${line}) | ${k+1} | ${labels[z]} | ${labels[y]} |`);
lines.push('','## Proofs of all 96 test histories','',
 'Each cell lists the first wrong step for the recursive model, or a check mark for a fully correct history. Every link opens the certified answer followed by any refutations from the three models. The full inputs and all predictions are in [frozen.json](frozen.json).','',
 '| History | Seed | Round 1 | Round 2 | Round 3 |','|---|---|---|---|---|');
for(const [j,h] of f.histories.entries()){
 const line=r.audits[j<48?0:1].links[h.id];
 const statuses=f.predictions.map(p=>{
  const k=r.answers[j].findIndex((y,k)=>p.recursive[j][k]!==y);
  return k<0?'✓':'Step '+(k+1);
 });
 lines.push(`| [${h.id}](Held${h.tickets.length}.lean#L${line}) | ${statuses.join(' | ')} |`);
}
mkdirSync('build/45',{recursive:true});
writeFileSync('build/45/DASHBOARD.md',lines.join('\n')+'\n');
