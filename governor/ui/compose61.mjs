import {digest} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {authorizes,meanings,situations} from '../scope57/logic.mjs';
import {describe} from '../concept58/logic.mjs';
import {generate,families} from '../compose61/programs.mjs';
import {evaluate,flat,inspect,wordScores} from '../compose61/study.mjs';
import {checkTerms} from '../compose61/source.mjs';
import {loadReader} from '../compose61/inference.mjs';
import manifest from '../compose61/manifest.json' with {type:'json'};
import receipt from '../compose61/receipt.json' with {type:'json'};
import language from '../compose61/language.json' with {type:'json'};
import sample from '../compose61/sample.json' with {type:'json'};
import pred from '../compose61/predictions.json' with {type:'json'};
import summary from '../compose61/summary.json' with {type:'json'};
const lexicon=[...meanings,'Keep','Remove','Reverse','Replace'];
const git='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/compose61/';
const row=(l,v)=>`<div class="line47"><span>${l}</span><b>${v}</b></div>`;
const option=(s,i)=>`<option value="${i}">${s}</option>`;
const num=n=>n.toLocaleString('en-US');
const pct=z=>(100*z.right/z.contexts).toFixed(1)+'%';
const {arms}=pred;
const familiar=summary.programs.practice,held=summary.programs.held;
export async function verify61(){
 const archive=[manifest,receipt,language,sample,pred,summary];
 if(await digest(new TextEncoder().encode(JSON.stringify(archive)))!=='7eb501f984f43fef8f91e2d7d6ce736b6f82aa84062dfbc73bb591d724a1cfdd')throw Error('Archive mismatch');
 const bytes=unpack(receipt.checkpoint);
 if(await digest(bytes)!==manifest.model||pred.model!==manifest.model)throw Error('Model mismatch');
 const {infer,table}=loadReader(bytes);
 for(const [s,x] of Object.entries(sample))if(infer(unpack(x))!==arms.native[s])throw Error('Phrase mismatch');
 const check=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Score mismatch')};
 check(flat(language.held,arms),summary.flat);
 for(const key of ['practice','held']){
  const words=language[key];
  check(wordScores(words,arms),summary.words[key]);
  const z=evaluate(words,arms,table,['native']);
  check(z.scores.native,summary.programs[key].scores.native);
 }
 const verified=checkTerms(language.held);
 if(verified.cost!==summary.evidence.cost)throw Error('Cost mismatch');
 return {table,verified:verified.map};
}
function body(){
 const a=summary.flat.scores.native.all,b=held.scores.native.all;
 const stat=(label,z)=>`<div><div class="kicker">${label}</div><h2>${pct(z)}</h2><p>${num(z.right)} of ${num(z.contexts)} correct<br>${z.wrongGrant} wrong approvals<br>${z.missedGrant} valid approvals missed</p></div>`;
 const metrics=(title,z)=>`<tr><th>${title}</th><td>${pct(z)}</td><td>${num(z.exact)}</td><td>${z.wrongGrant}</td><td>${z.missedGrant}</td></tr>`;
 const columns=`<thead><tr><th>Method</th><th>Exact rate</th><th>Exact drafts</th><th>Wrong grants</th><th>Valid missed</th></tr></thead>`;
 return `<section class="intro47" aria-label="Fresh tests before evidence">
 ${stat('New wording',a)}${stat('Amendments',b)}
 <div class="bars47"><h3>Understanding the amendments</h3>
 ${row('Phrases read correctly','127 / 128')}
 ${row('All steps correct','3,923 / 4,096')}
 ${row('Both orders correct','169 / 170')}</div></section>
 <p class="scope47">The reader exceeded 95% on both fresh tests. Two wrong approvals on the amendment test kept it from meeting the safety target. All examples are synthetic. The 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="inspect61">
 <div class="kicker">01 &nbsp; / &nbsp; Replay a decision</div><h2 id="inspect61">What happens when a rule is reversed?</h2>
 <p>Two rules govern the same earned claim after a hypothetical end to staking. Follow the changes to each rule. Both must be considered before settlement.</p>
 <div class="controls47" id="shortcuts61"><button id="first61">First wrong approval</button><button id="second61">Second wrong approval</button><button id="miss61">Missed approval</button><button id="order61">Try a reversed pair</button></div>
 <div class="controls47 pick61">
 <label>Program<select id="draft61"></select></label>
 <label>Facts<select id="world61">${situations.map(option).join('')}</select></label>
 <label>Wording<select id="words61"><option>Fresh</option><option>Familiar</option></select></label>
 </div>
 <div class="modes52" id="mode61" role="group" aria-label="Meaning source"><button>Reader</button><button>Checked meanings</button></div>
 <div id="decision61" aria-live="polite"></div>
 <p id="why61" aria-live="polite"></p>
 <div class="controls47"><button id="swap61">Reverse edit order</button><button id="reset61">Restore original order</button></div>
 <h3 id="traceTitle61">Rule history</h3>
 <p class="micro">Choose any row to see the exact wording, condition and effect of that step.</p>
 <div id="stages61"></div>
 <div id="detail61" aria-live="polite"></div>
 <details><summary>Read the complete draft</summary><div id="lines61"></div></details>
 <details><summary>How the rules work</summary>
 <p>The two rule names are Amber and Cedar. Each proposed change names one rule, an edit, an alternative command and a condition. Only replacement uses the alternative. Disabled edits have no effect. The condition still applies when the order changes.</p>
 <p>Reversal exchanges permission with prohibition and a duty with a waiver. Removing a rule leaves it silent until replaced. A waiver removes a duty without granting permission. Permission and prohibition conflict, as do a duty and a waiver. A conflict blocks payment.</p>
 <p>These definitions belong to this test language. It treats reports of a fact as equivalent to the fact itself. The reader receives the syntax and the order of instructions. The reader learns phrase meanings and the table of changes from practice examples.</p></details>
 </section>
 <section class="box47" aria-labelledby="difference61">
 <div class="kicker">02 &nbsp; / &nbsp; Error analysis</div>
 <h2 id="difference61">Permission or obligation?</h2>
 <blockquote>Give the trustee explicit written authority to demand settlement.</blockquote>
 <p>The reader treated permission as a duty. Without amendments, this misreading caused no wrong approvals in the wording test. In programs 471 and 917, a reversal turned the mistaken duty into a waiver. The intended permission would have become a ban, creating a conflict with the other rule.</p>
 <p>Of 512 comparisons with the same facts and the amendments in opposite orders, 170 had different intended outcomes. The reader detected every change and got both outcomes right in 169 of those 170 comparisons.</p>
 <table id="families61"><thead><tr><th>Amendments</th><th>Correct / 1,024</th><th>Wrong grants</th><th>Valid missed</th></tr></thead>
 <tbody>${held.scores.native.sets.map((z,i)=>`<tr><th>${families[i]}</th><td>${num(z.right)}</td><td>${z.wrongGrant}</td><td>${z.missedGrant}</td></tr>`).join('')}</tbody></table>
 <p>Each situation has two individual rules. Both final rules matched in 3,981 situations. In nine more, combining the rules hid an error. The entire history matched in 3,923 situations.</p></section>
 <section class="box47" aria-labelledby="results61">
 <div class="kicker">03 &nbsp; / &nbsp; Comparisons</div><h2 id="results61">How much did the sequence matter?</h2>
 <p>Each method saw the same 1,024 programs under four settings. Familiar wording uses known phrases in new combinations. All other rows use fresh wording. Keeping just the last applicable edit loses earlier changes to the rule it acts on.</p>
 <table id="programs61">${columns}<tbody>
 ${metrics('Familiar wording',familiar.scores.native.all)}
 ${[['native','Phase 61'],['noPrior','No earlier scores'],['words','Word features only'],['none','Ignore changes'],['last','Last edit per rule'],['backwards','Reverse order'],['verified','Checked meanings']].map(([k,t])=>metrics(t,held.scores[k].all)).join('')}
 </tbody></table>
 <details><summary>Compare the separate wording test</summary>
 <p>Phase 60 could read single and paired clauses. We compared both readers on 1,088 such drafts, with four settings per draft. The wording and amendment tests reuse expressions, so their scores are related.</p>
 <table id="flat61">${columns}<tbody>${[['previous','Phase 60'],['native','Phase 61'],['noPrior','No earlier scores'],['words','Word features only']].map(([k,t])=>metrics(t,summary.flat.scores[k].all)).join('')}</tbody></table>
 <p>Both earlier Phase 60 test sets became practice. Phase 61 corrected all 122 wrong approvals and recovered all 166 missed approvals from the earlier difficult set.</p></details></section>
 <section class="box47" aria-labelledby="evidence61">
 <div class="kicker">04 &nbsp; / &nbsp; Evidence limits</div>
 <h2 id="evidence61">What does checking the meanings buy?</h2>
 <p>A simulated source knew the intended meanings. We asked 744 questions about 128 expressions, with two false replies per definition. Reusing the checked meanings produced 4,096 correct amendment decisions, including every intermediate step.</p>
 <p>That result requires stable meanings and reliable enough evidence. When three false replies changed the meaning of one condition, the same programs produced 61 wrong approvals and 68 missed approvals. This example illustrates a failure mode. It does not estimate its frequency.</p>
 <details><summary>Check the model and study</summary>
 <p>The page verifies the model digest, scores three saved inputs and recomputes the principal comparisons. The public verifier checks the certificates separately. The trained reader remains advisory and cannot vote.</p></details>
 <div class="links47">${[['Study','README.md'],['Plan','PROTOCOL.md'],['Training','train.cpp'],['Proofs','Edits.lean'],['Results','summary.json'],['Receipt','receipt.json']].map(([t,f])=>`<a href="${git+f}">${t}</a>`).join('')}
 <a href="/?repair60">Phase 60</a><a href="/?trial">90-day trial</a></div></section>`;
}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const approval=m=>authorizes(m)?'Approve':'Withhold';
const effect=m=>m===8?'Waiver':describe(m);
const mark=(items,active)=>items.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===active)));
export async function startCompose61(doc,win,_id,_open,load=verify61){
 const $=id=>doc.getElementById(id),say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54','p57','p59','p60','p61');
 doc.title='When the order matters · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 61</div>
 <h1>When the order matters</h1><p>Can the reader follow a sequence of changes to two settlement rules?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body61" hidden></div>`;
 let lab;
 try{lab=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved model, edit table or study failed verification.');return;
 }
 const {table,verified}=lab,programs=generate();
 $('body61').innerHTML=body();
 $('draft61').innerHTML=programs.map((p,j)=>option(`${j+1} · ${families[p.block]} · ${p.steps.length} edits`,j)).join('');
 const modes=[...$('mode61').children];
 const examples=[[470,0],[916,2],held.examples.miss,held.examples.order];
 let i=470,w=0,bank=0,checked=0,reverse=false;
 function draw(){
  const original=programs[i],p=reverse?{...original,steps:original.steps.slice().reverse()}:original;
  const terms=bank?language.practice:language.held;
  const map=checked?(bank?checkTerms(terms).map:verified):arms.native;
  const {text,parsed,ref,actual,got,want}=inspect(p,w,terms,map,table);
  const {steps}=parsed,lines=text.split('\n');
  const first=actual.findIndex((pair,j)=>!same(pair,ref[j]));
  const match=got===want;
  const heading=checked?'Checked meanings':'Reader';
  mark(modes,checked);
  $('draft61').selectedIndex=i;$('world61').selectedIndex=w;$('words61').selectedIndex=bank;
  $('reset61').disabled=!reverse;
  say('swap61',reverse?'Use original order':'Reverse edit order');
  const panel=(title,z,ok)=>`<div class="${ok?'pass47':'hold47'}"><span>${title}</span><b>${approval(z)}</b><small>${describe(z)}</small></div>`;
  $('decision61').innerHTML=panel(heading,got,match)+panel('Intended decision',want,true);
  const note=match?(first===-1?'All steps match.':'The final effects match, but an earlier rule state differs.'):
   authorizes(got)!==authorizes(want)?(authorizes(got)?'Wrong approval. The reader missed a conflict.':'The reader missed a valid approval.'):
   'The authorization matches, but the effects differ.';
  say('why61',(reverse?'Reversed order. ':'Original order. ')+note+(checked?' This replay uses simulated evidence.':
   first!==-1&&!bank?' The reader treated authority to demand settlement as a duty to pay.':''));
  say('traceTitle61',`Rule history · ${reverse?'reversed':'original'} order`);
  const name=e=>e.target?'Cedar':'Amber';
  const on=e=>!!(e.on>>w&1);
  const label=(e,n)=>`${n}. ${lexicon[e.op]} ${name(e)}${on(e)?'':' · skipped'}`;
  const pair=(a,b)=>a===b?`<b>${effect(a)}</b>`:`<b class="diff61">${effect(a)}<small>Expected ${effect(b)}</small></b>`;
  $('stages61').innerHTML=`<div><b>Step</b><b>Amber</b><b>Cedar</b></div>`+
   actual.map(([a,b],j)=>`<button><span>${j?label(steps[j-1],j):'Starting rules'}</span>${pair(a,ref[j][0])}${pair(b,ref[j][1])}</button>`).join('');
  const buttons=[...$('stages61').querySelectorAll('button')];
  function detail(j){
   mark(buttons,j);
   const e=steps[j-1];
   if(!j){
    $('detail61').innerHTML=lines.slice(0,2).map((s,n)=>`<p><b>${n?'Cedar':'Amber'}</b> · ${s.split(' | ')[1]}</p>`).join('');
    return;
   }
   const [,action,alt,test]=lines[j+1].split(' | ');
   const info=on(e)?`Applies to ${name(e)}`:'Skipped because the condition is false';
   $('detail61').innerHTML=`<h3>${info}</h3><p><b>Instruction</b> · ${action}</p>
    <p><b>Condition</b> · ${test}</p><p><b>Alternative${e.op===9&&on(e)?' used':' unused'}</b> · ${alt}</p>`;
  }
  buttons.forEach((b,j)=>b.onclick=()=>detail(j));
  detail(first!==-1?first:steps.length);
  $('lines61').innerHTML=lines.map(s=>`<p>${s}</p>`).join('');
 }
 function select(n){
  [i,w]=examples[n];bank=0;checked=0;reverse=false;draw();
 }
 [...$('shortcuts61').children].forEach((b,n)=>b.onclick=()=>select(n));
 modes.forEach((b,n)=>b.onclick=()=>{checked=n;draw()});
 $('draft61').onchange=()=>{i=$('draft61').selectedIndex;reverse=false;draw()};
 $('world61').onchange=()=>{w=$('world61').selectedIndex;draw()};
 $('words61').onchange=()=>{bank=$('words61').selectedIndex;checked=0;draw()};
 $('swap61').onclick=()=>{reverse=!reverse;draw()};
 $('reset61').onclick=()=>{reverse=false;draw()};
 select(0);
 say('health','Model and scores checked');$('signal').className='good';$('body61').hidden=false;
}
