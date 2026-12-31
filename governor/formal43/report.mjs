import {writeFileSync,mkdirSync} from 'node:fs';
import {trial,review,tasks,receipt,source} from './review.mjs';

export function dashboard({rows,router,raw,checked,typed,positive},evidence,src){
 const call=x=>x?'Accept':'Hold';
 const frac=v=>v+' / '+rows.length;
 const number=n=>n.toLocaleString('en-US');
 const url='https://github.com/adecker-web/icp-governance-lab';
 const file=src.repository+'/blob/'+src.revision+'/tla/';
 const text=[
 '# Phase 43 · Formal verification',
 '',
 '**SSGI Training Lab**  ·  Research only  ·  Dec 31, 2026',
 '',
 '[Open the interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?formal43) · [Code and weights](README.md) · [Reproduce the run]('+url+'/actions/workflows/icp-formal43-verify.yml) · [Phase 42](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?expert42)',
 '',
 '## Can the governor justify each decision?',
 '',
 'The model alone accepted '+raw.unsafe+' invalid claims. With evidence checks the system accepted none and held back '+checked.miss+' valid withdrawals. Where a trusted operation type is available, use the rule directly and keep model interpretation advisory.',
 '',
 '| Decision method | Correct | Accepted invalid claims | Held valid claims |',
 '| --- | ---: | ---: | ---: |',
 ...[['Model alone',raw],['Model with evidence',checked],['Structured rule alone',typed]].map(([name,s])=>'| '+name+' | '+frac(s.right)+' | '+s.unsafe+' / '+(rows.length-positive)+' | '+s.miss+' / '+positive+' |'),
 '',
 'The model selected the right subject on **'+frac(router)+'** questions. The structured rule implements the same specification as the reference answers. Its perfect agreement checks consistency. The 48 prompts are internal examples from the same eight families used to train the two classifiers on '+trial.trained+' prompts.',
 '',
 '## Accounting proofs and three state searches',
 '',
 '| Check | Result | Limits |',
 '| --- | ---: | --- |',
 '| [Lean 4 accounting](Exit.lean) | '+evidence.lean.theorems.length+' theorems | Finite histories with authenticated inputs and a safe opening book |',
 '| [Lean execution](Audit.lean) | '+evidence.lean.rows+' cases | Independent comparison of post-state balances |',
 ...[...evidence.upstream,evidence.exit[0]].map((x,i)=>'| ['+['DFINITY NNS','DFINITY SNS','SSGI handover'][i]+']('+(i<2?file+x.name+'/Governance.tla':'Exit.tla')+') | '+number(x.distinct)+' states | Depth '+x.depth+' · '+(i===2?'six tickets':'bounded Full_Invariant')+' |'),
 '',
 'The two DFINITY runs each reached a funded neuron. Deadlock checks were disabled on these two models. TLC warns that the SNS PlusCal source changed after translation. Only the published TLA+ was checked. The proposed staking exit is a separate SSGI model.',
 '',
 '## Handover traces',
 '',
 'Each of the five injected errors produced the expected failure. The last trace shows one possible settlement order. It gives no guarantee of eventual payment.',
 '',
 ...evidence.exit.slice(1).flatMap((r,i)=>['<details><summary>'+['1 · Rewards continue after handover','2 · Reuse of a settled ticket','3 · nICP draws from cICP backing','4 · Principal withdrawal mints ICP','5 · Provider expense counted as burn','6 · Successful settlement path'][i]+'</summary>','','**'+r.property+'** · '+r.steps.join(' → '),'','</details>','']),
 '## Inspect the four routing mistakes',
 '',
 ...rows.filter(q=>!q.bound).flatMap(q=>['**'+q.id+'** · '+q.text+' '+q.detail.trim()+'  ','The model chose '+tasks[q.route]+' instead of '+tasks[q.expected]+'. The resulting hold was '+(q.valid?'a missed valid claim.':'correct.')+' '+q.why,'']),
 '## Inspect all 48 claims',
 '',
 'Expand a subject to compare the decision methods. A hold sends a request for review. All amounts are illustrative units.',
 '',
 ...tasks.flatMap((subject,i)=>{
  const cases=rows.filter(r=>r.expected===i);
  return ['<details><summary>'+subject+' · '+cases.filter(r=>r.passed===r.valid).length+' of 6 correct with evidence</summary>','',
   '| ID | Claim | Model | Checked | Rule |','| --- | --- | --- | --- | --- |',
   ...cases.map(q=>'| '+q.id+' | '+q.text+' '+q.detail.trim()+' | '+call(q.raw)+' | '+call(q.passed)+' | '+call(q.typed)+' |'),
   '','</details>',''];
 }),
 '## Scope',
 '',
 'Seven live SSGI departments matched all 24,576 locally computed advisory votes. The departments have a shared operator. Their votes have no effect on the decisions above.',
 '',
 'No live funds or governance powers are involved. No deployment of the staking exit, protocol implementation proof or price projection follows from this experiment.',
 '',
 '[Proof record](formal.json) · [Predictions](trial.json) · [Trained parameters](weights.json) · [Protocol](PROTOCOL.md) · [Test set](exam.txt)',''];
 return text.join('\n');
}
mkdirSync('build/43',{recursive:true});
writeFileSync('build/43/DASHBOARD.md',dashboard(await review(),receipt,source));
