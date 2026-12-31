import {review,simulate} from '../robust48/review.mjs';
import {scenario,names} from '../robust48/owners.mjs';

const git='https://github.com/adecker-web/icp-governance-lab';
const files=git+'/blob/main/governor/robust48/';
const fmt=n=>n.toLocaleString('en-US');
const last=counts=>counts.at(-1)[0];
const bit=y=>y?'Yes':'No';
const letter=i=>String.fromCharCode(65+i);
const options=items=>items.map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
const shortRule=([e,c,p,o,f,y,g])=>[
 e?'Evidence required':'Evidence optional',c?'checks required':'checks optional',
 'up to '+(7-p)+' seats per provider','up to '+(7-o)+' per owner',
 'at least '+f+' families',y+' yes votes and '+g+' approving families'
].join(', ')+'.';

function probeTable({left,right}){
 const row=([e,c,p,o,f,y,g])=>[bit(e),bit(c),7-p,7-o,f,y,g];
 const names=['Evidence present','Checks passed','Largest provider','Largest owner','Model families','Yes votes','Families voting yes'];
 const a=row(left),b=right&&row(right);
 return `<table class="probes48"><thead><tr><th>Measurements</th><th>Panel A</th>${b?'<th>Panel B</th>':''}</tr></thead>
 <tbody>${names.map((name,i)=>`<tr class="${b&&a[i]!==b[i]?'changed48':''}"><th>${name}</th><td>${a[i]}</td>${b?`<td>${b[i]}</td>`:''}</tr>`).join('')}</tbody></table>`;
}

export async function startRobust48(doc,win,_id,_open,load=review){
 const $=id=>doc.getElementById(id),text=(id,s)=>{$(id).textContent=s};
 const main=doc.querySelector('main'),home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='One false answer · SSGI Governance Lab';
 main.classList.add('p47','p48');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 48</div>
 <h1>One false answer</h1>
 <p>Can the learner still recover the voting rule? Try changing one answer, then check who controls the seven reviewers.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Read-only research · No voting authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body48" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The recorded strategy or results failed verification. Results are withheld.');return;
 }
 const {compare:c,single:s,bound,overrides,control:{stats,lab}}=data;
 const cards=[[c,'Panel comparisons allowed',bound.comparisonLower],[s,'One panel at a time',bound.singleLower]];
 $('body48').innerHTML=`
 <section class="results48">
  <div class="lead48"><div class="kicker">Worst case · ${fmt(c.targets)} rules</div><h2>Two ways to ask</h2>
    <p>Each method recovered the rule on every tested path. A comparison returns one bit indicating whether two panels get different decisions.</p></div>
  ${cards.map(([r,label,floor])=>`<div class="metric48"><h3>${label}</h3>
    <div><strong>${last(r.depth)}</strong> answers</div>
    <b>Up to ${last(r.cost)} panel evaluations</b>
    <p>${fmt(r.flipped)} runs with a false answer. ${floor===last(r.depth)?'Meets the proven minimum.':'At least '+floor+' answers are necessary.'}</p></div>`).join('')}
 </section>
 <p class="scope47">Every run assumes one fixed rule and at most one incorrect answer. The simulator covers all reachable error positions. It cannot guarantee recovery if the rule changes mid-run.</p>
 <section class="box47">
  <div class="line47"><div><div class="kicker">Replay the comparison strategy</div><h2>Choose where to give a false answer</h2></div>
   <div class="controls47"><label>Rule number<input id="rule48" type="number" min="1" max="${c.targets}" value="17067" step="1"></label>
   <label>Flip answer<select id="fault48"></select></label><button id="run48">Replay</button></div>
  </div>
  <p id="inputError48" role="alert" hidden>Enter a whole number from 1 to ${fmt(c.targets)}. The previous run remains below.</p>
  <div class="shortcuts48"><button id="base48">Phase 47 rule</button><button id="max48">Largest panel workload</button><button id="clean48">No error</button></div>
  <div id="conclusion48" class="summary47" role="status"></div>
  <div class="trace48" id="trace48" aria-label="Question timeline"></div>
  <div class="work47 split47"><div class="query48">
   <div class="line47"><h3 id="ask48"></h3><div class="line47"><button id="prev48">← Back</button><button id="next48">Next →</button></div></div>
   <p id="question48"></p><div id="table48"></div>
  </div>
  <aside class="status48" aria-live="polite">
   <div class="kicker">After this answer</div><div id="left48"></div>
   <meter id="exact48" aria-label="Rules with no mismatch" min="0" max="1" value="0"></meter>
   <div class="legend48"><span id="agree48"></span><span id="spent48"></span></div>
   <div class="line47" id="truth48"></div>
   <p id="note48"></p><button id="jump48">Go to false answer</button> <button id="end48">See final rule</button>
  </aside></div>
  <details class="detail48"><summary>Recovered thresholds and assumptions</summary>
   <p id="found48"></p><p>Each rule specifies seven minimum measurements. The learner knows the allowed ranges and receives only the answer bit. The simulator knows the target so you can inspect mistakes. A recovered rule cannot authorize itself.</p></details>
 </section>
 <section class="box47">
  <div class="line47"><div><div class="kicker">Common ownership · Simulated records</div><h2>Who is behind the approvals?</h2></div>
   <label class="picker48">Evidence scenario<select id="owners48">${options(Object.entries(names))}</select></label>
  </div>
  <p>All seven seats have different names. The proposed safeguard limits each owner to two seats and requires at least four independent groups among the five yes votes.</p>
  <div id="roster48" class="seats47"></div>
  <div class="line47" id="ownerOutcome48" role="status"></div><p id="ownerNote48"></p>
  <details class="detail48"><summary>Trace the ownership records</summary><div id="paths48"></div></details>
  <div class="control48">
   <div><h3>${fmt(stats.patterns)} simulated panels</h3><p>All ${stats.partitions} ways of grouping seven seats by owner, each with 21 voting patterns. The checker found every shared owner recorded in the ${fmt(stats.concealed)} cases with common control. ${fmt(stats.support)} met the two-seat cap but missed the new approval requirement.</p></div>
   <div><h3>${lab.departments.length} departments · ${lab.controllers} controller</h3><p>Certified ICP records show one administrative controller across SSGI’s seven Training Lab departments. This identifies shared technical control. Legal ownership needs separate evidence.</p><a href="${files}certificates.json">View the certificate snapshot →</a></div>
  </div>
 </section>
 <section class="box47">
  <div class="kicker">Proof and limitations</div><h2>What the checks establish</h2>
  <div class="control48"><div><h3>A minimum of 19 binary answers</h3>
   <p>With 18 answers, each rule needs 19 distinct response sequences to allow a possible error. That requires ${fmt(c.targets*19)} sequences. Only ${fmt(2**18)} exist.</p>
   <p>Lean checked this counting argument and the candidate update rule. A separate exhaustive verifier checked ${fmt(c.paths)} comparison paths and ${fmt(s.paths)} single-panel paths.</p></div>
   <div><h3>Can single panels reach 21 or 22?</h3>
   <p>A separate Python calculation uses ${bound.targets} particularly difficult targets to establish a lower bound of ${bound.singleLower} answers. The best strategy published here needs up to ${last(s.depth)}. The gap remains open.</p>
   <p>The tests assume truthful ownership evidence. The rule learner is symbolic. These results establish no authority to approve upgrades or replace staking.</p></div></div>
  <nav class="links47"><a href="${files}README.md">Reproduce</a><a href="${files}Recovery.lean">Lean proof</a><a href="${files}bound.py">Single-panel bound</a>
  <a href="${files}owners.mjs">Control checks</a><a href="${git}/actions/workflows/icp-robust48-verify.yml">Verification</a><a href="/?adapt47">Phase 47</a><a href="/?trial">90-day trial</a></nav>
 </section>`;
 let current=0,result;
 function step(i){
  current=i;
  const t=result.steps[i],n=t.clean+t.spent,wrong=t.answer!==t.truth;
  for(const [j,el] of [...$('trace48').children].entries())el.setAttribute('aria-pressed',String(i===j));
  text('ask48','Question '+(i+1)+' of '+result.steps.length);
  text('question48',t.right?'Do the two panels get different decisions?':'Does panel A pass the hidden rule?');
  $('table48').innerHTML=probeTable(t);
  text('left48',fmt(n)+(n===1?' rule remains':' rules remain'));
  $('exact48').value=t.clean;
  $('exact48').max=n;
  text('agree48',fmt(t.clean)+' exact');text('spent48',fmt(t.spent)+' with one mismatch');
  $('truth48').innerHTML=`<span>Correct answer <b>${bit(t.truth)}</b></span><strong class="${wrong?'hold47':'pass47'}">Received ${bit(t.answer)}</strong>`;
  text('note48',i===result.steps.length-1?'Only rule '+fmt(result.index)+' fits the full transcript. '+(result.identified?'Its single mismatch is at question '+result.identified+'.':'All answers match.'):
   wrong?'The hidden rule now has one mismatch. The learner keeps it in consideration and discards any rule with two mismatches.':
   'The learner keeps rules with either zero or one mismatch. It has used '+t.panels+' panel evaluations so far.');
  $('prev48').disabled=i===0;$('next48').disabled=i===result.steps.length-1;
 }
 function run(desired){
  const id=$('rule48').valueAsNumber;
  const valid=Number.isInteger(id)&&id>=1&&id<=c.targets;
  $('inputError48').hidden=valid;
  if(!valid)return;
  const normal=simulate(overrides,id);
  const fault=Math.min(desired,normal.steps.length);
  $('fault48').innerHTML=options([[0,'None'],...normal.steps.map((_,i)=>[i+1,'Question '+(i+1)])]);
  $('fault48').value=String(fault);
  result=fault?simulate(overrides,id,fault):normal;
  text('conclusion48','Recovered rule '+fmt(id)+' · '+result.steps.length+' answers · '+result.panels+' panel evaluations · '+(fault?'Error located at '+result.identified:'No false answer'));
  text('found48',shortRule(result.estimate));
  $('trace48').innerHTML=result.steps.map((t,i)=>`<button aria-label="Question ${i+1}${t.truth!==t.answer?', false answer':''}" class="${t.truth!==t.answer?'false48':''}">${i+1}</button>`).join('');
  for(const [i,el] of [...$('trace48').children].entries())el.onclick=()=>step(i);
  $('jump48').hidden=!fault;
  step(fault?fault-1:0);
 }
 $('prev48').onclick=()=>step(current-1);$('next48').onclick=()=>step(current+1);
 $('jump48').onclick=()=>step(result.identified-1);$('end48').onclick=()=>step(result.steps.length-1);
 $('run48').onclick=()=>run(+$('fault48').value);$('fault48').onchange=$('run48').onclick;
 $('rule48').onkeydown=e=>{if(e.key==='Enter')$('run48').click()};
 $('base48').onclick=()=>{$('rule48').value='17067';run(7)};
 $('max48').onclick=()=>{$('rule48').value=String(c.largest[1]);run(c.largest[2])};
 $('clean48').onclick=()=>run(0);
 function ownership(){
  const name=$('owners48').value;
  const {seats,records,outcome:o,blind}=scenario(name);
  const groupIds=o.resolved?[...new Set(o.groups)]:[];
  const group=i=>groupIds.indexOf(o.groups[i]);
  $('roster48').innerHTML=seats.map((s,i)=>`<div class="${!o.resolved||!s.yes?'no47':'owner47-'+group(i)}"><span>Seat ${i+1}</span><b>${o.resolved?letter(group(i)):'?'}</b><span>${bit(s.yes)}</span></div>`).join('');
  $('ownerOutcome48').innerHTML=`<b>${o.resolved?o.support+' control groups voting yes':'Ownership unresolved'}</b><strong class="${o.status==='pass'&&!blind?'pass47':'hold47'}">${blind?'Missed link':o.status==='pass'?'Control check passed':'Hold'}</strong>`;
  const note=blind?'The submitted records are identical to the separate-owner case. They falsely hide a common controller. The checker passes the records and misses the link. Independent evidence is necessary.':
   !o.resolved?'The checker found '+o.reason+'. It withholds the decision without inferring that the seats share an owner.':
   name==='chain'?'Overlapping controllers connect the first three seats. They count as one group even though no single controller holds all three.':
   o.status==='pass'?'All recorded controllers are separate. Other release checks still apply.':
   name==='cap'?'Three seats lead to the same controller. This exceeds the two-seat cap.':
   'Seats 1 and 2 lead to owner A. Seats 3 and 4 lead to owner B. Five approvals come from only three owners.';
  text('ownerNote48',note);
  $('paths48').innerHTML=records.filter(x=>x.kind==='entity').map(x=>
   `<p>${x.id} → ${x.parents.join(' + ')}${!x.verified?' · unverified':x.epoch!==48?' · outdated':''}</p>`).join('');
 }
 $('owners48').value='hidden';$('owners48').onchange=ownership;ownership();
 $('base48').click();
 $('body48').hidden=false;text('health',fmt(c.targets)+' rules checked');$('signal').className='good';
}
