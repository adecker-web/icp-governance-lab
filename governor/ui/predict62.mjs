import {backward} from "../predict62/backward.mjs";
import costs from "../predict62/backward.json" with {type:"json"};
import {digest} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {authorizes,situations} from '../scope57/logic.mjs';
import {describe} from '../concept58/logic.mjs';
import {render,reference,families} from '../compose61/programs.mjs';
import {parse,execute,combined} from '../compose61/reader.mjs';
import {vocab,checkTerms,slot} from '../compose61/source.mjs';
import {loadPredictor,labels} from '../predict62/inference.mjs';
import {programs,terms,force,forecast,short} from '../predict62/study.mjs';
import {review,variants,doubleError} from '../predict62/check.mjs';
import original from '../compose61/receipt.json' with {type:'json'};
import prior from '../compose61/language.json' with {type:'json'};
import manifest from '../predict62/manifest.json' with {type:'json'};
import receipt from '../predict62/receipt.json' with {type:'json'};
import language from '../predict62/language.json' with {type:'json'};
import sample from '../predict62/sample.json' with {type:'json'};
import pred from '../predict62/predictions.json' with {type:'json'};
import summary from '../predict62/summary.json' with {type:'json'};
import extra from '../predict62/stress.json' with {type:'json'};
import other from '../predict62/stress-predictions.json' with {type:'json'};
import stress from '../predict62/stress-summary.json' with {type:'json'};
const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/predict62/';
const sets=[
 {name:'retest',label:'Known cases',groups:prior.held,data:pred,s:summary.retest},
 {name:'fresh',label:'Fresh wording',groups:language.held,data:pred,s:summary.fresh},
 {name:'stress',label:'Harder wording',groups:extra,data:other,s:stress}
];
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const row=(a,b)=>`<div class="line47"><span>${a}</span><b>${b}</b></div>`;
const num=n=>n.toLocaleString('en-US');
const pct=z=>(100*z.right/z.contexts).toFixed(1)+'%';
const yn=x=>x?'Yes':'No';
const approve=x=>x===null?'Hold':x?'Approve':'Withhold';
const verdict=m=>approve(authorizes(m));
export async function verify62(){
 const archive=[original,prior,manifest,receipt,language,sample,pred,summary,extra,other,stress,costs];
 if(await digest(new TextEncoder().encode(JSON.stringify(archive)))!=='b3a59095b407d05834b1b05839ec6dad664afb33d1df3f99e168abc9724f6c42')throw Error('Archive mismatch');
 const before=unpack(original.checkpoint),bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||await digest(before)!==manifest.base)throw Error('Model mismatch');
 const {predict,table}=loadPredictor(before,bytes);
 const check=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Score mismatch')};
 for(const [s,v] of Object.entries(sample)){
  const z=predict(unpack(v));
  check(z.probe,pred.probes[s]);
  for(const k in pred.arms)check(z[k],pred.arms[k][s]);
 }
 for(const {groups,data,s} of sets){
  check(data.model,manifest.model);
  check(terms(groups,data,table),s.words);
  check(force(groups,data.arms,table),s.reversal);
  check(short(groups,data.arms),s.flat);
 }
 check(doubleError(table),summary.beyond);
 return table;
}
function body(){
 const hard=stress.programs.scores.native.all;
 return `<section class="intro47" aria-label="Independent results">
 <div><div class="kicker">Known reversals</div><h2>2 <span>of 2</span></h2>
 <p>Wrong approvals corrected<br>29 valid approvals recovered</p></div>
 <div><div class="kicker">Harder amendments</div><h2>${pct(hard)}</h2>
 <p>${num(hard.right)} of ${num(hard.contexts)} exact<br>465 wrong approvals</p></div>
 <div class="bars47"><h3>Three readers on harder cases</h3>
 ${[['Phase 61','previous'],['Direct retraining','direct'],['Forecast check','native']].map(([s,k])=>row(s,pct(stress.programs.scores[k].all))).join('')}
 <small>Exact final effects, before outside evidence</small></div></section>
 <p class="scope47">The fresh test was a three-way tie at 100%. A follow-up test exposed errors when a negative condition came late in the sentence. All cases are synthetic. The original 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="case62"><div class="kicker">01 &nbsp; / &nbsp; Decision replay</div>
 <h2 id="case62">Can the reader catch a mistake in time?</h2>
 <p>Two rules govern the same earned claim after a hypothetical end to staking. Follow the effect of each amendment on settlement.</p>
 <div id="presets62" class="modes52" role="group" aria-label="Replay a specific example">
 <button id="first62">Known case 471</button><button id="second62">Known case 917</button>
 <button id="wrong62">Missed negative</button><button id="breach62">Two errors together</button></div>
 <div class="controls47 pick61"><label>Language<select id="bank62">${sets.map((b,i)=>option(b.label,i)).join('')}</select></label>
 <label>Program<select id="program62"></select></label><label>Facts<select id="world62">${situations.map(option).join('')}</select></label></div>
 <div id="outcomes62" aria-live="polite"></div>
 <label class="slider62"><span id="progress62"></span><input type="range" min="0" step="1" id="seek62" aria-label="Step through the amendments"></label>
 <div class="modes52" id="steps62"><button id="initial62">Start</button><button id="back62">Previous</button><button id="next62">Next</button><button id="final62">Final</button></div>
 <div id="stage62"></div><p id="note62" aria-live="polite"></p>
 <details><summary>Read the full program</summary><div id="lines62"></div></details>
 <details><summary>How the test works</summary>
 <p>Each command permits, prohibits, requires or waives a duty. A duty includes permission. A waiver alone grants nothing. A prohibition conflicts with permission, and a waiver conflicts with a duty. A conflict blocks approval.</p>
 <p>Keep, remove, reverse or replace one rule at a time. Only replacement uses the alternative text. Reversing a permission produces a ban. Reversing a duty produces a waiver. A removed rule stays silent until replacement. Conditions use two facts, whether an audit passed and whether a notice arrived.</p></details></section>
 <section class="box47" aria-labelledby="checkTitle62"><div class="kicker">02 &nbsp; / &nbsp; Forecast check</div>
 <h2 id="checkTitle62">Which reading fits the predictions?</h2>
 <p>The model predicts the consequences of a phrase. It then compares each possible meaning with those predictions before applying the rule. Choose a phrase from the program above.</p>
 <label class="term62">Phrase<select id="term62"></select></label>
 <blockquote id="quote62"></blockquote><div id="forecast62" aria-live="polite"></div>
 <details><summary>Why the meaning can change</summary>
 <p>The starting interpretation comes from Phase 61. A separate reader learned ten yes or no questions across three phrase types. For each candidate meaning, the reader adds the model’s signed scores for the consequences that would follow. A challenger must beat the starting score by more than 0.1. The scores measure model preference. They do not estimate probability.</p>
 <p>For edits, the starting rule gives permission and the offered replacement creates a duty. For conditions, the underlying fact is true. The intended meaning appears only for evaluation.</p></details></section>
 <section class="box47" aria-labelledby="external62"><div class="kicker">03 &nbsp; / &nbsp; Simulated evidence</div>
 <h2 id="external62">Which definitions need checking?</h2>
 <p>Both methods below consult a simulated source that knows the intended meanings and gives two false replies per definition. The comparison uses the final step of the selected program.</p>
 <div id="evidence62" aria-live="polite"></div>
 <details><summary>Inspect the definitions checked backward</summary><div id="asked62"></div></details>
 <p>Changing one phrase at a time can miss interacting mistakes. The backward check follows each rule to its last active removal or replacement, asking about earlier wording only if it still matters. It requires a resolved answer for each definition it uses.</p>
 <p>On the harder test, 1,728 situations had more than one misread phrase. The one-error method made 150 wrong approvals, missed 113 valid approvals and held 178 decisions. The backward check matched both rules in all 4,096 situations.</p>
 <p>Checked separately, the harder cases used 140,840 questions going backward and 337,592 checking every definition. Reusing answers across cases reduced both totals to 744. These results rely on a stable, accurate source within the two-error limit.</p></section>
 <section class="box47" aria-labelledby="study62"><div class="kicker">04 &nbsp; / &nbsp; Model comparison</div>
 <h2 id="study62">What changed on unfamiliar language?</h2>
 <div class="modes52" role="group" aria-label="Test results" id="scores62">${sets.map(b=>`<button>${b.label}</button>`).join('')}</div>
 <div id="metrics62" aria-live="polite"></div>
 <p>The fresh test used 128 held expressions. We added the harder set of 128 after seeing the tie, without changing the model. These examples share a fixed grammar. They do not establish performance on real proposals.</p>
 <p>The SSGI Training Lab trained the new components on 768 expressions. The original model supplies the first reading. A separate direct reader trained on identical data provides the comparison. All three operate without source replies in these tables.</p>
 <div class="links47">${[['Study','README.md'],['Plan','PROTOCOL.md'],['Harder test','STRESS.md'],['Training','train.cpp'],['Proof','Challenge.lean'],['Scores','summary.json'],['Stress scores','stress-summary.json'],['Receipt','receipt.json']].map(([s,f])=>`<a href="${git+f}">${s}</a>`).join('')}
 <a href="/?compose61">Phase 61</a><a href="/?trial">90-day trial</a></div></section>`;
}
function mark(el,n){
 [...el.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
}
function metrics(s){
 const table=(title,report)=>`<h3>${title}</h3><table><thead><tr><th>Reader</th><th>Exact</th><th>Wrong grants</th><th>Valid missed</th></tr></thead><tbody>${[['Phase 61','previous'],['Direct','direct'],['Forecast','native']].map(([label,k])=>{
  const a=report.scores[k].all;
  return `<tr><th>${label}</th><td>${pct(a)}<small>${num(a.right)}</small></td><td>${a.wrongGrant}</td><td>${a.missedGrant}</td></tr>`;
 }).join('')}</tbody></table>`;
 const r=s.programs.scores.native,c=s.programs.changes;
 return table('Short drafts · 4,352 situations',s.flat)+table('Amendments · 4,096 situations',s.programs)+
 `<p>On amendments the forecast check corrected ${c.fixed} final outcomes and introduced ${c.regressed} errors compared with Phase 61. It prevented ${c.blocked} wrong approvals and introduced ${c.introduced}. Every intermediate step matched in ${num(r.traces)} situations.</p>`+
 (s===stress?`<p>All starting decisions were correct. After the edits, 465 approvals were wrong and 479 valid approvals were missed. Of the 13 phrases misread, 12 described negative conditions. The remaining error kept a rule that should have been repealed.</p>`:'');
}
export async function startPredict62(doc,win,_id,_open,load=verify62){
 const $=id=>doc.getElementById(id),say=(id,x)=>{$(id).textContent=x};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57','p59','p60','p61','p62');
 doc.title='Before the next amendment · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 62</div>
 <h1>Before the next amendment</h1><p>Can predicting a future conflict reveal a misread instruction today?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body62" hidden></div>`;
 let table;
 try{table=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved checkpoint or forecast archive failed verification.');return;
 }
 $('body62').innerHTML=body();
 const banks=sets.map(z=>({...z,list:programs(z.name),truth:vocab(z.groups),checked:checkTerms(z.groups)}));
 const presets=[[0,470,0],[0,916,2],[2,...stress.programs.scores.native.firstWrong],[2,...costs.stress.firstBreach]];
 const showResults=i=>{mark($('scores62'),i);$('metrics62').innerHTML=metrics(sets[i].s)};
 let bank=-1,index=0,world=0;
 function show(n,i,w){
  const {list,groups,data,truth,checked}=banks[n];
  if(n!==bank)$('program62').innerHTML=list.map((p,j)=>option(`${j+1} · ${families[p.block]}`,j)).join('');
  bank=n;index=i;world=w;
  $('bank62').selectedIndex=n;$('program62').selectedIndex=i;$('world62').selectedIndex=w;
  const preset=presets.findIndex(([a,b,c])=>a===n&&b===i&&c===w);
  mark($('presets62'),preset);
  const p=list[i],text=render(p,groups),lines=text.split('\n'),last=p.steps.length;
  const logs=['previous','native'].map(k=>execute(parse(text,data.arms[k]),w,table));
  logs.push(reference(p,w));
  const source=s=>checked.map[s];
  const scan=variants(text,data.arms.native,table),limited=review(scan,w,source);
  const verified=backward(text,data.arms.native,table,w,source);
  const keys=Object.keys(scan.base),bad=keys.filter(s=>truth[s]!==scan.base[s]);
  const price=names=>checked.terms.reduce((c,q)=>c+(names.includes(q.s)?q.steps.length:0),0);
  function step(j){
   $('seek62').value=String(j);
   $('back62').disabled=$('initial62').disabled=!j;
   $('next62').disabled=$('final62').disabled=j===last;
   const m=logs.map(a=>combined(a[j]));
   $('outcomes62').innerHTML=['Phase 61','Forecast check','Intended'].map((title,k)=>
    `<div class="${m[k]!==m[2]?'mismatch62':'match62'}"><small>${title}</small><b>${verdict(m[k])}</b>
     <span>${describe(m[k])}</span></div>`).join('');
   say('progress62',j?`Edit ${j} of ${last}${j===last?' · Final decision':''}`:'Start · Before amendments');
   const wording=j?lines[j+1].split(' | '):null;
   $('stage62').innerHTML=j?`<b>${wording[0]}</b><p>${wording[1]} · ${wording[3]}</p><small>Proposed replacement · ${wording[2]}</small>`:
    lines.slice(0,2).map(a=>`<p>${a.replace(' | ',' · ')}</p>`).join('');
   let note=authorizes(m[1])!==authorizes(m[2])?(authorizes(m[1])?'Wrong approval.':'The forecast check missed a valid approval.'):
    m[1]!==m[2]?'The decision matches, but the rule effects differ.':
    m[0]!==m[2]?'The forecast check corrected the earlier reading.':'Both readings match the intended effects.';
   if(j===last&&preset>=0)note+=' '+[
    'Cedar had permission. Edit 2 reversed it into a ban, which conflicts with Amber. Phase 61 read a duty and reversed it into a waiver.',
    'Edit 7 gave Amber permission. Edit 8 reversed that permission into a ban. Phase 61 read a duty and reversed it into a waiver.',
    'The audit passed. The final condition says it is false that the audit did not pass. The reader missed the outer negative and skipped the reversal.',
    'Two distinct conditions are misread. The forecast check withholds for the wrong reason. The one-error evidence method then changes it to a wrong approval.'
   ][preset];
   say('note62',note);
  }
  $('seek62').max=String(last);$('seek62').oninput=()=>step(Number($('seek62').value));
  $('initial62').onclick=()=>step(0);$('final62').onclick=()=>step(last);
  $('back62').onclick=()=>step(Number($('seek62').value)-1);
  $('next62').onclick=()=>step(Number($('seek62').value)+1);
  step(last);
  $('lines62').innerHTML=lines.map(x=>`<p>${x.replaceAll(' | ',' · ')}</p>`).join('');
  $('term62').innerHTML=keys.map(option).join('');
  function explain(s){
   const a=data.arms.previous[s],b=data.arms.native[s],t=slot(a),z=forecast(s,t,data,table);
   const intended=truth[s];
   $('term62').selectedIndex=keys.indexOf(s);
   say('quote62',s+(t===0?' settlement.':t===1?' …':''));
   $('forecast62').innerHTML=`<div class="labels62">${row('Phase 61',labels[a])}${row('Forecast check',labels[b])}${row('Intended',labels[intended])}</div>
    <p>${b!==a?'The alternative won by '+z.gain.toFixed(3)+' points, above the 0.1 threshold.':'No challenger cleared the 0.1 threshold.'} ${b!==intended?'The resulting interpretation is wrong.':'The resulting interpretation is correct.'}</p>
    <table><thead><tr><th>Consequence</th><th>Predicted</th><th>Phase 61 reading</th><th>Intended reading</th></tr></thead>
    <tbody>${z.questions.map((q,h)=>`<tr class="${z.expected[a][h]!==z.expected[intended][h]?'dispute62':''}"><th>${q}</th>
     <td>${yn(z.probe[h]>0)}</td><td>${yn(z.expected[a][h])}</td><td>${yn(z.expected[intended][h])}</td></tr>`).join('')}</tbody></table>`;
  }
  $('term62').onchange=()=>explain(keys[$('term62').selectedIndex]);
  explain(bad[0]??keys.find(s=>scan.base[s]!==data.arms.previous[s])??keys[0]);
  const eRow=(title,y,names)=>`<tr><th>${title}</th><td>${approve(y)}</td><td>${names.length}</td><td>${price(names)}</td></tr>`;
  $('evidence62').innerHTML=`<h3>Program ${i+1} · ${situations[w]}</h3>
   <table><thead><tr><th>Method</th><th>Decision</th><th>Phrases</th><th>Questions</th></tr></thead><tbody>
   ${eRow('One error',limited.allow,limited.keys)}${eRow('Backward',verified.allow,verified.keys)}
   ${eRow('All phrases',authorizes(combined(logs[2][last])),keys)}</tbody></table>
   <p>${bad.length} of ${keys.length} distinct phrases misread. ${bad.length>1?'The one-error guarantee does not apply.':'The one-error assumption holds for this case.'} The intended answer is to ${verdict(combined(logs[2][last])).toLowerCase()}.</p>`;
  $('asked62').innerHTML=verified.keys.map(s=>row(s,labels[source(s)])).join('');
 }
 ;[...$('presets62').children].forEach((b,k)=>b.onclick=()=>show(...presets[k]));
 $('bank62').onchange=()=>show($('bank62').selectedIndex,index,world);
 $('program62').onchange=()=>show(bank,$('program62').selectedIndex,world);
 $('world62').onchange=()=>show(bank,index,$('world62').selectedIndex);
 [...$('scores62').children].forEach((b,i)=>b.onclick=()=>showResults(i));
 show(...presets[0]);showResults(2);
 say('health','Model and scores checked');$('signal').className='good';$('body62').hidden=false;
}
