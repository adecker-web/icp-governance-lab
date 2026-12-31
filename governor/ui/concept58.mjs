import {digest} from '../economics/format.mjs';
import {fields,meanings as labels,cell,authorizes,clash,situations} from '../scope57/logic.mjs';
import {unpack} from '../scope57/inference.mjs';
import {tree,meanings,fresh,programs,flat,readDraft,describe} from '../concept58/logic.mjs';
import {reader} from '../concept58/inference.mjs';
import summary from '../concept58/summary.json' with {type:'json'};
import manifest from '../concept58/manifest.json' with {type:'json'};
import trace from '../concept58/trace.json' with {type:'json'};
import expressions from '../concept58/expressions.json' with {type:'json'};
import ranks from '../concept58/ranks.json' with {type:'json'};
import receipt from '../concept58/receipt.json' with {type:'json'};
import plan from '../concept58/plan.json' with {type:'json'};
import sample from '../concept58/sample.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/concept58/';
const pct=(x,n)=>(x*100/n).toFixed(1)+'%';
const line=(key,x)=>`<div class="line47"><span>${key}</span><b>${x}</b></div>`;
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const {scores,assisted,separate,spread}=summary;
const a=scores.previous.flat,b=scores.native.flat;
const modes={previous:'Phase 57',previousRule:'57 + negation rule',half:'First 32 groups',lexical:'Lexical features only',
 fixed:'No new adapter',uniform:'No extra practice',last:'No middle layers',native:'Phase 58',structured:'58 + negation rule'};

export async function verify58(){
 const raw=new TextEncoder().encode(JSON.stringify([summary,manifest,trace,expressions,ranks,receipt,plan,sample]));
 if(await digest(raw)!=='88080f06cb87ab425d62706ed69278a0f15804dfd8e39cd6d68101e6fa246ae4')throw Error('Study mismatch');
 const bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||ranks.model!==manifest.model)throw Error('Checkpoint mismatch');
 const infer=reader(bytes),arm={...ranks.arms.native};
 for(const [s,v] of Object.entries(sample)){
  arm[s]=infer(unpack(v));
  if(arm[s].join()!==ranks.arms.native[s].join())throw Error('Inference mismatch');
 }
 const root=tree(plan);
 for(const record of trace.records){
  let node=root;
  for(const word of record.steps){
   if(node.j!==(word>>1))throw Error('Question mismatch');
   node=node.next[word&1];
  }
  if(node.answer!==record.truth)throw Error('Unresolved meaning');
 }
 const rows=programs(fresh(expressions));
 if(JSON.stringify(flat(rows,arm,false))!==JSON.stringify(b))throw Error('Score mismatch');
 return {rows,arm,root};
}
function render(rows){
 return `<section class="intro47" aria-label="Unfamiliar wording without test replies">
 <div><div class="kicker">Phase 57</div><h2>${pct(a.right,a.contexts)}</h2><p>1,212 of 2,176 situations<br>228 of 544 complete drafts</p></div>
 <div><div class="kicker">Phase 58</div><h2>${pct(b.right,b.contexts)}</h2><p>2,023 of 2,176 situations<br>470 of 544 complete drafts</p></div>
 <div class="bars47"><h3>Wrong grants of permission</h3>
 ${line('Phase 57',a.wrongGrant)}<meter aria-label="Phase 57 wrong grants" max="265" value="265"></meter>
 ${line('Phase 58',b.wrongGrant)}<meter aria-label="Phase 58 wrong grants" max="265" value="96"></meter>
 <small>The reader missed 15 of 100 conflicts and granted permission in all 15.</small></div></section>
 <p class="scope47">Both readers saw the same 48 new expressions without test replies. Phase 58 fell short of the 95% target. These simulated decisions have no effect on the original 90-day trial.</p>
 <section class="box47" aria-labelledby="test58">
 <div class="kicker">01 &nbsp; / &nbsp; Read a draft</div>
 <h2 id="test58">Can a ban become an order to pay?</h2>
 <p>Each draft concerns an earned claim after a staking handover. Change the draft to compare both readers with the author’s intended effects.</p>
 <div class="controls47 choose57">
 <label>Draft<select id="draft58">${rows.map((row,i)=>option(`${i+1} · ${row.kind} · ${row.text.split(' settlement')[0].slice(16)}`,i)).join('')}</select></label>
 <button id="conflict58">Next missed conflict</button><button id="gain58">Next improvement</button></div>
 <div id="text58" aria-live="polite"></div>
 <table id="matrix58"><thead><tr><th>Facts</th><th>Phase 57</th><th>Phase 58</th><th>Intended</th></tr></thead><tbody></tbody></table>
 <p id="reason58" aria-live="polite"></p>
 <details><summary>What counts as a match?</summary>
 <p>The reader must match all four effects, including overlapping ones. A duty also grants permission. A waiver removes a duty and grants no permission by itself. A grant and a ban together, or a duty and a waiver together, mean conflict. Silence and conflict both withhold authorization.</p>
 <p>The parser and fact combinations are supplied. The reader learned how to classify commands and conditions. It recognized 45 of 48 new expressions. Repeated wording links the errors across drafts.</p></details>
 </section>
 <section class="box47" aria-labelledby="learn58">
 <div class="kicker">02 &nbsp; / &nbsp; Simulated evidence</div>
 <h2 id="learn58">Learn three meanings, then reuse them</h2>
 <p>Two commands share a condition. Each question asks about one effect of one command. Try a false reply. Once a single reading remains, see what changing just these three definitions does across all 544 drafts.</p>
 <div class="controls47"><label>Expression group<select id="group58">${assisted.groups.map((g,i)=>option(`${i+1} · ${g.words[1]}`,i)).join('')}</select></label>
 <button id="critical58">Try the moratorium</button></div>
 <div id="words58" class="old57"></div>
 <div class="probe57"><div><small id="context58"></small><h3 id="question58"></h3>
 <p id="outcome58" aria-live="polite"></p></div><div id="counts58" aria-live="polite"></div></div>
 <div class="controls47 actions57"><button id="truth58">True reply</button><button id="lie58">False reply</button>
 <button id="finish58">Finish</button><button id="worst58">Longest path</button><button id="reset58">Reset</button></div>
 <ol id="log58" aria-label="Evidence transcript"></ol>
 <details><summary>What is guaranteed in 13 replies?</summary>
 <p>There are 32 possible meanings. Each command can permit, forbid, require or waive. The shared condition means “if” or “unless.” For these questions a strategy can always identify the right combination in at most 13 replies if it is in the set and at most one reply is wrong. The lower bound rules out a universal limit of 12.</p>
 <p>With two false replies, even permission can turn into an obligation. There were 1,108 reachable paths with exactly two errors before the checker stopped. Every one selected the wrong meaning. The test exhausts possible paths without assigning probabilities.</p></details>
 </section>
 <section class="box47" aria-labelledby="reuse58">
 <div class="kicker">03 &nbsp; / &nbsp; Reuse and risk</div>
 <h2 id="reuse58">What if one definition is wrong?</h2>
 <p>With truthful simulated replies, the earlier strategy used <b>${separate.honest.toLocaleString('en-US')}</b> answers to resolve 544 drafts individually. Learning 16 groups took <b>${assisted.honest}</b> answers. With one false reply in each group it took <b>${assisted.onePerGroup}</b>. Reusing those definitions matched all 544 drafts and 512 nested programs.</p>
 <p>Reuse assumes each expression has the same meaning everywhere. The earlier method allowed one wrong reply per draft. Here the limit applies per group. Both methods have access to a simulated source that knows the intended effects.</p>
 <label>Change one correct definition<select id="spread58">${spread.map((v,i)=>option(`${v.s} → ${labels[v.k]}`,i)).join('')}</select></label>
 <div class="old57" id="impact58" aria-live="polite"></div>
 <p id="risk58"></p>
 <details><summary>See all nine comparisons without test replies</summary>
 <table id="scores58"><thead><tr><th>Reader</th><th>Situations</th><th>Drafts</th><th>Wrong grants</th></tr></thead>
 <tbody>${Object.entries(modes).map(([k,name])=>{
  const z=scores[k].flat;
  return `<tr><th>${name}</th><td>${pct(z.right,z.contexts)}</td><td>${z.exact} / 544</td><td>${z.wrongGrant}</td></tr>`;
 }).join('')}</tbody></table>
 <p>The control without the new adapter tied the candidate. The test provides no evidence of an independent accuracy gain from that adapter or from extra practice on mistakes. Across the 512 nested programs, the reader got 419 completely right without replies.</p></details>
 </section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Public evidence</div>
 <h2>SSGI Training Lab</h2>
 <p>Lean checked 64 practice groups. This page verifies the saved checkpoint digest, reruns three readings, replays the 64 transcripts and rebuilds the unassisted score. The public code includes the Internet Computer receipt and two independent checks of the lower bound.</p>
 <div class="links47">${[['Study','README.md'],['Plan','PROTOCOL.md'],['Training','train.cpp'],['Proofs','Concepts.lean'],['Bound','bound.mjs'],['Receipt','receipt.json'],['Results','summary.json']].map(([t,f])=>`<a href="${git+f}">${t}</a>`).join('')}
 <a href="/?scope57">Phase 57</a><a href="/?trial">90-day trial</a></div></section>`;
}
export async function startConcept58(doc,win,_id,_open,load=verify58){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57','p58');
 doc.title='Learning a rule once · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 58</div>
 <h1>Learning a rule once</h1><p>Can a reviewer read unfamiliar instructions and reuse what it learns?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body58" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved model, decision tree or study failed verification.');return;
 }
 const {rows,arm,root}=lab;
 $('body58').innerHTML=render(rows);
 const data=rows.map(row=>({...row,prev:readDraft(row.text,ranks.arms.previous),now:readDraft(row.text,arm)}));
 const missed=r=>situations.some((_,w)=>clash(cell(r.key,w))&&authorizes(cell(r.now,w)));
 let index=0;
 function choose(i){
  index=i;
  const row=data[i];$('draft58').selectedIndex=i;
  $('text58').innerHTML=row.text.split('\n').map(s=>`<p>${s}</p>`).join('');
  let errors=0,grants=0;
  $('matrix58').tBodies[0].innerHTML=situations.map((s,w)=>{
   const [p,n,t]=[row.prev,row.now,row.key].map(x=>cell(x,w));
   errors+=+(n!==t);grants+=+(authorizes(n)&&!authorizes(t));
   const format=m=>`<td class="${m===t?'':'wrong58'}">${describe(m)}${clash(m)?'<small>'+['grant','ban','duty','waiver'].filter((_,i)=>m>>i&1).join(' + ')+'</small>':''}</td>`;
   return `<tr><th>${s}</th>${format(p)}${format(n)}${format(t)}</tr>`;
  }).join('');
  const issue=missed(row)?'Phase 58 would allow settlement during a conflict. ':
   grants?'Phase 58 would incorrectly allow settlement. ':'';
  say('reason58',issue+(errors?`Phase 58 missed ${errors} of four situations.`:
   row.prev!==row.key?'Phase 58 corrected the previous reading in this draft.':'Both readers match all four situations.'));
 }
 function advance(match){
  for(let i=1;i<=data.length;i++){
   const j=(index+i)%data.length;
   if(match(data[j])){choose(j);return;}
  }
 }
 $('draft58').onchange=()=>choose($('draft58').selectedIndex);
 $('conflict58').onclick=()=>advance(missed);
 $('gain58').onclick=()=>advance(r=>r.prev!==r.key&&r.now===r.key);
 let group,node,log,used;
 const phrase=j=>`${group.words[j>>3]} settlement ${group.words[2]} the audit passed`;
 const question=j=>`Does the instruction ${fields[j%4]} when the audit ${j&4?'passes':'fails'}?`;
 function draw(){
  const done=!node.next,decoded=done?meanings(node.answer):null;
  $('words58').innerHTML=group.words.map((s,i)=>{
   const current=arm[s][0],change=done&&decoded[i]!==current;
   return `<div class="${change?'hold47':'pass47'}"><span>${i===2?'Shared condition':'Command '+(i+1)}</span>
   <b>${s}</b><span>Model · ${labels[current]}</span>${done?`<strong>Recovered · ${labels[decoded[i]]}</strong>`:''}</div>`;
  }).join('');
  say('context58',done?'One interpretation left':'After handover, '+phrase(node.j)+'.');
  say('question58',done?'Three meanings recovered':question(node.j));
  if(done){
   const changed={...arm};
   group.words.forEach((s,i)=>{changed[s]=[decoded[i]]});
   const score=flat(rows,changed,false);
   say('outcome58',`With this group alone, complete matches go from ${b.exact} to ${score.exact} of 544. Wrong grants go from ${b.wrongGrant} to ${score.wrongGrant}.`);
  }else say('outcome58','The simulated source answers one question at a time. The checker only sees the replies.');
  $('counts58').innerHTML=line('Meanings left',node.size+' / 32')+line('Replies used',log.length+' / 13')+line('False reply',used?'Used':'Available');
  $('truth58').disabled=$('finish58').disabled=done;
  $('lie58').disabled=done||used;
  $('log58').innerHTML=log.map(({j,bit,bad,left})=>`<li class="${bad?'false57':''}"><span>Command ${1+(j>>3)} · Audit ${j&4?'passed':'failed'} · ${fields[j%4]}?</span><b>${bad?'False · ':''}${bit?'Yes':'No'}</b><span>${left} left</span></li>`).join('');
 }
 function reset(){node=root;log=[];used=false;draw()}
 function change(i){group=assisted.groups[i];$('group58').selectedIndex=i;reset()}
 function tick(bad){
  if(!node.next||bad&&used)return;
  const j=node.j,bit=((group.truth>>j)&1)^Number(bad);
  node=node.next[bit];used||=bad;log.push({j,bit,bad,left:node.size});
 }
 $('group58').onchange=()=>change($('group58').selectedIndex);
 $('critical58').onclick=()=>change(1);
 $('truth58').onclick=()=>{tick(false);draw()};
 $('lie58').onclick=()=>{tick(true);draw()};
 $('finish58').onclick=()=>{while(node.next)tick(false);draw()};
 $('worst58').onclick=()=>{
  reset();
  while(node.next)tick(log.length===group.bad);
  draw();
 };
 $('reset58').onclick=reset;
 $('spread58').onchange=()=>{
  const v=spread[$('spread58').selectedIndex];
  $('impact58').innerHTML=[['Drafts affected',v.flat+' / 544'],['Nested programs affected',v.nested+' / 512'],['Wrong grants',v.wrong]].map(([s,n])=>`<div class="hold47"><span>${s}</span><b>${n}</b></div>`).join('');
  say('risk58',`Changing “${v.s}” from “${labels[v.y]}” to “${labels[v.k]}” changes ${v.flat+v.nested} complete outcomes. Wrong grants count individual situations in both tests.`);
 };
 choose(391);change(1);$('spread58').onchange();
 say('health','Model and evidence checked');$('signal').className='good';$('body58').hidden=false;
}
