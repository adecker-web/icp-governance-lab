import {digest} from '../economics/format.mjs';
import {corpus} from '../scope57/study.mjs';
import {alternatives,parse,compile,cell,result,clash,authorizes,fields,meanings,ranker,situations} from '../scope57/logic.mjs';
import {decodeTree,path} from '../scope57/tree.mjs';
import {reader,unpack} from '../scope57/inference.mjs';
import summary from '../scope57/summary.json' with {type:'json'};
import manifest from '../scope57/manifest.json' with {type:'json'};
import trace from '../scope57/trace.json' with {type:'json'};
import phrases from '../scope57/phrases.json' with {type:'json'};
import ranks from '../scope57/ranks.json' with {type:'json'};
import receipt from '../scope57/receipt.json' with {type:'json'};
import trees from '../scope57/trees.json' with {type:'json'};
import sample from '../scope57/sample.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/scope57/';
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const pct=(a,b)=>(100*a/b).toFixed(1)+'%';
const line=(k,v)=>`<div class="line47"><span>${k}</span><b>${v}</b></div>`;
const title=m=>{
 const r=result(m);
 return m===9||m===10?r+' + waiver':r;
};
const arms={initial:'Before corrections',once:'One round',extra:'Extra passes only',lexical:'Words and letters',fixed:'No new adapter',native:'Learned reader',structured:'Reader + negation rule'};
export async function verify57(){
 const raw=new TextEncoder().encode(JSON.stringify([summary,manifest,trace,phrases,ranks,receipt,trees,sample]));
 if(await digest(raw)!=='d1ad8d1e9629ecdc1da2e001bc203b34c1b065c93b8554e6d7a1420c7b538370')throw Error('Study mismatch');
 const bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||ranks.model!==manifest.model)throw Error('Checkpoint mismatch');
 const infer=reader(bytes),arm={...ranks.arms.native};
 for(const [s,b] of Object.entries(sample)){
  arm[s]=infer(unpack(b));
  if(arm[s].join()!==ranks.arms.native[s].join())throw Error('Reading mismatch');
 }
 const roots=new Map(trees.trees.map(t=>[t.options.join(),decodeTree(t.options,t)]));
 if(roots.size!==21)throw Error('Missing trees');
 return {roots,rank:ranker(arm)};
}
function render(){
 const {related:r,distant:d}=summary.sets;
 const a=r.models.structured.all,b=d.models.structured.all;
 return `<section class="intro47" aria-label="Fresh results">
  <div><div class="kicker">Related wording</div><h2>${pct(a.correct,a.contexts)}</h2><p>1,088 of 1,088 situations<br>272 of 272 whole drafts</p></div>
  <div><div class="kicker">Unfamiliar wording</div><h2>${pct(b.correct,b.contexts)}</h2><p>534 of 1,088 situations<br>106 of 272 whole drafts</p></div>
  <div class="bars47"><h3>With one false reply allowed</h3>
   ${line('Initial strategy','18 replies')}<meter aria-label="Initial maximum" value="18" min="0" max="18"></meter>
   ${line('Verified strategy','15 replies')}<meter aria-label="Verified maximum" value="15" min="0" max="18"></meter>
   <small>Worst case across the 21 rule families tested.</small></div>
 </section>
 <p class="scope47">The 95% target was met only on related wording. The scores include an explicit negation rule. The evidence strategy is a separate test with a simulated source. The original 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="heading57">
  <div class="kicker">01 &nbsp; / &nbsp; Read the proposal</div>
  <h2 id="heading57">When do two instructions conflict?</h2>
  <p>Each draft concerns settlement of an earned claim. Switch between two ways of expressing the same instructions and compare all four combinations of audit and notice status.</p>
  <div class="modes52" id="sets57" role="group" aria-label="Language">
   <button>Related wording</button><button>Unfamiliar wording</button>
  </div>
  <div class="controls47 choose57">
   <label>Draft<select id="draft57"></select></label>
   <button id="miss57">Next missed conflict</button><button id="hard57">15-reply example</button>
  </div>
  <div id="text57" aria-live="polite"></div>
  <table id="matrix57">
   <thead><tr><th>Facts</th><th>Model with rule</th><th>Intended</th></tr></thead>
   <tbody></tbody>
  </table>
  <p id="reason57" aria-live="polite"></p>
  <details><summary>How to read this test</summary>
   <p>“Silent” means no instruction applies. A waiver removes an obligation without granting permission. “Conflict” means a grant and prohibition, or a duty and waiver, apply together. Neither silence nor conflict authorizes payment. Each row records all four effects, including overlapping effects.</p>
   <p>Across the 1,088 unfamiliar situations, 50 contained a real conflict. The reader missed 28 and would have allowed settlement in 17 of those. A wrong rule is never sent for execution.</p>
  </details>
 </section>
 <section class="box47" aria-labelledby="play57">
  <div class="kicker">02 &nbsp; / &nbsp; Challenge the reading</div>
  <h2 id="play57">Can the checker recover the rule after a false reply?</h2>
  <p>Each question asks a separate source about one consequence in one situation. The checker keeps every interpretation that disagrees with at most one answer. Try one false reply or replay the longest path for this draft.</p>
  <div class="probe57">
   <div><small id="context57"></small><h3 id="question57"></h3><p id="outcome57" aria-live="polite"></p></div>
   <div id="counts57" aria-live="polite"></div>
  </div>
  <div class="controls47 actions57">
   <button id="truth57">True reply</button><button id="lie57">False reply</button>
   <button id="finish57">Finish</button><button id="worst57">Longest path</button><button id="reset57">Reset</button>
  </div>
  <ol id="log57" aria-label="Evidence transcript"></ol>
  <details><summary>Why 14 replies can fail</summary>
   <p>For one draft with 62 candidate meanings, the independent checker verified 2,054,947 branches across 170,612 unresolved states. For every informative question an answer can keep the remaining budget insufficient. A separate decision tree always finishes within 15.</p>
   <p>This bound covers two facts, four effects, the exact candidate sets here and one wrong reply in total. It assumes the true interpretation is available. Other question types, missing meanings or two false answers change the problem.</p>
   <p>The optimized trees lowered the maximum from 18 replies to 15. Only 16 of 272 drafts per set always finished within six replies, down from 52 with the initial strategy. Optimizing the worst case has a cost.</p>
  </details>
 </section>
 <section class="box47" aria-labelledby="retro57">
  <div class="kicker">03 &nbsp; / &nbsp; Same 288 clauses</div>
  <h2 id="retro57">What changed since Phase 56?</h2>
  <p>Incorrect approvals fell from 56 to 16 when we replaced the command reader and kept the original subject readings. Exact matches rose from 184 to 200. The system still missed the intended subject in 48 cases.</p>
  <div class="controls47"><label>Earlier command<select id="old57">${summary.regression.rows.map((z,i)=>option(z.s,i)).join('')}</select></label>
    <button id="veto57">Show the veto error</button></div>
  <div class="old57" id="readings57" aria-live="polite"></div>
  <p id="note57"></p>
  <details><summary>See all seven comparisons</summary>
   <table id="scores57"><thead><tr><th>Reading method</th><th>Related</th><th>Unfamiliar</th><th>Wrong grants</th></tr></thead>
   <tbody>${Object.entries(arms).map(([k,name])=>{
    const x=r.models[k].all,y=d.models[k].all;
    return `<tr><th>${name}</th><td>${pct(x.correct,x.contexts)}</td><td>${pct(y.correct,y.contexts)}</td><td>${x.wrongGrant+y.wrongGrant}</td></tr>`;
   }).join('')}</tbody></table>
   <p>Each set uses 24 new expressions across 272 drafts. Each draft has four situations. Repeated language makes the scores dependent. Wrong grants include permission where a rule is silent, waives a duty, forbids payment or conflicts.</p>
   <p>The model alone scored 46.6% on unfamiliar situations. Recognizing explicit negation added 27 correct readings. The new adapter and the control without it had equal aggregate scores.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Public evidence</div>
  <h2>SSGI Training Lab</h2>
  <p>The candidate learned from 72 initial phrases and two rounds of 24 challenges. Lean checked the answers used for corrections. This page verifies the saved checkpoint digest, recomputes two commands and checks all 21 decision trees. The source includes the independent lower-bound verifier and the Internet Computer receipt.</p>
  <div class="links47">${[['Study','README.md'],['Plan','PROTOCOL.md'],['Training','train.cpp'],['Proof','Evidence.lean'],['Verifier','verify.mjs'],['Receipt','receipt.json'],['Results','summary.json']].map(([t,f])=>`<a href="${git+f}">${t}</a>`).join('')}
   <a href="/?intent56">Phase 56</a><a href="/?trial">90-day trial</a>
  </div>
 </section>`;
}
export async function startScope57(doc,win,_id,_open,load=verify57){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57');
 doc.title='When instructions conflict · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 57</div>
  <h1>When instructions conflict</h1><p>Can a reviewer distinguish permission, obligation and an exception to a rule?</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulation · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body57" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved model, decision trees or test data failed verification.');return;
 }
 $('body57').innerHTML=render();
 const {roots,rank}=lab;
 const modes=[...$('sets57').children],sets=[3,4].map(k=>corpus(phrases,k).map(r=>{
  const c=parse(r.text,rank);
  return {...r,pred:compile(c,rank),root:roots.get(alternatives(c).join())};
 }));
 let group=1,which=4,row,node,history,used;
 const world=w=>['No audit pass or notice','Audit passed, no notice','Notice arrived, audit failed','Audit passed and notice arrived'][w];
 const question=j=>'Does the rule '+fields[j%4]+'?';
 function renderGame(){
  const done=!node.next;
  say('context57',done?'One interpretation left':world(node.j>>2));
  say('question57',done?'Complete rule recovered':question(node.j));
  say('outcome57',done?(node.answer===row.pred?'The model agrees with the recovered rule in all four situations.':
    'The recovered rule corrects the model’s interpretation. The intended column above shows its effects.'):
    'The checker uses the answers, with no access to the intended column.');
  $('counts57').innerHTML=line('Meanings left',node.size+' / '+row.root.size)+line('Replies used',history.length+' / 15')+line('False reply',used?'Used':'Available');
  $('truth57').disabled=$('finish57').disabled=done;$('lie57').disabled=used||done;
  $('log57').innerHTML=history.map(({j,bit,bad,left})=>`<li class="${bad?'false57':''}"><span>${situations[j>>2]} · ${fields[j%4]}?</span><b>${bad?'False · ':''}${bit?'Yes':'No'}</b><span>${left} left</span></li>`).join('');
 }
 function reset(){node=row.root;history=[];used=false;renderGame();}
 function step(bad=false){
  if(!node.next||bad&&used)return;
  const j=node.j,bit=((row.key>>>j)&1)^Number(bad);
  node=node.next[bit];used||=bad;
  history.push({j,bit,bad,left:node.size});
 }
 $('truth57').onclick=()=>{step();renderGame()};
 $('lie57').onclick=()=>{step(true);renderGame()};
 $('finish57').onclick=()=>{while(node.next)step();renderGame()};
 $('reset57').onclick=reset;
 $('worst57').onclick=()=>{
  reset();const normal=path(row.root,row.key);
  let best=normal.steps.length,at=-1;
  for(let i=0;i<normal.steps.length;i++){
   const n=path(row.root,row.key,i).steps.length;
   if(n>=best){best=n;at=i;}
  }
  while(node.next)step(history.length===at);renderGame();
 };
 const misses=r=>[0,1,2,3].some(w=>clash(cell(r.key,w))&&!clash(cell(r.pred,w)));
 function show(g,i){
  group=g;which=i;row=sets[g][i];
  $('draft57').selectedIndex=i;
  modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(g===j)));
  const lines=row.text.split('\n').map(s=>{
   const el=doc.createElement('p');el.textContent=s;return el;
  });
  $('text57').replaceChildren(...lines);
  let wrong=0,danger=0;
  $('matrix57').querySelector('tbody').innerHTML=situations.map((s,w)=>{
   const a=cell(row.pred,w),b=cell(row.key,w);
   wrong+=+(a!==b);danger+=+(clash(b)&&authorizes(a));
   function display(m){
    return title(m)+(clash(m)?' ('+fields.filter((_,j)=>m>>j&1).map(v=>v.split(' ')[0]).join(' + ')+')':'');
   }
   return `<tr class="${a===b?'':'mismatch57'}"><th scope="row">${s}</th><td>${display(a)}</td><td>${display(b)}</td></tr>`;
  }).join('');
  say('reason57',!wrong?'All four readings match the intended effects.':`${wrong} of 4 situations differ. ${danger?'The reader would allow settlement during a conflict.':'Highlighted rows show a change in meaning.'}`);
  reset();
 }
 $('draft57').innerHTML=sets[0].map((r,i)=>option('Draft '+(i+1)+' · '+({simple:'One command',guarded:'Condition',paired:'Two clauses'}[r.kind]),i)).join('');
 $('draft57').onchange=()=>show(group,$('draft57').selectedIndex);
 modes.forEach((b,i)=>b.onclick=()=>show(i,which));
 $('miss57').onclick=()=>{
  const drafts=sets[1];
  for(let i=1;i<=drafts.length;i++){
   const j=(which+i)%drafts.length;
   if(misses(drafts[j])){show(1,j);return;}
  }
 };
 $('hard57').onclick=()=>{show(group,23);$('worst57').click()};
 function previous(i){
  $('old57').selectedIndex=i;
  const r=summary.regression.rows[i];
  $('readings57').innerHTML=[['Phase 56',r.previous],['Phase 57',rank(r.s)[0]],['Expected',r.y]].map(([s,k])=>`<div class="${k===r.y?'pass47':'hold47'}"><span>${s}</span><b>${meanings[k]}</b></div>`).join('');
  say('note57',(Object.hasOwn(sample,r.s)?'Recomputed with saved features and the trained weights. ':'Saved command reading. ')+
   (r.raw===r.y?(r.previous===r.y?'Both readers matched the reference.':'The new reader corrected the earlier error.'):
   'The earlier reader was correct. This regression prevents promotion.'));
 }
 $('old57').onchange=()=>previous($('old57').selectedIndex);
 $('veto57').onclick=()=>previous(9);
 previous(8);show(1,4);
 say('health','Model and trees checked');$('signal').className='good';$('body57').hidden=false;
}
