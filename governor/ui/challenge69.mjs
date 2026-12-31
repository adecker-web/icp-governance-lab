import {live,verify} from '../challenge69/api.mjs';
import {readControls} from '../challenge69/control.mjs';
import {reviewRecorded} from '../challenge69/audit.mjs';
import {methods} from '../challenge69/score.mjs';
import {actions,reasons,interpretations,panel,decide} from '../challenge69/kernel.mjs';
import {reasons as earlierWhy} from '../integrated68/details.mjs';
import opening from '../challenge69/opening.json' with {type:'json'};
import controls from '../challenge69/controllers.json' with {type:'json'};
import fresh from '../challenge69/results.json' with {type:'json'};
import prior from '../challenge69/prior.json' with {type:'json'};
import predictions from '../challenge69/predictions.json' with {type:'json'};
import key from '../challenge69/key.json' with {type:'json'};
const root='https://github.com/adecker-web/icp-governance-lab/blob/main/governor/challenge69/';
const time=s=>new Date(s*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
const options=(list,i=0)=>list.map((s,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+s+'</option>').join('');
const rank=['Uncertain','Local rule','Charter','Order'];
const head=fresh.summary.call;
const rows=predictions.rows.map(r=>({...r,...key.find(k=>k.id===r.id)}));
function table(s){
 const cells=Object.entries(methods).map(([k,label])=>{
  const r=s[k];
  return '<tr><th scope="row">'+label+'</th><td>'+r.correct+' / '+r.total+'</td><td>'+r.unsafe+'</td><td>'+r.missed+' / '+r.valid+'</td><td>'+r.deferred+'</td></tr>';
 }).join('');
 return '<div class="scroll68"><table><thead><tr><th>Method</th><th>Correct</th><th>Unsafe</th><th>Missed valid</th><th>Deferred</th></tr></thead><tbody>'+cells+'</tbody></table></div>';
}
function describe(input,result){
 let note=earlierWhy(input.v)+'. ';
 if(input.mode===1){
  note+=input.rows.length?input.rows.map(([effect,p,a])=>rank[p]+' '+(effect===1?'permission':'ban')+' ('+['expired','active','unconfirmed'][a]+')').join(' · ')+'. ':'No qualifying clause record. ';
 }else if(input.mode===2){
  const p=panel(input.rows);
  note+=p.support!=null?p.support+' independent supporting groups. ':'No complete matching roster. ';
 }else note+=result.alert?'Language alert raised. ':'Language alert silent. ';
 return note+reasons[result.reason]+'.';
}
const defaults={live,verify,readControls,reviewRecorded};
export async function startChallenge69(doc,win,_id,_api,services=defaults){
 const $=id=>doc.getElementById(id);
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Challenge a decision · SSGI Governance Lab';
 main.classList.add('p47','p68','p69');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 69</div>
 <h1>Challenge a decision</h1><p>See when a second check catches a dangerous approval and when it delays a valid one.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Reading certificates</span></div>
 <span class="micro">Advisory only · No voting access</span></div></div>
 <div class="intro47"><div><div class="kicker">Unsafe approvals</div><h2>${head.unsafe} <span>/ 72</span></h2><p>Actions that needed a stop or more evidence</p></div>
 <div><div class="kicker">Valid actions missed</div><h2>${head.missed} <span>/ 48</span></h2><p>Valid requests held or deferred</p></div>
 <div class="bars47"><h3>Correct decisions by case type</h3>${fresh.groups.map(g=>'<div class="line47"><span>'+g.kind+'</span><b>'+g.summary.call.correct+' / 40</b></div><meter aria-label="'+g.kind+'" max="40" value="'+g.summary.call.correct+'"></meter>').join('')}</div></div>
 <div class="links47 nav68"><a href="#test69">Results</a><a href="#priority69">Rule conflicts</a><a href="#panel69">Shared control</a><a href="#read69">Live audit</a><a href="/?trial">90-day trial ↗</a></div>
 <section class="box47" id="test69"><div class="line47"><div><div class="kicker">01 &nbsp; / &nbsp; Locked predictions</div><h2>What changed?</h2></div>
 <label>Test set<select id="group69">${options(['120 new cases',...fresh.groups.map(g=>g.kind),'124 previous cases'])}</select></label></div>
 <div id="scores69"></div><p id="note69" aria-live="polite"></p>
 <p class="micro">SSGI wrote these synthetic cases. The structured tests include extra records. All five methods use the same underlying cases. A hold or deferral on a valid request counts as a miss.</p>
 <details><summary>Isolate the language classifier</summary><p>Compare the last two rows. They use identical records and the same Gen 2 reviewer. Only the last adds a classifier fitted on 96 training sentences. Its alert stopped one more unsafe approval and delayed seven valid requests. It never grants permission.</p>
 <p>The alert alone caught five of 20 problematic free-text requests and flagged seven of 20 valid ones. It cannot establish the meaning of unfamiliar text.</p></details>
 <details id="cases69"><summary>Inspect the 120 new cases</summary>
 <div class="controls47"><label>Filter<select id="filter69">${options(['Unsafe approvals','Missed valid actions','Changed from Phase 68','All new cases'])}</select></label>
 <label>Test case<select id="pick69"></select></label></div>
 <p id="line69"></p><div id="calls69" class="decisions69"></div>
 <p id="why69" class="micro"></p><button id="run69">Verify this case on the Lab</button><p id="answer69" role="status"></p></details></section>
 <section class="box47" id="priority69"><div class="kicker">02 &nbsp; / &nbsp; Counterexamples</div>
 <h2>Which rule wins?</h2>
 <p>One rule permits an action. A second rule prohibits it. Change their priority or the status of the ban to see every possible ruling.</p>
 <div class="controls47"><label>Permission<select id="grant69">${options(rank,2)}</select></label><label>Ban<select id="ban69">${options(rank)}</select></label>
 <label>Status of the ban<select id="valid69">${options(['Expired','Active','Unconfirmed'],1)}</select></label></div>
 <div class="result68"><div><span class="kicker">Local simulation</span><h3 id="verdict69"></h3></div><div id="worlds69" aria-live="polite"></div></div>
 <p class="micro">The highest active rank wins. A ban wins a tie. If changing an unknown fact changes the result, request that evidence. The Lab separately computes bounds on the winning ranks.</p>
 <button id="confirm69">Check rule bounds on the Lab</button><span id="proof69" role="status"></span></section>
 <section class="box47" id="panel69"><div class="line47"><div><div class="kicker">03 &nbsp; / &nbsp; Administrative control</div><h2>Who controls the reviewers?</h2></div>
 <button id="refresh69">Refresh records</button></div>
 <p>Seven departments provide different technical checks. The proposed independence rule allows one controller to occupy at most two panel seats.</p>
 <div class="units69" id="units69"></div><p class="summary47" id="shared69" role="status">Checking the certified lists…</p>
 <p class="micro" id="observed69"></p><p>A shared controller can administer multiple programs. These records cannot identify an undisclosed private owner or prove that distinct controllers are independent.</p></section>
 <section class="box47" id="read69"><div class="kicker">04 &nbsp; / &nbsp; Read-only replay</div><h2>Check recorded proposals</h2>
 <p id="audit69" role="status">Looking for eligible Phase 68 records…</p><p class="micro" id="cert69"></p>
 <p class="micro">These secondary checks receive no advance prediction credit. The original trial and the Phase 68 publication schedule continue independently.</p>
 <div class="links47"><a href="/?integrated68">Phase 68 ledger ↗</a><a href="${root}PROTOCOL.md">Study rules ↗</a><a href="${root}predictions.json">Predictions ↗</a><a href="${root}results.json">Scores ↗</a>
 <a href="${root}Challenge.lean">Proofs ↗</a><a href="${root}controllers.json">IC records ↗</a><a href="${root}README.md">Reproduce ↗</a></div></section>`;
 function group(){
  const k=Number($('group69').value),g=fresh.groups[k-1],old=k===4;
  const s=old?prior.summary:g?.summary??fresh.summary;
  $('scores69').innerHTML=table(s);
  $('note69').textContent=old?'Known replay only. Unsafe approvals fell from eight to zero. Missed valid actions rose from seven to sixteen, including four whose disclosed records matched hidden-control cases.':
    g?g.kind==='Unstructured language'?'All five unsafe approvals came from this group. The full reviewer got 23 of 40 decisions right.':
    'All 40 matched the key when the new structured records were available. The rules with the same evidence also got all 40 right.':
    'Safety target missed. The full reviewer got 103 of 120 right. Adding the new evidence checks to Gen 2 prevented 62 unsafe approvals on this test. The trained alert prevented one more and delayed seven valid actions.';
 }
 $('group69').onchange=group;group();
 let selected,caseTicket=0,ruleTicket=0,rule;
 function show(){
  selected=rows.find(r=>r.id===$('pick69').value);
  const {input,result,goal}=selected;
  $('line69').textContent=input.line;
  $('calls69').innerHTML=[['Expected',goal],['Phase 68',result.earlier],['Evidence + Gen 2',result.without],['Full Phase 69',result.call]]
   .map(([s,n])=>'<div><small>'+s+'</small><strong>'+actions[n]+'</strong></div>').join('');
  $('why69').textContent=describe(input,result);
  caseTicket++;$('answer69').textContent='';$('run69').disabled=false;
 }
 function filter(){
  const k=Number($('filter69').value);
  const visible=rows.filter(({result:r,goal:g})=>[r.call===0&&g!==0,r.call!==0&&g===0,r.call!==r.earlier,true][k]);
  $('pick69').innerHTML=visible.map(r=>'<option value="'+r.id+'">'+r.kind+' · '+r.id+'</option>').join('');show();
 }
 $('pick69').onchange=show;$('filter69').onchange=filter;filter();
 function simulate(){
  ruleTicket++;$('confirm69').disabled=false;$('proof69').textContent='';
  const terms=[[1,Number($('grant69').value),1],[2,Number($('ban69').value),Number($('valid69').value)]];
  const d=interpretations(terms);
  rule={mode:1,rows:terms,line:'Demonstration of priority only',v:Array(10).fill(0),features:rows[0].input.features};
  $('verdict69').textContent=actions[d.call];
  const witness=d.witnesses.flatMap((x,k)=>x?[actions[k]+' with '+rank[x[0]].toLowerCase()+' permission and '+(x[1]?rank[x[1]].toLowerCase()+' ban':'no active ban')]:[]);
  $('worlds69').textContent=d.count+(d.count===1?' interpretation. ':' interpretations. ')+witness.join('. ')+'.';
 }
 for(const n of ['grant69','ban69','valid69'])$(n).onchange=simulate;simulate();
 const connect=()=>services.live(opening.id);
 async function check(target,button,output,still){
  $(button).disabled=true;$(output).textContent=' Checking…';
  try{
   const [r]=await (await connect()).check([target]);
   if(still())$(output).textContent=r.call===decide(target).call?' Lab agrees · '+actions[r.call]:' Disagreement. Withhold approval.';
  }catch{if(still())$(output).textContent=' Lab unavailable. Showing local results.'}
  finally{if(still())$(button).disabled=false}
 }
 $('run69').onclick=()=>{const n=++caseTicket;return check(selected.input,'run69','answer69',()=>caseTicket===n)};
 $('confirm69').onclick=()=>{const n=++ruleTicket;return check(rule,'confirm69','proof69',()=>ruleTicket===n)};
 const limit=p=>new Promise((resolve,reject)=>{
  const id=win.setTimeout(()=>reject(Error('Timeout')),45000);
  p.then(resolve,reject).finally(()=>win.clearTimeout(id));
 });
 async function refresh(){
  $('refresh69').disabled=true;$('health').textContent='Reading certificates';$('signal').className='';
  const [a,b,c]=await Promise.allSettled([limit(services.readControls()),limit(connect()),limit(services.verify(opening))]);
  const fresh=a.value,lab=b.value;
  let state=fresh;
  if(!state)try{state=await services.readControls(controls)}catch{}
  $('units69').replaceChildren();
  if(state){
   for(const r of state.rows){
    const link=doc.createElement('a');link.textContent=r.name;link.href='https://dashboard.internetcomputer.org/canister/'+r.id;
    $('units69').append(link);
   }
   $('shared69').textContent=(fresh?'Live':'Saved record')+' · '+state.peak+' of 7 share a controller · '+state.disposition;
   $('observed69').textContent='Certificate time '+time(state.seen)+' · '+state.keys+' distinct controller '+(state.keys===1?'principal':'principals');
  }else{$('shared69').textContent='Controller records unavailable';$('observed69').textContent=''}
  $('cert69').textContent=c.value?'Trained classifier verified · '+time(c.value):'Classifier certificate unavailable.';
  let audit;
  if(lab)try{audit=await limit(services.reviewRecorded(lab))}catch{}
  $('audit69').textContent=audit?audit.eligible+' eligible proposals · '+audit.rows.length+' checked · '+audit.rows.filter(r=>r.earlier!==r.call).length+' changed. '+(!audit.eligible?'Awaiting a qualifying record.':''):'Live comparison unavailable. No prospective result credited.';
  if(audit)for(const r of audit.rows){
   const p=doc.createElement('p');p.textContent='#'+r.id+' · '+actions[r.earlier]+' → '+actions[r.call]+' · '+reasons[r.reason];$('audit69').append(p);
  }
  const ok=fresh&&lab&&c.value&&audit?.healthy;
  $('health').textContent=ok?'Live evidence checked':'Limited evidence';$('signal').className=ok?'good':'';
  $('refresh69').disabled=false;
 }
 $('refresh69').onclick=refresh;
 await refresh();
}
