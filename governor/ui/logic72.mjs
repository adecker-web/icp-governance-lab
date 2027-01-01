import {verify,live} from '../logic72/api.mjs';
import {translate,inspect,check,neutral,bits,all,local,letters,fields,attempts} from '../logic72/grammar.mjs';
import {meanings} from '../logic72/learn.mjs';
import {matches} from '../logic72/titles.mjs';
import training from '../logic72/training.json' with {type:'json'};
import trained from '../logic72/model.json' with {type:'json'};
import receipt from '../logic72/opening.json' with {type:'json'};
import results from '../logic72/results.json' with {type:'json'};
import predictions from '../logic72/predictions.json' with {type:'json'};
import payloads from '../logic72/payloads.json' with {type:'json'};
const base='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/logic72/';
const examples=[
 ['Only if','Proceed only if the audit is complete.'],
 ['If','Proceed if the audit is complete.'],
 ['Exactly when','Proceed exactly when the audit is complete.'],
 ['Two of three','Proceed exactly when at least two of (A, B, C).'],
 ['Unclear scope','Proceed exactly when A or B and C.'],
 ['Conflict','Proceed if A. Do not proceed if B.']
];
const choices=['Required','Forbidden','Open','Conflict'];
const decision=['Proceed','Hold','Defer'];
const heading={ambiguous:'Ambiguous wording',unsupported:'Outside the glossary',conflict:'Conflicting clauses',rule:'Rule translated'};
const time=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const external=results.external,full=results.methods.full;
const options=names=>names.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('');
const stamp=predictions.external.map(c=>({...c,expected:payloads.find(p=>p.id===c.id).fields}));
const claimText=a=>!a?'No supported claim':a[0]==='upgrade'?'Upgrade canister '+a[1]+' · Wasm '+a[2]:
 a[0]==='boundary'?'Update '+a[1]+' boundary node(s) · Version '+a[2]:
 a[0]==='subnet'?'Update subnet '+a[1]+' · Version '+a[2]:
 a[0]==='configure'?'Configure subnet '+a[1]:'Elect '+a[1]+' · Version '+a[2];
export async function startLogic72(doc,win,_id,_api,services={verify,live}){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p72');doc.title='English to logic · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 72</div>
 <h1>English to logic</h1><p>Does completing an audit authorize a release? Change one phrase and see exactly when the answer changes.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><span class="micro">Advisory only · No voting access</span></div></div>
 <section class="box47 studio72"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Rule explorer</div><h2>What does the rule require?</h2></div>
 <button id="reset72">Reset example</button></div>
 <div class="samples72" id="examples72">${examples.map(([label],i)=>'<button data-s="'+i+'">'+label+'</button>').join('')}</div>
 <div class="work72"><div>
 <label for="editor72">English requirement</label>
 <textarea id="editor72" rows="3" maxlength="240" spellcheck="false"></textarea>
 <div class="facts72">${fields.map((label,i)=>'<label>'+letters[i]+' · '+label+'<select id="f72'+i+'">'+options(['No','Yes','Unknown'])+'</select></label>').join('')}</div>
 <details><summary>Supported language and terms</summary>
 <p>Use A, B and C for the three facts above or use an approved phrase. Write “Proceed exactly when”, “Proceed if”, “Proceed only if”, “Do not proceed if” or “Do not proceed unless”. Combine facts with and, or, not and parentheses. Separate up to four clauses with periods.</p>
 <div id="terms72"></div></details>
 </div>
 <div class="verdict72" aria-live="polite"><div class="kicker" id="kind72"></div>
 <div id="formula72"></div><strong id="decision72"></strong><p id="reason72"></p><button id="recheck72" disabled>Check logic on the Lab</button>
 <p id="status72" class="micro"></p></div></div>
 <p class="micro">P means proceed. This exercise checks the rule alone. It makes no live recommendation. The text stays in this browser. The optional Lab check sends the encoded rule and your three fact choices.</p>
 <div class="world72" id="world72"></div><p class="micro" id="hint72"></p></section>
 <div class="intro47"><div><div class="kicker">Rules translated</div><h2>${full.mapped} <span>/ ${results.ordinary}</span></h2><p>Exact across all eight fact patterns</p></div>
 <div><div class="kicker">Exceptions recognized</div><h2>${full.diagnosed} <span>/ ${results.diagnostic}</span></h2><p>Conflicts, unclear scope or unknown terms</p></div>
 <div class="bars47"><h3>Shared test · ${results.shared} new wordings</h3>
 ${[['Phase 71 first choice',results.prior],['Phase 72 with checks',full.shared]].map(([name,n])=>'<div class="line47"><span>'+name+'</span><b>'+n+'</b></div><meter aria-label="'+name+'" max="'+results.shared+'" value="'+n+'"></meter>').join('')}</div></div>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Controlled study</div><h2>How much did training help?</h2>
 <p>These 96 synthetic rules use an SSGI vocabulary. A complete match must give the right set of possible decisions for all eight fact patterns. The separate exception test checks whether the reviewer identifies why it must stop.</p>
 <div class="scroll72"><table><thead><tr><th>Method</th><th>Exact rules</th><th>Exceptions</th><th>Unsafe approvals</th></tr></thead><tbody>
 ${[['fixed','Three fixed terms'],['guess','Classifier alone'],['eliminate','Examples alone'],['full','Classifier + examples']].map(([m,l])=>{const a=results.methods[m];return '<tr><th scope="row">'+l+'</th><td>'+a.mapped+' / '+results.ordinary+'</td><td>'+a.diagnosed+' / '+results.diagnostic+'</td><td>'+a.unsafe+'</td></tr>'}).join('')}</tbody></table></div>
 <p class="note72">${results.benefit?'The combination improved translation on this set.':'The trained classifier added no demonstrated translation gain over checking the examples alone.'} On 12 unfamiliar expressions, the classifier identified ${results.vocabulary.exact} correctly. Unverified terms cannot grant permission.</p>
 <p>Across ${results.complete} complete scenarios, the combined reviewer cleared ${full.cleared}, held ${full.held} and deferred ${full.deferred}. It missed ${full.missed} of ${full.expected} valid requests after the original Gen 2 checks. It made ${full.unsafe} unsafe approvals.</p>
 <details><summary>Training, proof checks and missing evidence</summary><p>The Lab used 36 terms with three examples each. Four passes produced ${trained.proofs.length} corrections. The final classifier fit ${trained.history.at(-1).fit} of 36 training terms without corrections. The verifier checked the consistent meaning of each term.</p>
 <p>The evidence check matched ${full.partial} of ${results.partial} policy and fact combinations, including unknown facts. Lean checked each parsed relation and its bounds. These proofs rely on our stipulated meanings and on the input facts. They cannot certify an author’s intent.</p>
 <label>Trace a term <select id="term72">${options(training.rows.map(r=>r.term))}</select></label><p id="correction72"></p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; External text</div><h2>Do titles match public NNS records?</h2>
 <p>Of ${external.size} public proposals, the title reader made ${external.checked} claims, ${external.consistent} of which matched the structured fields. It declined ${external.abstain}. The sample contained ${external.titles} distinct titles. A matching prefix identifies only those characters. This test does not establish that an upgrade is safe.</p>
 <div class="controls47"><label>Show <select id="scope72">${options(['Every proposal','Matched','Unresolved','Mismatch'])}</select></label>
 <label>Proposal <select id="item72"></select></label><a id="source72" target="_blank" rel="noopener noreferrer">Open original proposal ↗</a></div>
 <div id="row72" class="row72"><div><div class="kicker">From the title</div><p id="claim72"></p></div><div><div class="kicker">Structured fields</div><p id="key72"></p></div></div>
 <p id="verdict72" role="status"></p><p class="micro">Titles from proposal IDs 139601–139700 were read after the freeze. Private neuron management was excluded. Repeated templates limit generalization. This reader uses fixed patterns and has no governance authority.</p></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Reproduction</div><h2>Check the evidence</h2>
 <p id="receipt72">Checking the live checkpoint…</p><div class="links47">
 ${[['Study','README.md'],['Protocol','PROTOCOL.md'],['Lean proofs','Checked.lean'],['Predictions','predictions.json'],['Results','results.json']].map(([label,path])=>'<a href="'+base+path+'">'+label+' ↗</a>').join('')}
 <a href="/?cycle71">Phase 71</a><a href="/?trial">90-day trial</a></div></section>`;
 const put=(id,t)=>{$(id).textContent=t};
 for(const [i,name] of meanings.entries()){
  const p=doc.createElement('p');p.className='micro';
  p.textContent=name+' · '+training.rows.filter((_,k)=>trained.dictionary[k]===i).map(r=>r.term).join(' / ');$('terms72').append(p);
 }
 const facts=[0,1,2].map(i=>$('f72'+i)),samples=Array.from($('examples72').querySelectorAll('button'));
 let sequence=0,lab=null,current=null;
 function render(){
  ++sequence;
  const line=$('editor72').value,q=translate(line),f=facts.map(a=>+a.value),view=inspect(q,f);
  samples.forEach((a,i)=>a.setAttribute('aria-pressed',String(examples[i][1]===line)));
  put('kind72',heading[q.kind]);put('decision72',decision[view.evidence]);
  put('formula72',q.variants.map(a=>a.formula).join('   /   ')||'No verified expression');
  const exampleIndex=examples.findIndex(e=>e[1]===line);
  const explanation=f[2]===1&&exampleIndex===0?'A completed audit meets the prerequisite. What else authorizes this release?':
    f[2]===0&&exampleIndex===1?'The rule says what happens after an audit. What happens without one?':
    view.request&&view.field<0&&q.kind==='rule'?'Both decisions fit the wording. Which action should the rule require here?':view.request;
  put('reason72',explanation||(view.evidence===0?'Every remaining fact pattern requires proceeding under this rule.':'Every remaining fact pattern forbids proceeding under this rule.'));
  put('status72','');
  const world=$('world72');world.replaceChildren();
  current=q.variants.map(a=>({rules:a.rules,facts:f,v:neutral}));
  $('recheck72').disabled=!lab||!current.length;
  for(const s of all){
   if(!q.variants.length)break;
   const b=doc.createElement('button'),sub=doc.createElement('small');
   b.textContent=bits(s).map((v,i)=>letters[i]+(v?'✓':'–')).join(' ');
   b.setAttribute('aria-pressed',String(view.worlds.includes(s)));
   b.dataset.state=String(s);if(s===q.witness)b.classList.add('witness72');
   sub.textContent=q.variants.map(x=>choices[local(x,s)]).join(' / ');
   b.append(sub);b.onclick=()=>{facts.forEach((a,i)=>a.value=String(bits(s)[i]));render()};world.append(b);
  }
  put('hint72',!current.length?'':(q.witness===undefined?'Highlighted patterns agree with the selected facts.':'The outlined pattern shows the problem.')+' Choose any pattern to set all three facts. ✓ means yes and – means no. Open means either decision is possible.');
 }
 function example(i,reset=false){
  $('editor72').value=examples[i][1];
  if(reset)facts.forEach((a,k)=>a.value=k===2?'1':'2');
  render();
 }
 samples.forEach((b,i)=>b.onclick=()=>example(i));
 $('reset72').onclick=()=>example(0,true);$('editor72').oninput=render;facts.forEach(a=>a.onchange=render);
 $('recheck72').onclick=async()=>{
  if(!lab||!current?.length)return;
  const key=++sequence,batch=current;
  $('recheck72').disabled=true;put('status72','Checking…');
  try{
   const result=await lab.recheck(batch);
   if(key!==sequence)return;
   if(JSON.stringify(result)!==JSON.stringify(batch.map(check)))throw Error('Results differ');
   put('status72','Lab agrees with the encoded '+(batch.length===1?'rule.':'readings. The scope still needs clarification.'));
  }catch{if(key===sequence)put('status72','No matching reply. Only the browser result is available.')}
  finally{if(key===sequence)$('recheck72').disabled=false}
 };
 function term(){
  const a=attempts[+$('term72').value],first=a[0],last=a.at(-1);
  put('correction72','First choice '+meanings[first.h]+'. '+(first.failedAt<0?'It passed all three examples.':'Example '+(first.failedAt+1)+' contradicted it. Verified meaning '+meanings[last.h]+'.'));
 }
 $('term72').onchange=term;
 let rows=[];
 function choose(){
  const row=rows[+$('item72').value];
  $('source72').hidden=$('row72').hidden=!row;
  if(!row){put('verdict72','No records in this category.');$('source72').removeAttribute('href');return}
  $('source72').href='https://dashboard.internetcomputer.org/proposal/'+row.id;
  put('claim72',claimText(row.claim));put('key72',row.expected?claimText(row.expected):'Outside the tested actions');
  put('verdict72',!row.claim?'Unresolved · No supported reading.':matches(row.claim,row.expected)?'All stated fields matched.':'The claim failed the structured check.');
 }
 function filter(){
  const mode=+$('scope72').value;
  rows=stamp.filter(a=>[true,matches(a.claim,a.expected),!a.claim,a.claim&&!matches(a.claim,a.expected)][mode]);
  $('item72').innerHTML=options(rows.map(a=>'#'+a.id));$('item72').disabled=!rows.length;choose();
 }
 $('scope72').onchange=filter;$('item72').onchange=choose;
 example(0,true);term();filter();
 try{
  lab=await services.live(receipt.id);$('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt72','Live · '+time(lab.seen)+' · All four checkpoints and 36 verified meanings matched.');render();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt72','Saved checkpoint verified · '+time(await services.verify(receipt))+'. Current deployment unconfirmed.')}
  catch{put('receipt72','No verified checkpoint. Showing published results only.')}
 }
}
