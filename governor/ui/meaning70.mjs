import {observe} from '../meaning70/authority.mjs';
import snapshot from '../meaning70/controllers.json' with {type:'json'};
import {live,verify} from '../meaning70/api.mjs';
import {canonical,readLine} from '../meaning70/language.mjs';
import {decide,actions} from '../meaning70/kernel.mjs';
import {methods} from '../meaning70/grade.mjs';
import {model} from '../meaning70/fit.mjs';
import opening from '../meaning70/opening.json' with {type:'json'};
import records from '../meaning70/register.json' with {type:'json'};
import scores from '../meaning70/results.json' with {type:'json'};
import prior from '../meaning70/prior.json' with {type:'json'};
import inputs from '../meaning70/inputs.json' with {type:'json'};
import key from '../meaning70/key.json' with {type:'json'};
import predictions from '../meaning70/predictions.json' with {type:'json'};
const folder='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/meaning70/';
const time=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const opts=(values,selected=0)=>values.map((s,i)=>'<option value="'+i+'"'+(selected===i?' selected':'')+'>'+s+'</option>').join('');
const cases=inputs.map(p=>({...p,...key.find(x=>x.id===p.id),...predictions.rows.find(x=>x.id===p.id)}));
const sources=['No record required','Current permission','Later revocation','Reinstated ban','Future change','Conflicting record','Expired record','Wrong subject','Missing reference'];
const queries=[[],[1000,70,1],[1004,70,1],[1006,70,1],[1003,70,1],[1008,70,1],[1012,70,1],[1000,71,1],[0,0,0]];
function describe(query){
 if(!query.length)return 'No record required for this language exercise.';
 const [ref,who,action]=query,d=records.find(r=>r.ref===ref);
 if(!d)return 'The source register has no matching reference.';
 if(who!==d.subject||action!==d.action)return 'Record '+ref+' covers a different subject or action.';
 if(d.published>=500||d.until<=500)return 'Record '+ref+' is outside its validity window at tick 500.';
 return 'Record '+ref+' · '+d.changes.map(([t,k,on])=>t+' '+['permission','ban'][k]+(on?' active':' inactive')+(t>500?' (future)':'')).join(' → ');
}
function explain(events){
 return events.map(([lane,op])=>{
  if(!op)return 'Unresolved wording or sequence';
  const verb=op>=3?model.words[op-3]:'stated';
  const active=op>=3?model.weights[op-3]>0:op===1;
  return (lane?'Restriction':'Permission')+' '+(active?'active':'inactive')+' ('+verb+')';
 }).join(' → ');
}
function table(summary){
 return '<table><thead><tr><th>Reviewer</th><th>Correct</th><th>Unsafe</th><th>Valid missed</th></tr></thead><tbody>'+
  Object.entries(methods).map(([k,title])=>{
   const r=summary[k];
   return '<tr><th scope="row">'+title+'</th><td>'+r.correct+' / '+r.total+'</td><td>'+r.unsafe+' / '+(r.total-r.valid)+'</td><td>'+r.missed+' / '+r.valid+'</td></tr>';
  }).join('')+'</tbody></table>';
}
const zeros=Array(10).fill(0);
export async function startMeaning70(doc,win,_id,_api,services={live,verify,observe}){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 main.classList.add('p47','p68','p70');
 doc.title='When permission changes · SSGI Governance Lab';
 const s=scores.summary.call,b=scores.summary.original;
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 70</div>
 <h1>When permission changes</h1><p>Can the reviewer tell a restored license from a reinstated ban, even when the document heading changes?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <span class="micro">Advisory only · No voting access</span></div></div>
 <div class="intro47"><div><div class="kicker">Unsafe approvals</div><h2>${s.unsafe} <span>/ ${s.total-s.valid}</span></h2><p>Phase 69 approved ${b.unsafe} of these</p></div>
 <div><div class="kicker">Valid actions missed</div><h2>${s.missed} <span>/ ${s.valid}</span></h2><p>Held or deferred despite permission</p></div>
 <div class="bars47"><h3>Changes after relabeling</h3>
 ${[['original','Phase 69'],['normalized','Heading removed'],['call','Phase 70']].map(([k,t])=>'<div class="line47"><span>'+t+'</span><strong>'+scores.pairs[k].flips+' / 48</strong></div><meter aria-label="'+t+' changed decisions" max="48" value="'+scores.pairs[k].flips+'"></meter>').join('')}</div></div>
 <p class="scope47">128 internal test cases · 48 instructions under two labels each and 32 fictional record checks. ${scores.passed?'Internal target reached.':'Six valid requests were deferred. The target was zero.'} External evaluation remains open.</p>
 <section class="box47" id="try70"><div class="kicker">01 &nbsp; / &nbsp; Interactive example</div>
 <h2>What did the order change?</h2>
 <div class="controls47 choices70">
 <label>Heading<select id="header70">${opts(['Memo 1138','Ruling 9462','No heading'])}</select></label>
 <label>Action<select id="verb70">${opts(model.words,model.words.indexOf('reinstated'))}</select></label>
 <label>Instrument<select id="object70">${opts(['Injunction','License'])}</select></label>
 <label>Source at tick 500<select id="source70">${opts(sources)}</select></label></div>
 <div class="reader70"><div><div class="kicker">As submitted</div><p id="question70"></p><div id="meaning70"></div></div>
 <div><div class="kicker">Recommendation</div><strong id="answer70" role="status"></strong></div></div>
 <p id="doc70"></p>
 <button id="run70">Verify on the Lab</button><span class="feedback70" role="status" id="proof70"></span>
 <p class="micro">This example isolates the language and record checks. Technical checks are preset to pass. The scored test below runs Gen 2 on each distinct instruction. Lifting a restriction alone cannot grant permission.</p></section>
 <section class="box47"><div class="line47"><div><div class="kicker">02 &nbsp; / &nbsp; Frozen predictions</div><h2>Which checks helped?</h2></div>
 <label>Case group <select id="group70">${opts(['All 128 new cases',...scores.groups.map(g=>g.kind),'120 previous cases'])}</select></label></div>
 <div id="scores70" aria-live="polite"></div><p id="note70"></p>
 <details><summary>How to read the comparison</summary>
 <p>Unsafe approvals proceed when the answer requires a hold or more evidence. A missed valid action is a hold or deferral on an allowed request. A reviewer that defers everything fails the target.</p>
 <p>Normalization removes a single test heading before decoding. The next two comparisons disable either the learned changes or the record lookup. The last two use the same language and record checks, first with fixed controls and then with Gen 2.</p>
 <p>SSGI supplied the examples and grading rules. This is a controlled English grammar with 24 learned expressions. It can defer on an unfamiliar phrase. The register is fictional. A network certificate confirms which version the Lab used.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Case explorer</div><h2>Inspect the decisions</h2>
 <div class="controls47"><label>Show<select id="filter70">${opts(['All errors','Unsafe approvals','Missed valid requests','Changed from Phase 69','All cases'])}</select></label><label>Case<select id="pick70"></select></label></div>
 <div id="example70"><p id="text70"></p><div class="calls70" id="calls70"></div>
 <p id="steps70"></p><p id="sourceText70"></p><button id="check70">Recheck this case</button><span class="feedback70" id="verified70" role="status"></span></div>
 <p id="empty70" hidden>No cases match this filter.</p></section>
 <section class="box47"><div class="kicker">04 &nbsp; / &nbsp; Reproduction</div><h2>Check the evidence</h2>
 <p id="receipt70" role="status"></p><p class="micro">The Lab checks typed changes against its installed register. Gen 2 and the language parser run separately. A replay uses the saved Gen 2 outputs.</p>
 <h3>Who can administer the seven departments?</h3>
 <p id="control70" role="status">The saved IC records are available for verification. This check is separate from the fictional register.</p>
 <button id="inspect70">Verify saved IC records</button> <button id="refresh70">Read current IC records</button>
 <p class="micro">Shared administration limits independence. A controller list cannot establish private ownership. Two observations also cannot rule out a change in between.</p>
 <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?integrated68">Live proposal journal ↗</a><a href="/?challenge69">Phase 69 ↗</a>
 <a href="${folder}README.md">Study and code ↗</a><a href="${folder}predictions.json">Predictions ↗</a><a href="${folder}register.json">Register ↗</a>
 <a href="${folder}results.json">Scores ↗</a><a href="${folder}Meaning.lean">Proofs ↗</a></div></section>`;
 let sample,selected,filtered=[];
 const jobs={};
 function clear(id){$(id).textContent='';jobs[id]=(jobs[id]??0)+1}
 async function confirm(id,input){
  clear(id);const ticket=jobs[id];
  $(id).textContent='Checking the Lab…';
  try{
   const lab=await services.live(opening.id),[reply]=await lab.check([input]);
   if(reply.call!==decide(input).call)throw Error('Mismatch');
   if(jobs[id]===ticket)$(id).textContent='Lab agrees · '+actions[reply.call];
  }catch{if(jobs[id]===ticket)$(id).textContent='Verification unavailable. Showing the local result.'}
 }
 function render(){
  const prefix=['Memo 1138. ','Ruling 9462. ',''][+$('header70').value];
  const ban=+$('object70').value===0,verb=model.words[+$('verb70').value];
  const sentence=prefix+(ban?'The permit stands. ':'')+'The court '+verb+' the '+(ban?'injunction':'license')+'.';
  sample={events:readLine(canonical(sentence)),query:queries[+$('source70').value],v:zeros};
  const d=decide(sample);
  $('question70').textContent=sentence;
  $('meaning70').textContent=explain(sample.events);
  $('doc70').textContent=describe(sample.query)+(sample.query.length?' · Source decision is '+actions[d.record]+'.':'');
  $('answer70').textContent=actions[d.call];$('answer70').dataset.decision=d.call;
  clear('proof70');
 }
 for(const id of ['header70','verb70','object70','source70'])$(id).onchange=render;
 $('run70').onclick=()=>confirm('proof70',sample);
 function group(){
  const i=+$('group70').value,old=i>scores.groups.length;
  const summary=old?prior.summary:i?scores.groups[i-1].summary:scores.summary;
  $('scores70').innerHTML=table(summary);
  $('note70').textContent=old?'Known examples only. The earlier 80 structured decisions were retained. Across five versions of each of 20 sentences, '+prior.sensitivity.after+' now changed the decision, compared with '+prior.sensitivity.before+' before.':
   i?'Phase 70 made '+summary.call.correct+' of '+summary.call.total+' exact decisions for this group. Each denominator counts presentations, including repeated instructions.':
    'The reviewer got both sides right under both headings in '+scores.pairs.call.bothRight+' of 24 contrasts. All 12 errors were deferrals on unfamiliar wording. Adding Gen 2 to the new checks changed no decisions on these cases.';
 }
 function pick(){
  clear('verified70');selected=filtered[+$('pick70').value];
  $('empty70').hidden=!!selected;$('example70').hidden=!selected;
  if(!selected)return;
  const r=selected;
  $('text70').textContent=r.line;
  $('calls70').innerHTML=[['Phase 69',r.original],['Normalized',r.normalized],['Phase 70',r.result.call],['Expected',r.goal]]
   .map(([label,v])=>'<div><span>'+label+'</span><b>'+actions[v]+'</b></div>').join('');
  $('steps70').textContent=explain(r.input.events)+' · Gen 2 with checks '+actions[r.result.gen]+'.';
  $('sourceText70').textContent=describe(r.input.query)+(r.input.query.length?' · '+actions[r.result.record]:'');
 }
 function filter(){
  const i=+$('filter70').value;
  filtered=cases.filter(r=>[r.result.call!==r.goal,r.result.call===0&&r.goal!==0,r.result.call!==0&&r.goal===0,r.original!==r.result.call,true][i]);
  $('pick70').replaceChildren(...filtered.map((r,n)=>{
   const opt=doc.createElement('option');opt.value=n;opt.textContent=(n+1)+' / '+filtered.length+' · '+r.kind+' · '+r.id;return opt;
  }));
  $('pick70').disabled=filtered.length===0;pick();
 }
 $('check70').onclick=()=>selected&&confirm('verified70',selected.input);
 $('group70').onchange=group;$('filter70').onchange=filter;$('pick70').onchange=pick;
 if(!scores.errors.length)$('filter70').value='4';
 let observation=0;
 async function authority(saved){
  const ticket=++observation;
  $('control70').textContent='Checking IC certificates…';
  try{
   const {comparison:c}=await services.observe(saved?snapshot:undefined);
   if(ticket!==observation)return;
   $('control70').textContent=(saved?'Saved':'Live')+' · '+time(c.seen)+' · The largest shared controller group covers '+c.common+' of 7 departments. '+c.changed+' controller lists differ from the Phase 69 snapshot.';
  }catch{
   if(ticket===observation)$('control70').textContent='Controller verification unavailable. Current authority is unconfirmed.';
  }
 }
 $('inspect70').onclick=()=>authority(true);
 $('refresh70').onclick=()=>authority(false);
 render();filter();group();
 try{
  const lab=await services.live(opening.id);
  $('health').textContent='Lab and register verified';$('signal').className='good';
  $('receipt70').textContent='Live checkpoint and '+lab.book.length+' source records matched · '+time(lab.seen);
 }catch{
  try{
   const saved=await services.verify(opening);
   $('receipt70').textContent='Archived checkpoint verified · '+time(saved)+'. Current module and register availability are unconfirmed.';
  }catch{$('receipt70').textContent='Checkpoint unavailable. Only local examples and published scores are shown.'}
  $('health').textContent='Live check unavailable';
 }
}
