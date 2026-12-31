import {review,replay,permits,owners} from '../adapt47/review.mjs';

const git='https://github.com/adecker-web/icp-governance-lab';
const files=git+'/blob/main/governor/adapt47/';
const format=n=>n.toLocaleString('en-US');
const pct=(n,d)=>(100*n/d).toFixed(1)+'%';
const equal=(a,b)=>a.every((v,j)=>v===b[j]);
const letter=n=>String.fromCharCode(65+n);
const answer=b=>b?'Pass':'Hold';
const fields=['Evidence','Checks','Provider limit','Owner limit','Vote and family counts'];
const watch=['All seven requirements met','Evidence missing','Checks failed','Three seats with one provider',
 'Three seats with one owner','Three families','Four yes votes','Two families voting yes'];

function chips(x,rule=false){
 const [e,c,p,o,f,y,g]=x;
 return [['Evidence',e?(rule?'Required':'Present'):(rule?'Optional':'Missing')],
 ['Checks',c?(rule?'Required':'Passed'):(rule?'Optional':'Failed')],
 ['Top provider',(rule?'≤ ':'')+(7-p)],['Top owner',(rule?'≤ ':'')+(7-o)],
 ['Families',(rule?'≥ ':'')+f],['Yes votes',(rule?'≥ ':'')+y],['Yes families',(rule?'≥ ':'')+g]]
 .map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
}

function panelView(p,idx,strict){
 const n=owners(p),ok=!strict||n>=4;
 return `<div class="panel47">
  <div class="line47"><b>Panel ${idx?'B':'A'} · ${n} owners voting yes</b><strong class="${ok?'pass47':'hold47'}">${answer(ok)}</strong></div>
  <div class="seats47">${p.seats.map(([,o,,yes])=>`<div class="${yes?'owner47-'+o:'no47'}"><span>${yes?'Yes':'No'}</span><b>${letter(o)}</b></div>`).join('')}</div>
 </div>`;
}

function measureBar(name,n,d){
 return `<div class="line47"><span>${name}</span><b>${format(Math.round(n))} · ${pct(n,d)}</b></div>
 <meter min="0" max="${d}" value="${n}" aria-label="${name}">${pct(n,d)}</meter>`;
}

export async function startAdapt47(doc,win,_id,_open,load=review){
 const $=id=>doc.getElementById(id),text=(id,s)=>{$(id).textContent=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Detecting rule changes · SSGI Governance Lab';
 main.classList.add('p47');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 47</div>
 <h1>When the voting rule changes</h1>
 <p>Can a model detect a change in the proposed seven-seat review panel and identify the new rule from yes-or-no answers?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body47" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The recorded questions or results failed verification. Results are withheld.');return;
 }
 const {r,groups,rules,panels,average,longest}=data;
 const changes=rules.length-1,limit=r.depth.at(-1)[0],count=r.probes.length;
 $('body47').innerHTML=`
 <section class="intro47">
  <div><div class="kicker">Detect a change</div><h2>${count} <span>checks</span></h2>
  <p>The smallest set that catches every change from the current rule within this model.</p></div>
  <div><div class="kicker">Recover a rule</div><h2>${limit} <span>questions</span></h2>
  <p>The lowest possible worst case for learning any one of ${format(rules.length)} rules from scratch.</p></div>
  <div class="bars47"><h3>Changes detected out of ${format(changes)}</h3>
   ${measureBar('Eight targeted checks',changes,changes)}
   ${measureBar('Eight random checks',average,changes)}
   <small>Random result averaged over ${r.randomHits.length} samples.</small></div>
 </section>
 <p class="scope47">Both guarantees assume accurate, consistent answers and seven fixed measurements. Monitoring followed by recovery used up to <b>${r.combined.at(-1)[0]} distinct questions</b>. The ownership test below adds a separate check.</p>
 <section class="box47 split47">
  <div><div class="kicker">A change the model misses</div><h2>Who controls five yes votes?</h2>
   <p>Both panels pass the original proposal. Each spans four model families, has five approvals across three families and gives no provider or owner more than two seats.</p>
   <label class="toggle47"><input type="checkbox" id="owner47" checked>Require four distinct owners behind the yes votes</label>
   <p id="meaning47" role="status"></p>
   <a href="${files}Authority.lean">Inspect the impossibility proof →</a>
  </div>
  <div><div id="pair47"></div><p class="micro">Each letter identifies an owner. Providers, model families and votes stay fixed. Only the ownership assignments change.</p></div>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">Interactive replay</div><h2>Test a hidden rule</h2></div>
   <div class="controls47">
    <label>Scenario<select id="preset47"><option value="six">Six yes votes</option><option value="four">Four yes votes</option>
    <option value="old">Current rule</option><option value="last">Last check detects change</option>
    <option value="long">22 distinct questions</option><option value="custom">Custom number</option></select></label>
    <label>Rule number<input type="number" id="id47" min="1" max="${rules.length}" step="1"></label>
    <button id="run47">Run</button></div></div>
  <p id="inputError47" role="alert" hidden>Showing the previous run. Enter a whole number from 1 to ${format(rules.length)}.</p>
  <p>Pick any rule from 1 to ${format(rules.length)}. The learner sees only the simulated panel decisions. Each question tests a threshold or a combination of votes and families.</p>
  <div class="summary47" role="status" id="summary47"></div>
  <div class="split47 work47">
   <div><h3>1 &nbsp; Watch the current rule</h3><p id="alarm47"></p>
    <ol id="watch47"></ol><p class="micro">The monitor stops at the first disagreement. The replay reuses answers only within this run.</p></div>
   <div><h3>2 &nbsp; Identify from scratch</h3><p id="questions47"></p>
    <div class="step47">
     <div class="line47"><button id="prev47">← Back</button><b id="progress47"></b><button id="next47">Next →</button></div>
     <div aria-live="polite"><p id="ask47"></p><dl class="chips47" id="question47"></dl>
     <div class="line47"><strong id="decision47"></strong><b id="left47"></b></div></div>
     <details><summary>Inspect the seven seats</summary>
     <table><thead><tr><th>Seat</th><th>Provider</th><th>Owner</th><th>Family</th><th>Vote</th></tr></thead><tbody id="roster47"></tbody></table></details>
    </div>
   </div>
  </div>
  <div class="line47 verdict47"><h3>3 &nbsp; Check the recovered rule</h3>
    <label>Reference<select id="spec47"><option value="match">Authorized match</option><option value="missing">No authorization</option><option value="stale">Old version</option><option value="mismatch">Different rule</option></select></label></div>
  <dl id="rule47" class="chips47"></dl><p id="verdict47" role="status"></p>
  <p class="micro">The reference and its authority are simulated. A recovered rule cannot authorize itself. The lab holds any change that relaxes an existing requirement.</p>
 </section>
 <section class="box47 split47">
  <div><div class="kicker">Proof and scope</div><h2>Why fifteen?</h2>
   <p>Fourteen binary answers can separate at most 16,384 possibilities. The learner uses two questions for flags, at most six for seat concentration and at most seven for the 91 possible vote and family combinations.</p>
   <p>Lean checked both bounds and the seven-seat examples. This page replays the published decisions locally. Actual ownership, policy authority and the merits of ending staking remain open questions.</p>
   <div class="links47"><a href="${files}Watch.lean">Detection proof</a><a href="${files}Optimal.lean">Recovery proof</a>
    <a href="${files}README.md">Reproduce</a><a href="${git}/actions/workflows/icp-adapt47-verify.yml">Builds</a><a href="/?curriculum46">Phase 46</a><a href="/?trial">90-day trial</a></div></div>
  <div><h3>Questions used for recovery</h3>
   <table><thead><tr><th>Questions</th><th>Rules</th><th>Share</th></tr></thead><tbody>${r.depth.map(([d,n])=>`<tr><td>${d}</td><td>${format(n)}</td><td>${pct(n,rules.length)}</td></tr>`).join('')}</tbody></table>
   <p class="micro">Every rule counted once. Actual policy changes may follow a different distribution. Random checks sampled distinct feasible panels uniformly by their seven measurements.</p>
  </div>
 </section>`;

 function compare(){
  const strict=$('owner47').checked;
  $('pair47').innerHTML=r.collision.map((p,i)=>panelView(p,i,strict)).join('');
  text('meaning47',strict?'Only panel B passes the extra requirement. All eight original checks miss it. Testing the second roster exposes the conflict and puts the update on hold.':'Both panels pass. All seven measurements are identical, so a model using them alone must give both panels the same answer.');
 }
 $('owner47').onchange=compare;compare();
 let step=0,result;
 function move(n){
  step=n;
  const q=result.recovery[step],length=result.recovery.length;
  $('prev47').disabled=!step;$('next47').disabled=step===length-1;
  text('progress47',(step+1)+' / '+length);
  text('ask47',fields[q.j]+(q.reused?' · Already checked by monitor':''));
  $('question47').innerHTML=chips(q.q);
  text('decision47',answer(q.answer));$('decision47').className=q.answer?'pass47':'hold47';
  text('left47',format(q.left)+(q.left===1?' rule left':' rules left'));
  $('roster47').innerHTML=panels.get(JSON.stringify(q.q)).seats.map(([p,o,f,y],i)=>
   `<tr><td>${i+1}</td><td>${p+1}</td><td>${letter(o)}</td><td>${f+1}</td><td>${y?'Yes':'No'}</td></tr>`).join('');
 }
 function verify(){
  const status=$('spec47').value;
  const hold={missing:'No authority supplied.',stale:'The reference is out of date.',mismatch:'The supplied rule differs.'}[status]||
   (!permits(r.start,result.found)?'At least one safeguard is weaker.':'');
  text('verdict47',hold?'Hold · '+hold:result.first?'Verified for simulation · All safeguards preserved.':'Unchanged · No replacement needed.');
  $('verdict47').className=hold?'hold47':'pass47';
 }
 function run(index){
  const target=rules[index];
  $('inputError47').hidden=!!target;
  if(!target)return;
  $('id47').value=String(index+1);
  result=replay(r,groups,target);
  let left=rules;
  for(const t of result.recovery){
   left=left.filter(rule=>permits(rule,t.q)===t.answer);
   t.left=left.length;
  }
  const {first,recovery,monitoring,total}=result;
  text('summary47','Rule '+format(index+1)+' · '+(first?'Change detected at check '+first:'All eight answers match')+
   ' · '+total+' distinct questions'+(first?' including recovery':' for monitoring only'));
  text('alarm47',first?'The first mismatch is highlighted.':'The eight answers uniquely identify the current rule within this class.');
  $('watch47').innerHTML=watch.map((label,i)=>{
   const t=monitoring[i];
   return `<li class="${t?.changed?'alarm47':''}"><span>${i+1}. ${label}</span><b>${t?(t.changed?'Changed':'Match'):'Skipped'}</b></li>`;
  }).join('');
  text('questions47',recovery.length+' answers identify this rule.'+(first?' Step through each question.':' This separate demonstration is excluded from the monitoring total.'));
  $('rule47').innerHTML=chips(result.found,true);
  move(0);verify();
 }
 function preset(){
  const s=$('preset47').value;
  if(s==='custom'){$('id47').focus();$('id47').select();return}
  const target=r.start.slice();
  if(s==='six'||s==='four')target[5]=s==='six'?6:4;
  if(s==='last')target[6]=2;
  const i=s==='long'?longest:rules.findIndex(t=>equal(t,target));
  run(i);
 }
 $('spec47').onchange=verify;
 $('prev47').onclick=()=>move(step-1);
 $('next47').onclick=()=>move(step+1);
 $('preset47').onchange=preset;
 $('id47').oninput=()=>{$('preset47').value='custom'};
 $('run47').onclick=()=>run($('id47').valueAsNumber-1);
 $('id47').onkeydown=e=>{if(e.key==='Enter')$('run47').click()};
 preset();
 $('body47').hidden=false;text('health',format(rules.length)+' rules replayed');$('signal').className='good';
}
