import {digest} from '../economics/format.mjs';
import {meanings,situations} from '../scope57/logic.mjs';
import {unpack} from '../scope57/inference.mjs';
import {describe,flat,asRanks} from '../concept58/logic.mjs';
import {ensemble} from '../critic59/inference.mjs';
import {reports,guide,pack,challenge,aggregate,readers} from '../critic59/study.mjs';
import {allow,verifier,simulate,describeQuestion} from '../critic59/evidence.mjs';
import manifest from '../critic59/manifest.json' with {type:'json'};
import receipt from '../critic59/receipt.json' with {type:'json'};
import plan from '../critic59/plan.json' with {type:'json'};
import sample from '../critic59/sample.json' with {type:'json'};
import language from '../critic59/language.json' with {type:'json'};
import predictions from '../critic59/predictions.json' with {type:'json'};
import summary from '../critic59/summary.json' with {type:'json'};
import stress from '../critic59/stress.json' with {type:'json'};
import alternate from '../critic59/stress-predictions.json' with {type:'json'};
import harder from '../critic59/stress-summary.json' with {type:'json'};
import beyond from '../critic59/beyond.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/critic59/';
const pct=z=>(100*z.right/z.contexts).toFixed(1)+'%';
const row=(l,v)=>`<div class="line47"><span>${l}</span><b>${v}</b></div>`;
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const panel=(label,s,ok)=>`<div class="${ok?'pass47':'hold47'}"><span>${label}</span><b>${s}</b></div>`;
const modes={previous:'Phase 58',old:'Earlier practice only',fixed:'No new adapter',noscores:'No prior scores',native:'Phase 59',words:'Word critic',letters:'Character critic'};
const answers=['Reader','Word critic','Character critic','Reference'];
const sets=[summary,harder],outputs=[predictions.arms,alternate.arms];
export async function verify59(){
 const archive=[manifest,receipt,plan,sample,language,predictions,summary,stress,alternate,harder,beyond];
 if(await digest(new TextEncoder().encode(JSON.stringify(archive)))!=='1870ec00989d2eaf2679ed4685cfc2ab31059c5eb4777f22ebfc3a6a43ff9e2f')throw Error('Archive mismatch');
 const bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||[predictions,alternate].some(p=>p.model!==manifest.model))throw Error('Model mismatch');
 const infer=ensemble(bytes);
 for(const [s,x] of Object.entries(sample)){
  if(infer(unpack(x)).join()!==readers.map(k=>outputs[0][k][s]).join())throw Error('Inference mismatch');
 }
 const lists=[language.held,stress].map((words,i)=>{
  const rows=reports(words,outputs[i]);
  const z=flat(rows,asRanks(outputs[i].native),false);
  if(JSON.stringify(z)!==JSON.stringify(sets[i].scores.native.all))throw Error('Wrong scores');
  return rows;
 });
 return {lists,open:verifier(plan)};
}
function render(){
 const primary=summary.scores.native.all,hard=harder.scores.native.all;
 return `<section class="intro47" aria-label="Unassisted accuracy and incorrect grants">
 <div><div class="kicker">Primary test</div><h2>${pct(primary)}</h2>
 <p>4,300 of 4,352 situations<br>0 incorrect grants</p></div>
 <div><div class="kicker">Harder wording</div><h2>${pct(hard)}</h2>
 <p>3,392 of 4,352 situations<br>233 incorrect grants</p></div>
 <div class="bars47"><h3>Wrong grants on harder wording</h3>
 ${row('Reader alone',233)}<meter aria-label="Reader alone" max="233" value="233"></meter>
 ${row('All three agree',180)}<meter aria-label="Unanimous grants" max="233" value="180"></meter>
 ${row('With simulated evidence',0)}</div></section>
 <p class="scope47">The same reader took both tests. We added the harder test after the primary one produced no wrong grants. The evidence check uses a separate simulated source. The original 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="compare59">
 <div class="kicker">01 &nbsp; / &nbsp; Inspect a decision</div>
 <h2 id="compare59">Can all three readers agree on a mistake?</h2>
 <p>Each draft concerns an earned claim after a staking handover. The critics learned from different examples using words or character sequences. Choose the facts and compare their readings with the intended rule.</p>
 <div class="modes52" id="sets59" role="group" aria-label="Wording"><button>Primary test</button><button>Harder wording</button></div>
 <div class="controls47 pick59">
 <label>Draft<select id="draft59"></select></label><label>Facts<select id="world59">${situations.map(option).join('')}</select></label>
 <button id="shared59">Next shared error</button></div>
 <div id="text59" aria-live="polite"></div>
 <div class="old57" id="readings59"></div>
 <p id="reason59" aria-live="polite"></p>
 <div class="controls47"><button id="veto59">Valid grant blocked by a critic</button>
 <button id="miss59">Missed valid grant</button><button id="ban59">Misread prohibition</button></div>
 <details><summary>How to interpret the readings</summary>
 <p>Permission or an obligation to pay can authorize settlement. A waiver removes the duty without granting permission. Silence, a ban and a conflict all withhold authorization. The score requires exact agreement on every effect. Two readers can both allow payment while disagreeing about whether it is required.</p>
 <p>Each set has 96 previously unused expressions, 1,088 drafts and four combinations of audit and notice status. A fact is treated as true exactly when the corresponding evidence or finding exists. The templates and facts are supplied. These are correlated simulations of a restricted language.</p></details>
 </section>
 <section class="box47" aria-labelledby="play59">
 <div class="kicker">02 &nbsp; / &nbsp; Verify a proposed grant</div>
 <h2 id="play59">What evidence changes the decision?</h2>
 <p id="counter59"></p>
 <div class="probe57"><div><small id="context59"></small><h3 id="question59"></h3><p id="outcome59" aria-live="polite"></p></div>
 <div id="counts59" aria-live="polite"></div></div>
 <div class="controls47 actions57"><button id="truth59">True reply</button><button id="lie59">False reply</button>
 <button id="finish59">Finish</button><button id="long59">8-reply example</button><button id="reset59">Reset</button></div>
 <ol id="log59" aria-label="Evidence transcript"></ol>
 <details><summary>What happens with two false replies?</summary>
 <p>At most one answer may be false per decision. Two false replies can create an incorrect approval. Across the 233 incorrect proposals on harder wording, a pair of false answers could fool the checker in 230 cases.</p>
 <button id="double59">Replay a two-error failure</button>
 <p>In the replay the condition leaves the clause inactive. Two false “yes” answers suggest that it grants permission. An adversarial source can invalidate the guarantee even if the model appears confident.</p></details>
 <details><summary>Why three or eight questions?</summary>
 <p>A clause can be silent, permit, forbid, require or waive. With two clauses there are 25 possible pairs. The verifier asks about one effect of one clause at a time and retains every explanation within the error budget. A grant needs a nonempty set that unanimously permits payment. An unresolved decision stays on hold.</p>
 <p>For this question set, at most three replies for one clause and eight for two always suffice. The independent search ruled out smaller worst-case budgets. The critics break ties between equally efficient questions. Their predictions never remove candidate explanations.</p></details>
 </section>
 <section class="box47" aria-labelledby="coverage59">
 <div class="kicker">03 &nbsp; / &nbsp; Coverage and tradeoffs</div>
 <h2 id="coverage59">How many valid grants survive?</h2>
 <p>Each test contains 1,300 situations that should authorize settlement. The evidence check only sees proposed grants. A valid grant the reader misses never reaches it.</p>
 <table id="coverageTable59"><thead><tr><th>Method</th><th>Valid grants kept</th><th>Wrong grants</th><th>Valid grants missed</th></tr></thead>
 ${sets.map((set,i)=>`<tbody><tr><th colspan="4">${i?'Harder wording':'Primary test'}</th></tr>${[['reader','Reader alone'],['unanimous','Unanimity'],['short','3 replies at most'],['verified','Full evidence']].map(([k,n])=>{
 const z=set.methods[k];return `<tr><th>${n}</th><td>${z.good.toLocaleString('en-US')}</td><td>${z.bad}</td><td>${z.missed}</td></tr>`;
 }).join('')}</tbody>`).join('')}</table>
 <p>The evidence rows use one planned false reply per decision, with the short run stopping after three replies. With no evidence, the check holds every proposal. With truthful replies on harder wording, the critics reduced questions from 6,099 to 6,073.</p>
 <details><summary>Compare all seven readers and controls</summary>
 <table id="models59"><thead><tr><th>Method</th><th>Primary</th><th>Harder</th><th>Wrong grants on harder test</th></tr></thead>
 <tbody>${Object.entries(modes).map(([k,label])=>`<tr><th>${label}</th><td>${pct(summary.scores[k].all)}</td><td>${pct(harder.scores[k].all)}</td><td>${harder.scores[k].all.wrongGrant}</td></tr>`).join('')}</tbody></table>
 <p>The control without previous score inputs did best on both tests. We retained the reader selected before testing. The new adapter tied the version without it on these metrics. Results describe these drafts only.</p></details>
 </section>
 <section class="box47">
 <div class="kicker">04 &nbsp; / &nbsp; SSGI Training Lab</div><h2>Reproduce the study</h2>
 <p>The page checks the saved checkpoint digest, reruns three expressions through all three models and recomputes both reader scores. The public verifier separately checks the Internet Computer certificates. The proof assumes that the true effects are represented and the source stays within the error budget.</p>
 <div class="links47">${[['Study','README.md'],['Primary plan','PROTOCOL.md'],['Stress plan','STRESS.md'],['Training','train.cpp'],['Lean','Grant.lean'],['Reply bound','verify.mjs'],['Receipt','receipt.json']].map(([t,f])=>`<a href="${git+f}">${t}</a>`).join('')}
 <a href="/?concept58">Phase 58</a><a href="/?trial">90-day trial</a></div></section>`;
}
export async function startCritic59(doc,win,_id,_open,load=verify59){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57','p59');
 doc.title='When all three agree · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 59</div>
 <h1>When all three agree</h1><p>Can independent critics catch a mistaken authorization?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body59" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved model, question policy or study failed verification.');return;
 }
 const {lists,open}=lab;
 $('body59').innerHTML=render();
 const tabs=[...$('sets59').children];
 const selections=lists.map(rows=>rows.map((r,i)=>option(`${i+1} · ${r.kind} · ${r.text.split(' settlement')[0].slice(16)}`,i)).join(''));
 let group=-1,index,w,record,hints,source,n,probe,log,faults;
 function draw(){
  const state=probe.status(),active=allow(hints[0]),pending=active&&state.result==='hold';
  const answered=state.result==='grant'?'Grant confirmed':'Grant blocked';
  say('context59',`Draft ${index+1} · ${situations[w]} · ${faults>1?'Error limit exceeded':'Simulated evidence'}`);
  say('question59',!active?'No grant proposed':pending?describeQuestion(state.j):faults>1?'Incorrect grant after two false replies':answered);
  say('outcome59',!active?'The evidence check applies to proposed grants only. Choose another case to run it.':
   pending?'On hold. A possible interpretation still rules out payment.':
   faults>1?'The checker accepted two false answers. This violates the one-error assumption.':
   state.result==='grant'?'Every surviving explanation permits settlement.':'No surviving explanation authorizes settlement.');
  $('counts59').innerHTML=row('Explanations left',state.size+' / '+(n===1?5:25))+row('Replies used',log.length+' / '+probe.limit)+row('False replies',faults+' / 1');
  $('truth59').disabled=$('finish59').disabled=!pending;
  $('lie59').disabled=!pending||faults>0;
  $('log59').innerHTML=log.map(v=>`<li class="${v.bad?'false57':''}"><span>${describeQuestion(v.j)}</span><b>${v.bad?'False · ':''}${v.bit?'Yes':'No'}</b><span>${v.left} left</span></li>`).join('');
 }
 function reset(){probe=open(n,hints);log=[];faults=0;draw()}
 function reply(bad){
  const s=probe.status();
  if(s.result!=='hold')return;
  const j=s.j,bit=(source>>j&1)^Number(bad);
  const z=probe.reply(j,bit);faults+=+bad;
  log.push({j,bit,bad,left:z.size});
 }
 function show(set,i,world){
  if(group!==set)$('draft59').innerHTML=selections[set];
  group=set;index=i;w=world;
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===group)));
  $('draft59').selectedIndex=i;$('world59').selectedIndex=w;
  record=lists[group][i];hints=guide(record,w);source=pack(record.ref,w);n=record.ref.bits.length;
  $('text59').innerHTML=record.text.split('\n').map((t,j)=>`<p><small>${j+1}</small>${t}</p>`).join('');
  const label=t=>describe(aggregate(t));
  $('readings59').innerHTML=[...hints,source].map((t,j)=>panel(answers[j],label(t),aggregate(t)===aggregate(source))).join('');
  const ok=allow(source),unanimous=hints.every(allow);
  const msg=allow(hints[0])?ok?(unanimous?'All three support a valid grant.':'Requiring unanimity would block a valid grant.'):
   unanimous?'All three would approve incorrectly.':'A critic challenges the incorrect grant.':
   ok?'The reader missed a valid grant.':'The reader correctly withholds permission.';
  say('reason59',msg+(hints.every(t=>aggregate(t)===aggregate(source))?'':' The amber readings differ from the intended effects.'));
  const c=challenge(record.text,outputs[group].native,w);
  say('counter59',c?`One alternative would change the result. If “${c.edits[0][0]}” means “${meanings[c.edits[0][2]]}” instead of “${meanings[c.edits[0][1]]},” the draft would no longer authorize settlement. Ask about the individual effects to check the proposed grant.`:
   'This case has no proposed grant to challenge. A simulated source can answer questions about individual clauses in other drafts.');
  reset();
 }
 tabs[0].onclick=()=>show(0,...summary.examples.overruled);
 tabs[1].onclick=()=>show(1,612,0);
 $('draft59').onchange=()=>show(group,$('draft59').selectedIndex,w);
 $('world59').onchange=()=>show(group,index,$('world59').selectedIndex);
 $('shared59').onclick=()=>{
  for(let j=1;j<=lists[1].length;j++){
   const i=group?(index+j)%lists[1].length:j-1;
   for(let k=0;k<4;k++){
    const draft=lists[1][i];
    if(!allow(pack(draft.ref,k))&&guide(draft,k).every(allow)){show(1,i,k);return}
   }
  }
 };
 $('veto59').onclick=()=>show(group,...sets[group].examples.overruled);
 $('miss59').onclick=()=>show(0,594,1);
 $('ban59').onclick=()=>show(1,612,0);
 $('truth59').onclick=()=>{reply(false);draw()};
 $('lie59').onclick=()=>{if(!faults)reply(true);draw()};
 $('finish59').onclick=()=>{while(allow(hints[0])&&probe.status().result==='hold')reply(false);draw()};
 $('reset59').onclick=reset;
 $('long59').onclick=()=>{
  show(1,...harder.examples.long);
  const length=simulate(open,n,source,hints).used;
  for(let at=-1;at<length;at++)if(simulate(open,n,source,hints,at).used===8){
   while(probe.status().result==='hold')reply(log.length===at);
   draw();return;
  }
 };
 $('double59').onclick=()=>{
  const {i,w:world,bits}=beyond.first;
  show(1,i,world);
  for(const bit of bits)reply((source>>probe.status().j&1)!==bit);
  draw();
  $('question59').scrollIntoView?.({block:'center'});
 };
 show(1,612,0);
 say('health','Model and scores checked');$('signal').className='good';$('body59').hidden=false;
}
