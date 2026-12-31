import {digest} from '../economics/format.mjs';
import {relations,actions} from '../semantics54/logic.mjs';
import {blank,choose,decode,lookup,matrix,update} from '../active55/learn.mjs';
import {plan,possible,validate} from '../active55/planner.mjs';
import data from '../active55/summary.json' with {type:'json'};
import diagnostics from '../active55/diagnostics.json' with {type:'json'};
import training from '../active55/training.json' with {type:'json'};
import features from '../active55/pool-votes.json' with {type:'json'};
import held from '../active55/held-votes.json' with {type:'json'};
import manifest from '../active55/manifest.json' with {type:'json'};
import bounds from '../active55/bounds.json' with {type:'json'};
import receipt from '../active55/receipt.json' with {type:'json'};
const git='https://github.com/adecker-web/icp-governance-lab';
const src=git+'/blob/main/governor/active55/';
const counts=[0,6,12,24],sets=['related','distant'];
const pct=(n,d)=>(100*n/d).toFixed(1)+'%';
const rate=z=>pct(z.right,z.n);
const line=(k,v)=>`<div class="line47"><span>${k}</span>${v}</div>`;
const tag=i=>`<span class="tag51 ${actions[i]}">${actions[i]}</span>`;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function verify55(){
 const all=[data,diagnostics,training,features,held,manifest,bounds];
 const id=await digest(new TextEncoder().encode(JSON.stringify(all)));
 if(id!=='a7f7b31e8e41b68adb7c1497dfefd55a387ebf81059262e35b99728ce462268e')throw Error('Archive mismatch');
 const bytes=Uint8Array.from(atob(receipt.checkpoint),x=>x.charCodeAt(0));
 if(await digest(bytes)!==manifest.model)throw Error('Checkpoint mismatch');
 const pool=matrix(features.calls),model=blank(),stages=[blank()];
 for(const r of training.records){
  const pick=choose(model,pool);
  if(pick.i!==r.i||!eq(pick.prior,r.prior)||validate(r.log)!==r.result)throw Error('Invalid training evidence');
  update(model,pool,pick.i,r.result,r.log.length);
  if(counts.includes(model.index.length))stages.push(structuredClone(model));
 }
 const cert=decode(bytes);
 if(!eq(model,cert))throw Error('Learning replay failed');
 stages[3]=cert;
 for(const split of sets)for(const row of data[split].rows){
  const p=lookup(cert,pool,row.s,held.calls[row.s]);
  if(p.m!==row.m||p.gap!==row.gap||!eq(p.prior,row.prior))throw Error('Held replay failed');
 }
 return {pool,stages};
}
function render(){
 return `<section class="intro47" aria-label="Study results">
  <div><div class="kicker">Related wording</div><h2>${rate(data.related.current)}</h2>
   <p>Up from 75.5%. Choosing 24 phrases beat 31 of 32 random samples and missed the 95% target.</p></div>
  <div><div class="kicker">More distant wording</div><h2>${rate(data.distant.current)}</h2>
   <p>Unchanged. The new reader repeated all 36 of the old model’s interpretations.</p></div>
  <div class="bars47"><h3>Questions for 24 training rules</h3>
   ${line('Ask every question three times','<b>216</b>')}
   ${line('Phase 54','<b>123</b>')}
   ${line('Phase 55','<b>114</b>')}
   <p>All 24 rules recovered despite 14 false replies, with at most one per rule.</p></div>
 </section>
 <p class="scope47">The SSGI Training Lab tested 108 new phrases at three payment amounts each. The 90-day reviewer is unchanged. All examples use simulated evidence.</p>
 <section class="box47" aria-labelledby="learning55">
  <div class="kicker">01 &nbsp; / &nbsp; Replay the training</div>
  <h2 id="learning55">Can the model recognize a spending cap?</h2>
  <p>Switch between two ways of stating a limit of 100. Select a training stage to see what changed.</p>
  <div id="sets55" class="modes52" role="group" aria-label="Test set">
   <button type="button">Related wording</button><button type="button">More distant wording</button>
  </div>
  <div id="stages55" class="stages49" role="group" aria-label="Number of training phrases">
   ${counts.map(n=>`<button type="button"><small>${n} phrases</small><b></b><meter min="0" max="100" aria-label="Decision accuracy"></meter><span></span></button>`).join('')}
  </div>
  <div class="controls47 pick55">
   <label>Test phrase<select id="phrase55"></select></label>
   <label>Claim<select id="amount55"><option>99</option><option>100</option><option selected>101</option></select></label>
   <button id="error55" type="button">Next model error</button>
  </div>
  <div class="detail49 case51 language53">
   <div><b id="prompt55"></b><p id="expect55"></p><p id="policy55"></p></div>
   <div id="reads55" aria-live="polite"></div>
  </div>
  <p class="scope47" id="explain55" aria-live="polite"></p>
  <p class="micro">The browser replays learned weights against saved model inputs. Each percentage covers all three amounts for the entire selected test set. These checks cannot move funds.</p>
 </section>
 <section class="box47" aria-labelledby="askTitle55">
  <div class="kicker">02 &nbsp; / &nbsp; Test the evidence</div>
  <h2 id="askTitle55">Can one false reply change the rule?</h2>
  <p>Question the selected phrase, even if the model was confident. The planner sees the model’s preference and past replies. A simulated authority answers one question at a time.</p>
  <div class="detail49 case51 game54">
   <div><div id="number55" class="kicker"></div><h3 id="ask55" aria-live="polite"></h3>
    <p id="which55"></p>
    <div class="modes52"><button type="button" id="truth55">Answer truthfully</button><button type="button" id="lie55">Give a false reply</button>
     <button type="button" id="finish55">Finish truthfully</button></div>
    <button type="button" id="restart55">Start over</button>
   </div>
   <div aria-live="polite"><div id="remaining55"></div><div id="chips55"></div><p id="verdict55"></p></div>
  </div>
  <ol id="log55"></ol>
  <p class="micro">The search discards a rule on its second contradiction. It accepts only a unique survivor. The six-question guarantee requires a fixed rule from this set, known question identities and at most one false reply. Two lies can certify the wrong rule.</p>
 </section>
 <section class="box47" aria-labelledby="compare55">
  <div class="kicker">03 &nbsp; / &nbsp; Comparison</div><h2 id="compare55">What did the questions buy?</h2>
  <p>The first four rows use no test answers. The final two check the least certain third of phrases after training. The cautious approach defers everything else.</p>
  <div class="controls47"><label>Test set<select id="compareSet55"><option value="0">Related wording</option><option value="1">More distant wording</option></select></label></div>
  <table id="table55" class="rank49"><thead><tr><th>Method</th><th>Correct</th><th>Unsafe approvals</th><th>False holds</th><th>Deferred</th></tr></thead><tbody></tbody></table>
  <p id="finding55"></p><p id="trade55"></p>
  <details><summary>Compare equal budgets and uncertainty scores</summary>
   <p>At the same 114 training replies, the active learner beat 31 of 32 random runs on related phrases. On distant wording it beat one, tied 29 and lost two. This additional comparison allows each random run to finish as many labels as it can afford.</p>
   <p>After training, reviewing 24 related phrases found 11 misreadings in 117 questions. With those same 117 questions, random review found 7.1 on average. Reviewing 12 distant phrases found seven in 58 questions. Random review found 7.4 on average with 58 questions.</p>
   <p>One confident mistake was reading an inclusive ceiling as a minimum. The uncertainty score missed it. The score gap ranks competing choices and has no probability interpretation.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Reproduction</div><h2>How the results were checked</h2>
  <p>The model chose training phrases using uncertainty and word overlap. The Training Lab replayed each choice and learned from verified replies. The underlying language model remained frozen. Related phrases intentionally share wording with the training pool.</p>
  <p>The planner minimizes average question count for its assumed weights and error timing, subject to a six-question limit. An independent search checked the cost. ${bounds.lean.declarations} Lean proofs cover the evidence rules, cost identities and individual learning steps.</p>
  <p class="micro">The browser checks data and replays the certified weights. Public workflows verify the Training Lab receipt and reproduce the experiment. The exercise has no voting authority.</p>
  <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?semantics54">Phase 54 ↗</a><a href="${src}README.md">Study and code ↗</a><a href="${src}PROTOCOL.md">Test plan ↗</a><a href="${src}receipt.json">Receipt ↗</a><a href="${src}Evidence55.lean">Lean proofs ↗</a><a href="${git}/actions/workflows/icp-active55-verify.yml">Verification runs ↗</a></div>
 </section>`;
}
export async function startActive55(doc,win,_id,_open,load=verify55){
 const $=id=>doc.getElementById(id);
 const say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p55');
 doc.title='Learning from questions · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 55</div>
  <h1>Learning from questions</h1><p>Can the model choose which payment rules to check and learn from the answers?</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulation · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body55" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved data or model did not pass verification.');return;
 }
 $('body55').innerHTML=render();
 const controls=[...$('stages55').children],splitButtons=[...$('sets55').children];
 let stage=3,split=0,set,row,reading;
 let tree,log,used;
 function describe(j){return 'Should a claim of '+(99+j)+' pass against a limit of 100?';}
 function show(){
  const done=!Array.isArray(tree),left=possible(log);
  say('which55','The claim '+row.s+' the limit.');
  say('number55',done?log.length+' replies received':'Question '+(log.length+1)+' of at most 6');
  say('ask55',done?'Recovered rule · '+relations[tree]:describe(tree[0]));
  $('remaining55').innerHTML=line('Possible rules','<b>'+left.length+' of 6</b>')+line('False replies','<b>'+Number(used)+' of 1</b>');
  $('chips55').innerHTML=relations.slice(1).map((s,i)=>`<span class="${left.includes(i+1)?'live55':'out55'}">${s}</span>`).join('');
  $('log55').replaceChildren();
  for(const [k,[j,b]] of log.entries()){
   const li=doc.createElement('li');
   li.textContent=describe(j)+' '+(b?'Yes':'No')+(b!==((row.y>>j)&1)?' · false reply':'');
   $('log55').append(li);
  }
  $('truth55').disabled=done;$('lie55').disabled=done||used;$('finish55').disabled=done;
  say('verdict55',done?(tree===reading.m?'The evidence confirms the selected model’s reading.':'The evidence corrects the selected model’s reading. The saved weights stay fixed.'):
   'Only one surviving rule can be certified.');
 }
 function restart(){
  tree=plan(reading.prior).tree;used=false;log=[];show();
 }
 function next(lie){
  if(!Array.isArray(tree)||lie&&used)return;
  const j=tree[0],v=((row.y>>j)&1)^Number(lie);
  used=used||lie;
  log.push([j,v]);tree=tree[1+v];
  if(!Array.isArray(tree)&&(validate(log)!==tree||row.y!==tree))throw Error('Incorrect recovery');
 }
 $('truth55').onclick=()=>{next(false);show()};
 $('lie55').onclick=()=>{next(true);show()};
 $('finish55').onclick=()=>{while(Array.isArray(tree))next(false);show()};
 $('restart55').onclick=restart;
 function renderAmount(){
  const j=Number($('amount55').value)-99;
  const judge=m=>m&(1<<j)?0:1;
  const d=judge(reading.m),y=judge(row.y);
  $('reads55').innerHTML=line('Phase 54 · '+relations[row.base],tag(judge(row.base)))+
   line(counts[stage]+' phrases · '+relations[reading.m],tag(d))+
   line('Reference · '+relations[row.y],tag(y));
  say('explain55',reading.m===row.y?(row.base===row.y?
   'Both readers agree with the reference at all three amounts.':'The selected model corrected the old reading. Try an earlier training stage to see when it changed.'):
   d===y?'The decision happens to agree at this amount. At least one other amount exposes the error.':
   d===0?'The model would approve an invalid claim. Try asking for evidence below.':
   'The model would hold a valid claim. Try asking for evidence below.');
 }
 function select(){
  controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
  row=set.rows[$('phrase55').selectedIndex];
  reading=lookup(lab.stages[stage],lab.pool,row.s,held.calls[row.s]);
  say('prompt55','Approve when the claim '+row.s+' the limit.');
  say('expect55','Limit · 100   /   Score gap · '+reading.gap.toLocaleString('en-US'));
  const picked=set.evidence.records.some(t=>t.i===$('phrase55').selectedIndex);
  say('policy55',stage!==3?'Evidence selection was measured after 24 training phrases.':picked?
   'Selected for verification. The model ranked this phrase among the least certain third.':
   'Skipped by uncertainty ranking. The cautious policy would defer this claim.');
  renderAmount();restart();
 }
 function change(i){
  split=i;set=data[sets[i]];
  splitButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===split)));
  controls.forEach((b,j)=>{
   const c=set.curve[j];
   b.querySelector('b').textContent=rate(c);
   b.querySelector('meter').value=100*c.right/c.n;
   b.querySelector('span').textContent=c.exact+' of '+c.phrases+' rules';
  });
  $('phrase55').innerHTML=set.rows.map((x,n)=>`<option value="${n}">${x.s}</option>`).join('');
  $('phrase55').selectedIndex=set.rows.findIndex(x=>x.s===(i?diagnostics.distant.mostConfidentMiss.s:'has a permitted maximum of'));
  $('compareSet55').value=String(i);table();select();
 }
 splitButtons.forEach((b,i)=>b.onclick=()=>change(i));
 controls.forEach((b,i)=>b.onclick=()=>{stage=i;select()});
 $('phrase55').onchange=select;
 $('amount55').onchange=renderAmount;
 $('error55').onclick=()=>{
  for(let n=1;n<=set.rows.length;n++){
   const k=($('phrase55').selectedIndex+n)%set.rows.length,t=set.rows[k];
   if(lookup(lab.stages[stage],lab.pool,t.s,held.calls[t.s]).m!==t.y){
    $('phrase55').selectedIndex=k;select();return;
   }
  }
 };
 function table(){
  const i=Number($('compareSet55').value),s=data[sets[i]],e=s.evidence;
  const mean=k=>s.random.reduce((a,r)=>a+r.at(-1)[k],0)/s.random.length;
  const random={n:s.current.n,right:mean('right'),unsafe:mean('unsafe').toFixed(1),holds:mean('holds').toFixed(1),defer:0};
  const labels=['Phase 54','Random 24 · mean','Active 24','All 72 trained','Check a third','Verified only'];
  $('table55').querySelector('tbody').innerHTML=[s.paired,random,s.current,s.full,e.mixed,e.guarded].map((z,k)=>
   `<tr class="${k===2?'focus49':''}"><th scope="row">${labels[k]}</th><td>${rate(z)}</td><td>${z.unsafe}</td><td>${z.holds}</td><td>${z.defer}</td></tr>`).join('');
  say('finding55',i?'The learner kept exactly the same readings as Phase 54. Even training on all 72 phrases left accuracy at 60.2%.':
   'The active model got 184 of 216 decisions right. Training on all 72 phrases reached 97.2% and still made one unsafe approval. That comparison used three times as many labels.');
  say('trade55','Checking '+e.records.length+' phrases found '+e.errors+' errors. Relying on the model for the rest left '+e.mixed.unsafe+' unsafe approvals. Requiring verified evidence removed those approvals and deferred '+e.guarded.defer+' of '+e.guarded.n+' decisions. Deferred cases count against accuracy.');
 }
 $('compareSet55').onchange=table;
 change(0);$('body55').hidden=false;say('health','Study data checked');$('signal').className='good';
}
