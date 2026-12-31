import {patterns} from '../repair60/patterns.mjs';
import {digest} from '../economics/format.mjs';
import {cell,meanings,situations,authorizes} from '../scope57/logic.mjs';
import {unpack} from '../scope57/inference.mjs';
import {describe} from '../concept58/logic.mjs';
import {decodeAll,replay,histories} from '../repair60/evidence.mjs';
import {describeQuestion} from '../critic59/evidence.mjs';
import {keys,names,metrics,drafts,differences,withSource} from '../repair60/study.mjs';
import {reader} from '../repair60/inference.mjs';
import primary from '../critic59/language.json' with {type:'json'};
import stress from '../critic59/stress.json' with {type:'json'};
import manifest from '../repair60/manifest.json' with {type:'json'};
import receipt from '../repair60/receipt.json' with {type:'json'};
import plan from '../repair60/plan.json' with {type:'json'};
import sample from '../repair60/sample.json' with {type:'json'};
import language from '../repair60/language.json' with {type:'json'};
import predictions from '../repair60/predictions.json' with {type:'json'};
import summary from '../repair60/summary.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/repair60/';
const pct=z=>(100*z.right/z.contexts).toFixed(1)+'%';
const num=n=>n.toLocaleString('en-US');
const row=(l,v)=>`<div class="line47"><span>${l}</span><b>${v}</b></div>`;
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const sets=keys.map(k=>summary.sets[k]);
const labels=['Earlier primary','Known errors','New contrasts','Distant wording'];
const modes=['Phase 59','Phase 60','No paired updates','Keep prior scores','No new word features','New word features only','Earlier practice only'];
export async function verify60(){
 const archive=[manifest,receipt,plan,sample,language,predictions,summary,primary.held,stress];
 if(await digest(new TextEncoder().encode(JSON.stringify(archive)))!=='7224ac25a5aa2ba3a2c3b3e17be180e3b645b86990ba85fa7bc300f116f0b9bb')throw Error('Archive mismatch');
 const bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||predictions.model!==manifest.model)throw Error('Model mismatch');
 const infer=reader(bytes),{arms}=predictions;
 for(const [s,x] of Object.entries(sample)){
  if(infer(unpack(x))!==arms.native[s])throw Error('Inference mismatch');
 }
 const lists=[primary.held,stress,language.contrast,language.distant].map((words,i)=>{
  const rows=drafts(words,arms,['native','previous']);
  for(const k of ['native','previous']){
   const z=metrics(words,rows,k,arms[k]);
   if(JSON.stringify(z)!==JSON.stringify(sets[i].scores[k]))throw Error('Score mismatch');
  }
  const {cases}=differences(rows);
  for(const [k,v] of Object.entries(cases))if(v.length!==sets[i].changes[k])throw Error('Change mismatch');
  return {rows,cases};
 });
 const findings=patterns(lists[3].rows,sets[3].scores.native.errors);
 if(findings.total!==122||findings.any!==120||findings.single!==98)throw Error('Wrong pattern counts');
 return {lists,roots:decodeAll(plan),findings};
}
function render(findings){
 const bench=sets[3],g=bench.checks;
 const rates=([i,k])=>{
  const z=sets[i].scores[k].all;
  return `<tr><th>Phase ${k==='native'?60:59}</th><td>${pct(z)}</td><td>${num(z.exact)}</td><td>${z.wrongGrant}</td><td>${z.missedGrant}</td></tr>`;
 };
 return `<section class="intro47" aria-label="Reader performance without evidence">
 ${[2,3].map(i=>{
 const z=sets[i].scores.native.all;
 return `<div><div class="kicker">${labels[i]}</div><h2>${pct(z)}</h2>
 <p>${num(z.right)} of 4,352 correct<br>${z.wrongGrant} wrong grants<br>${z.missedGrant} valid grants missed</p></div>`;
 }).join('')}
 <div class="bars47"><h3>Wrong grants on distant wording</h3>
 ${[0,1].map(i=>{
 const z=bench.scores[names[i]].all;
 return row(modes[i],z.wrongGrant)+`<meter aria-label="${modes[i]} incorrect grants" max="332" value="${z.wrongGrant}"></meter>`;
 }).join('')}${row('With simulated evidence',g.full.bad)}</div></section>
 <p class="scope47">The reader met both targets on closely matched phrases. With less familiar wording it fell short of 95% and made 122 incorrect grants. Each test uses 96 new expressions in synthetic drafts. The original 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="decide60">
 <div class="kicker">01 &nbsp; / &nbsp; Compare readings</div>
 <h2 id="decide60">Which mistakes did the reader fix?</h2>
 <p>Phase 60 recovered 109 valid grants and corrected 233 wrong grants from the earlier hard test. Those examples became practice. Try a new example to see where the reader still fails.</p>
 <div class="modes52" id="sets60" role="group" aria-label="Test set">${labels.map(s=>`<button>${s}</button>`).join('')}</div>
 <div class="controls47 pick60">
 <label>Draft<select id="draft60"></select></label>
 <label>Facts<select id="world60">${situations.map(option).join('')}</select></label></div>
 <div id="text60" aria-live="polite"></div>
 <div class="old57" id="readings60"></div>
 <p id="reason60" aria-live="polite"></p>
 <div class="controls47"><button id="recover60">Next recovered grant</button>
 <button id="bad60">Next wrong grant</button><button id="miss60">Next missed grant</button></div>
 <details id="patterns60"><summary>Three phrases appeared in 120 of 122 wrong grants</summary>
 <p>We looked for patterns after scoring the distant wording test. In 98 wrong grants, the reader misread just one distinct expression from this list and read every other expression correctly. The same wording appears in multiple drafts.</p>
 <div id="examples60">${findings.bins.map((b,i)=>`<div><button>${['Repeal','Failing proof','Failing verification'][i]}</button><span>“${b.s}”</span><strong>${b.wrong} wrong grants</strong></div>`).join('')}</div>
 <p>Choose an example to inspect its wording above. The counts show where errors occurred. They cannot predict the improvement from further training.</p></details>
 <details><summary>Compare the meanings of each phrase</summary>
 <div id="words60"></div>
 <p>The draft concerns an earned claim after a hypothetical end to governance staking. Permission and a duty to pay can authorize settlement. A waiver removes a duty without creating permission. Silence, prohibition or conflict withholds authorization. The score requires all four effects to match.</p>
 <p>In this artificial language, the outer instruction determines the effect on a single action. Evidence of a fact and the fact itself are treated as equivalent. Real proposals can involve other actors, separate actions and missing evidence.</p></details></section>
 <section class="box47" aria-labelledby="check60">
 <div class="kicker">02 &nbsp; / &nbsp; Simulated evidence</div>
 <h2 id="check60">Can two false replies change the decision?</h2>
 <p>Check either an approval or a refusal. A separate simulator answers from the intended rule. Change up to two replies and see when all remaining explanations agree.</p>
 <div class="modes52" id="mode60" role="group" aria-label="What to verify"><button>Authorization only</button><button>All four effects</button></div>
 <div class="probe57"><div><small id="context60"></small><h3 id="question60"></h3><p id="outcome60" aria-live="polite"></p></div>
 <div id="counts60" aria-live="polite"></div></div>
 <div class="controls47 actions57"><button id="truth60">True reply</button><button id="lie60">False reply</button>
 <button id="finish60">Finish truthfully</button><button id="long60"></button><button id="reset60">Reset</button></div>
 <ol id="log60" aria-label="Evidence transcript"></ol>
 <details><summary>Why repeat a question?</summary>
 <p>A single reply may be wrong. The checker keeps every explanation that disagrees with at most two replies, including repeat answers. Each clause can be inactive, permit, forbid, require or waive. The two clauses together have 25 possible combinations.</p>
 <p>Each yes or no question asks about one effect of one clause under fixed facts. For authorization, one clause takes at most 5 replies and two take at most 12. To recover all four combined effects, the limits are 11 and 20. Two independent searches ruled out smaller worst-case limits for these questions.</p>
 <p>The proof assumes a supported rule and at most two false replies across this decision. The reader cannot serve as its own source of reliable evidence.</p></details>
 <details><summary>What if three replies are false?</summary>
 <p>Three false statements of permission can turn an explicit ban into an approval. The checker cannot always detect a breach of the limit.</p><button id="third60">Replay a false approval</button></details>
 </section>
 <section class="box47" aria-labelledby="cost60">
 <div class="kicker">03 &nbsp; / &nbsp; Evidence costs</div>
 <h2 id="cost60">What does it take to recover the missed grants?</h2>
 <p>On the distant wording test, checking only approvals left all 166 missed grants unresolved. Checking both directions required ${num(g.full.replies-g.positiveOnly.replies)} additional replies. Of 4,352 situations, 1,300 should authorize payment.</p>
 <table id="coverage60"><thead><tr><th>Check</th><th>Valid grants kept</th><th>Wrong grants</th><th>On hold</th><th>Replies</th></tr></thead>
 <tbody>${[['none','No replies'],['positiveOnly','Approvals only'],['five','Both, up to 5'],['eight','Both, up to 8'],['full','Both, up to 12']].map(([k,label])=>`<tr><th>${label}</th>${['good','bad','held','replies'].map(v=>`<td>${num(g[k][v])}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>Replies one and three are false on each simulated check. The checker holds incomplete cases. The approvals-only check leaves the reader’s refusals in place. The full check can reach its result without model predictions.</p></section>
 <section class="box47" aria-labelledby="compare60">
 <div class="kicker">04 &nbsp; / &nbsp; Test results</div>
 <h2 id="compare60">How much transferred to new wording?</h2>
 <p>Each test has 1,088 drafts. Each draft is checked under four combinations of audit and notice status. The repeated language means these situations are related.</p>
 <table id="scores60"><thead><tr><th>Reader</th><th>Exact rate</th><th>Exact drafts</th><th>Wrong grants</th><th>Valid missed</th></tr></thead>
 ${[2,3,1,0].map(i=>`<tbody><tr><th colspan="5">${labels[i]} · ${i<2?'practice':'fresh test'}</th></tr>${rates([i,'previous'])}${rates([i,'native'])}</tbody>`).join('')}</table>
 <details><summary>Compare the training choices</summary>
 <table id="models60"><thead><tr><th>Reader</th><th>New contrasts</th><th>Distant wording</th><th>Wrong grants on distant wording</th></tr></thead><tbody>
 ${names.map((k,i)=>`<tr><th>${modes[i]}</th><td>${pct(sets[2].scores[k].all)}</td><td>${pct(bench.scores[k].all)}</td><td>${bench.scores[k].all.wrongGrant}</td></tr>`).join('')}</tbody></table>
 <p>Keeping earlier model scores gave the highest accuracy on distant wording. The candidate was fixed before testing. No reader cleared both targets on that test.</p></details>
 </section>
 <section class="box47"><div class="kicker">05 &nbsp; / &nbsp; SSGI Training Lab</div>
 <h2>Reproduce the study</h2>
 <p>Lean checked 288 practice transcripts. The new reader learned 33,606 weights on top of the frozen model. This page checks the saved model digest, runs three examples and recomputes both readers’ scores on all four sets. The public verifier checks the Internet Computer certificates separately.</p>
 <div class="links47">${[['Study','README.md'],['Test plan','PROTOCOL.md'],['Training','train.cpp'],['Proofs','Learn.lean'],['Question limits','verify.mjs'],['Results','summary.json'],['Receipt','receipt.json']].map(([t,f])=>`<a href="${git+f}">${t}</a>`).join('')}
 <a href="/?critic59">Phase 59</a><a href="/?trial">90-day trial</a></div></section>`;
}
export async function startRepair60(doc,win,_id,_open,load=verify60){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57','p59','p60');
 doc.title='Correcting both decisions · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 60</div>
 <h1>Correcting both decisions</h1><p>Can the reader catch a mistaken approval and recover a valid claim it refused?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body60" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved model, question policy or study failed verification.');return;
 }
 const {lists,roots,findings}=lab;
 $('body60').innerHTML=render(findings);
 const tabs=[...$('sets60').children],modes=[...$('mode60').children];
 const mark=(buttons,n)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 const selections=lists.map(({rows})=>rows.map((r,i)=>option(`${i+1} · ${r.kind} · ${r.ref.clauses[0].v}`,i)).join(''));
 const cursor={};
 let group=-1,index,w,source,mode=0,root,log,faults;
 function draw(){
  const state=replay(root,log),pending=state.status==='hold';
  const expected=mode?source.effect:+source.yes;
  const verdict=mode?describe(state.value):state.value?'Grant confirmed':'Grant refused';
  say('context60',`Draft ${index+1} · ${situations[w]} · ${mode?'All effects':'Authorization'}`);
  say('question60',pending?describeQuestion(state.j):faults>2?'Incorrect grant after three false replies':verdict);
  say('outcome60',pending?'On hold. The remaining explanations still disagree.':
   state.value!==expected?'The checker approved a prohibited payment. The source exceeded the two-error limit.':
   mode?'All remaining explanations agree on all four effects.':
   state.value?'Every remaining explanation permits settlement.':'No remaining explanation permits settlement.');
  $('counts60').innerHTML=row('Explanations left',state.size+' / '+root.size)+row('Replies used',log.length+' / '+root.cost)+row('False replies',faults+' / 2');
  $('truth60').disabled=$('finish60').disabled=!pending;
  $('lie60').disabled=!pending||faults>=2;
  $('log60').innerHTML=log.map(([j,b],i)=>{
   const bad=b!==((source.t>>j)&1),z=replay(root,log.slice(0,i+1));
   return `<li class="${bad?'false57':''}"><span>${describeQuestion(j)}</span><b>${bad?'False · ':''}${b?'Yes':'No'}</b><span>${z.size} left</span></li>`;
  }).join('');
 }
 function reset(){
  log=[];faults=0;root=roots[(mode?'effects':'grant')+source.n];
  mark(modes,mode);
  say('long60',mode?'20-reply example':'12-reply example');
  draw();
 }
 function reply(bad){
  const s=replay(root,log);
  if(s.status!=='hold')return;
  log.push([s.j,((source.t>>s.j)&1)^Number(bad)]);faults+=+bad;
 }
 function show(set,i,world){
  if(group!==set)$('draft60').innerHTML=selections[set];
  group=set;index=i;w=world;
  mark(tabs,group);
  $('draft60').selectedIndex=i;$('world60').selectedIndex=w;
  const r=lists[group].rows[i];
  source=withSource(r,w);
  const {effect,yes}=source;
  const a=cell(r.models.previous.table,w),b=cell(r.models.native.table,w);
  const panel=(label,value)=>`<div class="${value===effect?'pass47':'hold47'}"><span>${label}</span><b>${describe(value)}</b><small>${authorizes(value)?'Grant':'Refuse'}</small></div>`;
  $('text60').innerHTML=r.text.split('\n').map((s,j)=>`<p><small>${j+1}</small><span>${s}</span></p>`).join('');
  $('readings60').innerHTML=panel('Phase 59',a)+panel('Phase 60',b)+panel('Reference',effect);
  const note=authorizes(b)!==yes?(yes?'Phase 60 missed a valid grant.':'Phase 60 granted a claim incorrectly.'):
   authorizes(a)!==yes?(yes?'Phase 60 recovered a valid grant.':'Phase 60 corrected a wrong grant.'):
   'Both readers got the authorization right.';
  say('reason60',(group<2?'Practice replay. ':'Fresh test. ')+note+(b!==effect&&authorizes(b)===yes?' The new reader still missed an effect.':''));
  const terms=new Set(r.ref.clauses.flatMap(c=>[c.v,c.link]).filter(Boolean));
  const errors=sets[group].scores.native.errors;
  $('words60').innerHTML=[...terms].map(s=>{
   const before=predictions.arms.previous[s],now=predictions.arms.native[s];
   const target=errors.find(e=>e[0]===s)?.[2]??now;
   return `<p><b>${s}</b><br>Phase 59 · ${meanings[before]} &nbsp; Phase 60 · ${meanings[now]} &nbsp; Reference · ${meanings[target]}</p>`;
  }).join('');
  reset();
 }
 function next(set,name){
  const options=lists[set].cases[name];
  let n=cursor[name]??0;
  if(group===set&&options[n][0]===index&&options[n][1]===w)n=(n+1)%options.length;
  show(set,...options[n]);cursor[name]=(n+1)%options.length;
 }
 tabs.forEach((t,i)=>t.onclick=()=>show(i,...(lists[i].cases.recovered[0]||[0,0])));
 modes.forEach((b,i)=>b.onclick=()=>{mode=i;reset()});
 $('draft60').onchange=()=>show(group,$('draft60').selectedIndex,w);
 $('world60').onchange=()=>show(group,index,$('world60').selectedIndex);
 $('examples60').querySelectorAll('button').forEach((button,j)=>button.onclick=()=>{
  show(3,...findings.bins[j].first);
  $('text60').scrollIntoView?.({block:'center'});
 });
 $('recover60').onclick=()=>next(1,'recovered');
 $('miss60').onclick=()=>next(3,'remainingMisses');
 $('bad60').onclick=()=>next(3,'remainingFalse');
 $('truth60').onclick=()=>{reply(false);draw()};
 $('lie60').onclick=()=>{if(faults<2)reply(true);draw()};
 $('finish60').onclick=()=>{while(replay(root,log).status==='hold')reply(false);draw()};
 $('reset60').onclick=reset;
 $('long60').onclick=()=>{
  show(group,2,0);
  histories(root,source.t,2,(v,steps,bad)=>{
   if(!log.length&&steps.length===root.cost&&bad.length===2){log=steps;faults=2;}
  });
  draw();
 };
 $('third60').onclick=()=>{
  mode=0;show(3,68,0);
  for(let i=0;i<3;i++)reply(true);
  draw();$('question60').scrollIntoView?.({block:'center'});
 };
 show(1,...lists[1].cases.recovered[0]);
 say('health','Model and scores checked');$('signal').className='good';$('body60').hidden=false;
}
