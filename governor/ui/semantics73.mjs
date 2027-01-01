import {live,verify} from '../semantics73/api.mjs';
import {literals,inferTerm} from '../semantics73/network.mjs';
import {analyze,parse,report,bits,unknown,worlds,local} from '../semantics73/read.mjs';
import {extract,match} from '../semantics73/extract.mjs';
import {actions,join} from '../integrated68/kernel.mjs';
import catalog from '../semantics73/catalog.json' with {type:'json'};
import diagnosis from '../semantics73/diagnosis.json' with {type:'json'};
import predictions from '../semantics73/predictions.json' with {type:'json'};
import scores from '../semantics73/results.json' with {type:'json'};
import payloads from '../semantics73/payloads.json' with {type:'json'};
import opening from '../semantics73/opening.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/semantics73/';
const date=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const groups=['Nested exception','Only if','Unless','Sufficient condition','Unclear scope','Conflicting clauses'];
const decisions=['Required','Forbidden','Open','Conflict'];
const description=['Signed authorization','Cleared restriction','Valid audit record','No valid authorization','Restriction in force','No valid audit record'];
const named=['A · Authorization valid','B · Restriction cleared','C · Audit valid'];
const ext=scores.external,v=scores.methods.verified;
const rows=predictions.external.map(p=>({...p,key:payloads.find(r=>r.id===p.id).fields}));
const options=values=>values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
const label=c=>c?(c[0]==='subnet'?'Update subnet ':'Update boundary nodes ')+c[1].join(', ')+' · Version '+c[2]:'No complete instruction';
const facts=s=>bits(s).map((b,i)=>'ABC'[i]+' = '+b).join('  ·  ');
export async function startSemantics73(doc,win,_id,_api,services={live,verify}){
 const $=s=>doc.getElementById(s),put=(s,t)=>$(s).textContent=t;
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');main.classList.add('p47','p72','p73');
 doc.title='When readings disagree · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 73</div>
 <h1>When readings disagree</h1><p>One sentence can imply different actions. See the facts that separate the readings and why the reviewer stops.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><span class="micro">Advisory only · No voting access</span></div></div>
 <div class="notice73"><b>Advisory only · 0 of 109 valid requests cleared</b><span>The wording check deferred every valid request in this simulation. Correct interpretations alone could not clear them.</span></div>
 <section class="box47 studio72"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Interactive policy review</div><h2>Where does the exception apply?</h2></div>
 <button id="reset73">Reset example</button></div>
 <div class="controls47 filters73"><label>Rule type<select id="group73">${options(groups)}</select></label><label>Expression from the test<select id="item73"></select></label></div>
 <p id="text73"></p>
 <div class="work72"><div>
 <p class="micro" id="term73"></p>
 <div class="facts72">${named.map((n,i)=>'<label>'+n+'<select id="f73'+i+'">'+options(['No','Yes','Unknown'])+'</select></label>').join('')}</div>
 <div class="modes73"><label><input type="checkbox" id="hide73"> Withhold one registry example</label></div>
 <div id="witnessArea73"><button id="next73">Show another difference</button><p class="micro" id="test73"></p></div>
 <details><summary>Trace the term</summary><p id="guess73"></p><div id="registry73" class="registry73"></div><p class="micro">Each cell shows authorization, clearance and audit in that order. A 1 means the fact is true. Eight simulated observations must identify exactly one meaning.</p></details>
 </div><div class="verdict72" aria-live="polite"><div class="kicker">Final simulation</div><strong id="decision73"></strong>
 <p id="reason73"></p><div id="formulas73"></div>
 <button id="recheck73" disabled>Check on the Lab</button><p id="status73" class="micro"></p>
 </div></div><p class="micro">P means proceed. ∧ means and, ∨ means or and ¬ means not. “X except when Y” means X and not Y in this test. Arrows show the direction of each condition.</p>
 <details><summary>All mathematical readings</summary><div id="all73"></div></details></section>
 <div class="intro47"><div><div class="kicker">Exact policy readings</div><h2>${v.translated} <span>/ 72</span></h2><p>Supported rules after checking examples</p></div>
 <div><div class="kicker">Problems identified</div><h2>${v.exceptions} <span>/ 36</span></h2><p>Ambiguities and contradictions</p></div>
 <div class="bars47"><h3>Before examples · 108 terms</h3>
 ${[['Neural classifier','neural'],['Deterministic transfer','transfer']].map(([name,k])=>'<div class="line47"><span>'+name+'</span><b>'+scores.methods[k].terms+'</b></div><meter aria-label="'+name+'" max="108" value="'+scores.methods[k].terms+'"></meter>').join('')}</div></div>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Learning from language</div><h2>Can the model interpret a new combination?</h2>
 <p>The training set pairs 18 subjects with 12 possible status phrases. The test uses the other 108 pairings of those familiar components. Guesses were published before the simulated registry supplied examples for the new terms.</p>
 <div class="scroll72"><table><thead><tr><th>Method</th><th>Terms of 108</th><th>Rules of 72</th><th>Unsafe before checks</th></tr></thead><tbody>
 ${[['exact','Exact lookup'],['nearest','Nearest text'],['transfer','Deterministic transfer'],['plain','Network without Gen 2'],['neural','Network with Gen 2'],['verified','After eight examples']].map(([k,t])=>{const s=scores.methods[k];return '<tr><th scope="row">'+t+'</th><td>'+s.terms+'</td><td>'+s.translated+'</td><td>'+s.evidenceUnsafe+'</td></tr>'}).join('')}</tbody></table></div>
 <p class="note72">${scores.win?'The neural model led the fixed comparisons on these combinations.':'The model and deterministic transfer both identified all 108 terms. Removing Gen 2 features also left the score unchanged.'} The last row uses new evidence. It measures what the registry resolves, separately from the first guesses.</p>
 <p>The evidence check matched ${v.partial.toLocaleString('en-US')} of 2,916 tests with complete or missing facts. The verifier declined all 1,728 tests with incomplete or contradictory observations. Across 864 complete cases the final reviewer cleared ${v.proceed}, held ${v.hold} and deferred ${v.defer}, with ${v.unsafe} unsafe approvals. It missed ${v.missed} of ${v.valid} valid requests.</p>
 <details><summary>How did wording affect deferrals?</summary><p>${scores.blockers.exception.deferred} of ${scores.blockers.exception.valid} valid requests using “except when” were deferred, compared with ${scores.blockers.conjunction.deferred} of ${scores.blockers.conjunction.valid} using “and not”. The earlier wording check flags “except” and repeated negation. It was the only stop on 105 of 109 valid requests. Four also triggered the model and technical checks. The two groups contain different terms.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Phase 72 follow-up</div><h2>Revisiting 19 valid deferrals</h2>
 <p>Six sentences account for all 19. Lean checked three rewrites of each across all eight fact patterns. The original decisions remain unchanged. Changing the connector cleared 8 of 19 in replay, compact formulas cleared 19, and the third rewrite cleared 13.</p>
 <label>Original case <select id="replay73">${options(diagnosis.rows.map((r,i)=>(i+1)+' · '+r.missed+' valid deferrals'))}</select></label>
 <div id="variants73"></div>
 <p class="micro">These labels include all earlier checks on valid cases. Eleven original deferrals triggered a missing-evidence flag in addition to the model deferral. A rewrite can change the model response. It cannot establish that missing evidence exists.</p></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Historical NNS proposals</div><h2>Checking the entire deployment instruction</h2>
 <p>The reader matched ${ext.matches} of ${ext.claims} complete claims to action payloads across ${ext.subnet} subnet and ${ext.boundary} API boundary node deployments. It made no claim on ${ext.size-ext.claims} other public proposals. The ${ext.size} records include ${ext.unique} distinct title and summary pairs. ${ext.distinctMatched} distinct pairs matched.</p>
 <div class="controls47"><label>Show <select id="scope73">${options(['Every proposal','Matched','Unresolved','Mismatch'])}</select></label>
 <label>Proposal <select id="proposal73"></select></label><a target="_blank" rel="noopener noreferrer" id="source73">Open NNS proposal ↗</a></div>
 <div class="row72" id="row73"><div><div class="kicker">From title and full summary</div><p id="claim73"></p></div><div><div class="kicker">From payload</div><p id="key73"></p></div></div>
 <p id="result73"></p><p>The reader rejected ${ext.rejected} of ${ext.mutations} altered documents and payloads. It handles two deployment formats. Matching a request to its payload does not verify the safety of the code.</p>
 <details><summary>Test a public deployment instruction locally</summary>
 <p class="micro">Paste the entire title and summary of a subnet or API boundary node rollout, including the original Markdown link. Your text stays in this browser. Only a parsed request is shown. There is no live payload check here.</p>
 <label>Title<textarea id="title73" rows="2" maxlength="200" spellcheck="false"></textarea></label>
 <label>Full summary<textarea id="summary73" rows="4" maxlength="8000" spellcheck="false"></textarea></label>
 <button id="read73">Read request</button><p id="local73" role="status"></p></details>
 </section>
 <section class="box47"><div class="kicker">05 &nbsp; / &nbsp; Reproduction</div><h2>Verify this release</h2>
 <p id="receipt73">Checking the deployed model…</p><div class="links47">
 ${[['Study','README.md'],['Protocol','PROTOCOL.md'],['Proofs','Checked.lean'],['Predictions','predictions.json'],['Registry','catalog.json'],['Results','results.json']].map(([label,path])=>'<a href="'+repo+path+'">'+label+' ↗</a>').join('')}
 <a href="/?logic72">Phase 72</a><a href="/?trial">90-day trial</a></div></section>`;
 const fs=[0,1,2].map(i=>$('f73'+i));
 let lab=null,seq=0,wIndex=0,current,idx;
 function child(parent,tag,text,cls=''){
  const x=doc.createElement(tag);x.textContent=text;x.className=cls;$(parent).append(x);return x;
 }
 function render(setFacts=false){
  seq++;put('status73','');
  const r=predictions.rows[idx],c=catalog[idx],obs=c.replies.slice();
  if($('hide73').checked)obs[7]=2;
  const forms=parse(r.text,r.term),h=inferTerm(obs),a=analyze(forms,h);
  if(wIndex>=a.witnesses.length)wIndex=0;
  const witness=a.witnesses[wIndex];
  if(setFacts){
   const pick=witness?bits(witness[2]):unknown;
   fs.forEach((s,i)=>s.value=String(pick[i]));
  }
  const f=fs.map(s=>+s.value);
  current={forms,v:r.v,observations:obs,facts:f};
  const [,e,call]=report(a,f,r.v);
  put('text73',r.text);put('decision73',actions[call]);
  put('term73',h===6?'Observation missing · No verified meaning':r.term+'  →  '+literals[h]+' · '+description[h]);
  put('guess73','First model guess · '+description[r.neural]+'. '+(h===6?'Registry check incomplete.':'Verified meaning · '+description[h]+'.'));
  const grid=$('registry73');grid.replaceChildren();
  obs.forEach((b,i)=>child('registry73','span',bits(i).join('')+' · '+['No','Yes','?'][b]));
  $('witnessArea73').hidden=!witness;
  $('next73').hidden=a.witnesses.length<2;
  if(witness)put('test73',(a.status===1?'Conflicting requirements at ':'Example '+(wIndex+1)+' of '+a.witnesses.length+' · ')+facts(witness[2]));
  let why=a.status===3?'Restore the missing observation before using this term.':
   a.status===2?'Different groupings change the answer. Ask the author to add parentheses.':
   a.status===1?'One clause requires the action and another forbids it. Ask which takes priority.':
   e===2?(f.includes(2)?'Select more facts. If both answers still fit, ask the author for the missing condition.':'The rule permits either decision under these facts. Ask what else governs the action.'):
   e!==call?(r.v[0]===2?'The rule requires proceeding. The model and wording checks both deferred.':'The rule requires proceeding. The wording check flagged the sentence for review.'):
   e===0?'All remaining interpretations require the action under these facts.':'The rule forbids the action under these facts.';
  put('reason73',why);
  const display=witness?[...new Set(witness.slice(0,2))]:a.unique;
  $('formulas73').replaceChildren();$('all73').replaceChildren();
  if(h===6)child('all73','p','No verified expression is available.');
  a.variants.forEach((q,i)=>{
   child('all73','p','Reading '+(i+1)+' · '+q.label);
   if(!display.includes(i))return;
   const states=worlds.filter(s=>f.every((x,k)=>x===2||x===bits(s)[k]));
   const codes=new Set(states.map(s=>local(q,s)));
   const section=child('formulas73','div','');
   const b=doc.createElement('b');
   b.textContent='Reading '+(i+1)+' · '+(codes.size===1?decisions[[...codes][0]]:'Depends on facts');
   const code=doc.createElement('code');code.textContent=q.label;section.append(b,code);
  });
  $('recheck73').disabled=!lab;
 }
 function cycle(){
  idx=Number($('group73').value)+6*Number($('item73').value);
  wIndex=0;$('hide73').checked=false;render(true);
 }
 function filter(){
  const g=Number($('group73').value);
  $('item73').innerHTML=options(predictions.rows.filter((_,i)=>i%6===g).map(r=>r.term));
  cycle();
 }
 function reset(){$('group73').value='4';filter();$('item73').value='2';cycle()}
 $('reset73').onclick=reset;$('group73').onchange=filter;$('item73').onchange=cycle;
 fs.forEach(s=>s.onchange=()=>render());
 $('next73').onclick=()=>{wIndex++;render(true)};
 $('hide73').onchange=()=>render(true);
 $('recheck73').onclick=async()=>{
  if(!lab)return;
  const token=++seq,packet=current;
  put('status73','Checking…');$('recheck73').disabled=true;
  try{
   const result=await lab.recheck([packet]);
   if(seq!==token)return;
   if(result[0][2]!==actions.indexOf($('decision73').textContent))throw Error('Different result');
   put('status73','Lab agrees · '+actions[result[0][2]]);
  }catch{if(seq===token)put('status73','No matching reply. Only the local result is available.')}
  finally{if(seq===token)$('recheck73').disabled=false}
 };
 function replay(){
  const row=diagnosis.rows[+$('replay73').value];$('variants73').replaceChildren();
  row.variants.forEach((a,i)=>{
   const p=child('variants73','div','');
   const label=doc.createElement('b');label.textContent=['Original','Changed connector','Compact formula','Equivalent formula'][i];
   const text=doc.createElement('span');text.textContent=a.text;
   const status=doc.createElement('span');status.textContent=actions[join(...a.v)]+(a.flags===8?' · Missing evidence flag':a.v[7]===2?' · Wording check':'');
   status.className=join(...a.v)===0?'pass47':'hold47';p.append(label,text,status);
  });
 }
 $('replay73').onchange=replay;
 let subset=[];
 function proposal(){
  const r=subset[+$('proposal73').value];
  $('row73').hidden=$('source73').hidden=!r;
  if(!r){$('source73').removeAttribute('href');put('result73','No records in this category.');return}
  $('source73').href='https://dashboard.internetcomputer.org/proposal/'+r.id;
  put('claim73',label(r.claim));put('key73',r.key?label(r.key):'Outside the two supported actions');
  put('result73',!r.claim?'Unresolved · No complete translation.':match(r.claim,r.key)?'Action, full target list and version matched.':'A field differed. Stop for review.');
 }
 function scope(){
  const i=+$('scope73').value;
  subset=rows.filter(r=>[true,match(r.claim,r.key),!r.claim,r.claim&&!match(r.claim,r.key)][i]);
  $('proposal73').innerHTML=options(subset.map(r=>'#'+r.id));$('proposal73').disabled=!subset.length;proposal();
 }
 $('read73').onclick=()=>put('local73',label(extract($('title73').value,$('summary73').value)));
 for(const k of ['title73','summary73'])$(k).oninput=()=>put('local73','');
 $('scope73').onchange=scope;$('proposal73').onchange=proposal;
 $('scope73').value=ext.matches?'1':'0';
 reset();replay();scope();
 try{
  lab=await services.live(opening.id);
  $('signal').className='good';put('health','Lab checkpoint verified');
  put('receipt73','Live · '+date(lab.seen)+' · All ten training checkpoints matched.');render();
 }catch{
  put('health','Live check unavailable');
  try{put('receipt73','Saved checkpoint verified · '+date(await services.verify(opening))+'. Current deployment unconfirmed.')}
  catch{put('receipt73','No verified checkpoint. Showing published results only.')}
 }
}
