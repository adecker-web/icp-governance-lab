import {arms,keys,decide,review} from '../curriculum46/review.mjs';
import {labels} from '../learn45/review.mjs';

const root='https://github.com/adecker-web/icp-governance-lab',files=root+'/blob/main/governor/curriculum46/';
const fmt=n=>n.toLocaleString('en-US');
const option=(x,name)=>`<option value="${x}">${name}</option>`;
const range=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
const names=['Provider','Owner','Family'];
const short=(n,unit)=>fmt(n)+' '+unit+(n===1?'':'s');
const flag=n=>n?'Pass':'Hold';
const describe=([e,c,p,o,f,y,g])=>[
 !e&&'Evidence is missing.',!c&&'A mandatory check failed.',
 p<5&&'One provider has '+(7-p)+' seats. The limit is two.',
 o<5&&'One owner controls '+(7-o)+' seats. The limit is two.',
 f<4&&'The panel needs at least four model families.',
 y<5&&'The panel needs five approvals.',
 g<3&&'Approvals must span at least three families.'
].filter(Boolean).join(' ')||'The panel meets all seven requirements.';
const chips=([e,c,p,o,f,y,g])=>[
 ['Approvals',y+' / 7',y>=5],['Families',f,f>=4],['Voting yes',g+(g===1?' family':' families'),g>=3],
 ['Provider max',7-p,p>=5],['Owner max',7-o,o>=5],['Evidence',e?'Present':'Missing',e],['Checks',c?'Passed':'Failed',c]
].map(([title,n,ok])=>`<div class="${ok?'':'bad46'}"><dt>${title}</dt><dd>${n}</dd></div>`).join('');
const col=i=>43+17.1*i, height=n=>153-31*Math.log10(n);

function curve(lines){
 const guide=[1,10,100,1000,10000].map(n=>`<text x="34" y="${height(n)+4}" text-anchor="end">${n>=1000?n/1000+'k':n}</text>
 <path d="M43 ${height(n)}H454" stroke="#487064"/>`).join('');
 const ticks=[0,6,12,18,24].map(i=>`<text x="${col(i)}" y="173" text-anchor="middle">${i}</text>`).join('');
 const series=keys.map(a=>`<polyline class="${a}46" points="${lines[a].map((n,i)=>col(i)+','+height(n)).join(' ')}"/>`).join('');
 return `<svg viewBox="0 0 476 180" role="img" aria-label="Remaining rules by question. Error-guided reached one at 15. Even split reached one at 14. Random retained 797.">
 ${guide}${ticks}${series}<line id="marker46" y1="14" y2="154" stroke="#fff" stroke-dasharray="2 3"/><circle id="point46" r="5" fill="white" stroke="#183f34" stroke-width="2"/></svg>`;
}

export async function startCurriculum46(doc,win,_id,_open,load=review){
 const main=doc.querySelector('main'),$=id=>doc.getElementById(id),text=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Autonomous curriculum · SSGI Governance Lab';
 main.classList.add('p46');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 46</div>
 <h1>Learning which questions to ask</h1>
 <p>Can a model learn the proposed safeguards for a seven-reviewer panel by designing its own tests?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Simulation · No authority</span></div></div>
 <div id="error" role="alert" hidden></div><div id="body46" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The published lessons, model or results failed verification. Results are withheld.');return;
 }
 const {result:r,frozen:f,course,links,timeline,mistakes,lab}=data,s=r.scores;
 const final=f.snapshots.at(-1).models.adaptive;
 $('body46').innerHTML=`
 <section class="banner46">
  <div><div class="kicker">Error-guided learning</div><h2>${fmt(r.domain.total)} rules <span>→</span> 1</h2>
   <p>The model identified the proposed rule after <b>${s.first.adaptive} questions</b>. Choosing the most even split took ${s.first.split}. Random selection still had ${timeline.random.at(-1)} possible rules after 24.</p>
   <div class="legend46">${keys.map(a=>`<span class="${a}46">${arms[a]}</span>`).join('')}</div>
  </div>
  <div class="curve46"><div>Rules remaining · logarithmic scale</div>${curve(timeline)}<div>Questions asked</div></div>
 </section>
 <section class="box46">
  <div class="row46"><h2>Replay a training question</h2><button id="miss46">Next mistake →</button></div>
  <div class="move46"><label>Method<select id="arm46">${keys.map(a=>option(a,arms[a])).join('')}</select></label>
  <label>Question <output id="number46" for="step46"></output><input type="range" id="step46" min="1" max="24" value="5"></label>
  <div><button id="back46" aria-label="Previous question">← Back</button><button id="next46">Next →</button></div></div>
  <div id="lesson46" aria-live="polite">
   <div class="facts46"><div><span>Rules before</span><b id="before46"></b></div><div><span>Predicted</span><b id="guess46"></b></div><div><span>Lean verified</span><b id="truth46"></b></div><div><span>Rules left</span><b id="left46"></b></div></div>
   <dl class="chips46" id="profile46"></dl>
   <p id="why46"></p><p id="pick46" class="fine46"></p><a id="lessonproof46">Inspect the panel and proof ↗</a>
  </div>
 </section>
 <section class="box46">
  <div class="row46"><h2>Test the learned rule</h2><div class="shortcuts46"><button id="owner46">Try a shared owner</button><button id="bill46">Try an over-budget bill</button></div></div>
  <p>Change any seat or check. A simulated release requires both an eligible panel and a batch in which every claim can be paid.</p>
  <div class="split46">
   <div>
    <div class="choose46"><label>Held-out panel and batch<select id="case46">${f.tests.map(({history:h})=>option(h.id,h.id+' · '+h.tickets.length+' claims')).join('')}</select></label>
    <button id="reset46">Reset panel</button></div>
    <table id="roster46" aria-label="Seven simulated reviewers"><thead><tr><th>Seat</th><th>Provider</th><th>Owner</th><th>Family</th><th>Yes</th></tr></thead>
    <tbody>${range(7,i=>`<tr><th scope="row">${i+1}</th>${range(3,j=>`<td><select aria-label="Seat ${i+1} ${names[j]}" id="seat46-${i}-${j}">${range(7,n=>option(n,names[j][0]+(n+1)))}</select></td>`)}
    <td><input type="checkbox" id="seat46-${i}-3" aria-label="Seat ${i+1} approves"></td></tr>`)}</tbody></table>
    <div class="checks46"><label><input type="checkbox" id="evidence46"> Evidence present</label><label><input type="checkbox" id="check46"> Checks passed</label></div>
   </div>
   <aside><div class="kicker" id="mode46"></div>
    <div id="verdict46" aria-live="polite"><h3 id="answer46"></h3><p id="cause46"></p><p id="batch46"></p></div>
    <dl class="chips46" id="measures46"></dl>
    <details><summary>Show the payment sequence</summary><ol id="tickets46"></ol></details>
    <a id="caseproof46">Original test evidence ↗</a>
    <p class="fine46">Edits stay in your browser. The original roster and its proof are preserved. No vote or payment is sent.</p>
   </aside>
  </div>
 </section>
 <section class="box46">
  <div class="row46"><h2>Equal budgets, different results</h2><label>After <select id="stage46">${f.snapshots.map((p,i)=>option(i,p.step+' questions')).join('')}</select></label></div>
  <p>Each method starts with the same possible rules. A majority predicts the outcome, and a tie means hold. Every verified answer eliminates inconsistent rules.</p>
  <table id="scores46" aria-label="Prediction accuracy across methods"><thead><tr><th>Method</th><th>Panels</th><th>False passes</th><th>False holds</th><th>Joint decisions</th><th>All profiles</th></tr></thead><tbody id="compare46"></tbody></table>
  <p id="stageNote46" class="fine46" aria-live="polite"></p>
  <div class="notes46"><div><h3>Where the methods differed</h3>
  <p>The error-guided learner favored small changes to a mistaken example. Even split chose the question closest to dividing the remaining rules in half. Random selection drew from questions where rules disagreed.</p>
  <p>Panel accuracy briefly fell from 117 to 116 of 128. By question 12 both targeted methods scored 128. Four rules still fit the error-guided lessons. They disagreed on 18 test panels.</p></div>
  <div><h3>What the proof covers</h3>
  <p>Lean checked the final rule and its combination with Phase 45’s payment classifier. Of ${s.panels} eligible test panels, ${s.released} also had a payable batch. The frozen classifier matched ${fmt(s.right)} of ${fmt(s.steps)} payment reasons.</p>
  <p>This test assumes accurate identities, authenticated claims, sufficient backing and 48 fixed descriptions. SSGI represents one reviewer. Its seven departments provided model inputs and cannot establish independent governance.</p></div></div>
  <div class="links46"><a href="${files}Release.lean#L45">Joint proof ↗</a><a href="${files}DASHBOARD.md">Full results ↗</a><a href="${root}/tree/main/governor/curriculum46">Training code ↗</a><a href="${root}/actions/workflows/icp-curriculum46-verify.yml">Verification ↗</a><a href="/?learn45">Phase 45</a><a href="/?trial">90-day trial</a></div>
 </section>`;

 function lesson(){
  const n=+$('step46').value,arm=$('arm46').value,q=course.lessons[n-1].questions[arm];
  const x=col(n);
  for(const attr of ['x1','x2'])$('marker46').setAttribute(attr,x);
  $('point46').setAttribute('cx',x);$('point46').setAttribute('cy',height(q.after));
  $('back46').disabled=n===1;$('next46').disabled=n===24;
  text('number46',n+' / 24');text('before46',fmt(q.before));text('left46',fmt(q.after));
  text('guess46',flag(q.guess));text('truth46',flag(q.label));
  $('guess46').classList.toggle('wrong46',q.guess!==q.label);
  $('profile46').innerHTML=chips(q.x);
  text('why46',(q.guess!==q.label?'Prediction overturned. ':'Prediction confirmed. ')+describe(q.x));
  const reason=q.splits?(q.anchor?'The learner varied its mistake from question '+q.anchor+'. ':arm==='random'?'The learner drew a question at random. ':'The learner looked for an even split. '):'No eligible question split the remaining rules. This one checked consistency. ';
  text('pick46',reason+fmt(q.yes)+' of '+fmt(q.before)+' rules predicted a pass. '+fmt(q.before-q.after)+' eliminated.');
  $('lessonproof46').href=files+'Training.lean#L'+links[n-1][arm];
 }
 function jump(step){$('step46').value=String(step);lesson()}
 $('arm46').onchange=lesson;$('step46').oninput=lesson;
 $('back46').onclick=()=>jump(+$('step46').value-1);
 $('next46').onclick=()=>jump(+$('step46').value+1);
 $('miss46').onclick=()=>{
  const errors=mistakes[$('arm46').value];
  jump(errors.find(n=>n>+$('step46').value)||errors[0]);
 };
 const seat=(i,j)=>$('seat46-'+i+'-'+j);
 function assess(){
  const i=$('case46').selectedIndex,original=f.tests[i],a=r.answers[i];
  const panel={evidence:+$('evidence46').checked,checks:+$('check46').checked,
   seats:original.panel.seats.map((s,i)=>s.map((v,j)=>j===3?+seat(i,j).checked:+seat(i,j).value))};
  const {x,answer}=decide(panel,final),changed=JSON.stringify(panel)!==JSON.stringify(original.panel);
  const failure=f.batches[i].findIndex(v=>v!==0),passed=answer&&failure<0;
  text('mode46',changed?'Edited simulation · '+a.id:'Original case · '+a.id);
  text('answer46',passed?'Release allowed':'Release held');
  $('verdict46').classList.toggle('blocked46',!passed);
  text('cause46',describe(x));
  text('batch46',failure<0?'All '+a.trace.length+' payments pass.':'Payment '+(failure+1)+' stops the batch. '+labels[f.batches[i][failure]]+'.');
  $('measures46').innerHTML=chips(x);
  $('reset46').disabled=!changed;
 }
 function restore(){
  const i=$('case46').selectedIndex,{history:h,panel:p}=f.tests[i],a=r.answers[i];
  $('evidence46').checked=!!p.evidence;$('check46').checked=!!p.checks;
  p.seats.forEach((s,i)=>s.forEach((v,j)=>{
   if(j===3)seat(i,j).checked=!!v;else seat(i,j).value=String(v);
  }));
  $('tickets46').innerHTML=h.tickets.map((t,j)=>`<li>${lab.texts[t[3]].split('.')[0]} · ID ${t[1]} · ${short(t[2],'unit')} · <b>${labels[f.batches[i][j]]}</b></li>`).join('');
  $('caseproof46').href=files+'Test'+a.group+'.lean#L'+a.line;
  assess();
 }
 $('case46').onchange=$('reset46').onclick=restore;
 $('owner46').onclick=()=>{
  $('case46').value='T001';restore();
  seat(1,1).value=seat(2,1).value=seat(0,1).value;assess();
 };
 $('bill46').onclick=()=>{$('case46').value='T006';restore()};
 for(const node of main.querySelectorAll('#roster46 select,#roster46 input,.checks46 input'))node.onchange=assess;
 function compare(){
  const i=+$('stage46').value,stage=s.stages[i];
  $('compare46').innerHTML=keys.map(a=>{
   const m=stage[a];
   return `<tr><th scope="row">${arms[a]}</th><td data-label="Panels">${m.panel.right} / 128</td>
    <td data-label="False passes">${m.panel.falseYes}</td><td data-label="False holds">${m.panel.falseNo}</td>
    <td data-label="Joint decisions">${m.joint.right} / 128</td><td data-label="All profiles">${fmt(m.all.right)} / ${fmt(r.domain.total)}</td></tr>`;
  }).join('');
  const adaptive=f.snapshots[i].models.adaptive;
  text('stageNote46','Error-guided learning has '+short(adaptive.remaining,'rule')+' left at this point. '+stage.adaptive.uncertain+' of 128 panels have conflicting predictions. False passes and holds refer to the panel alone. The full profile check includes training examples.');
 }
 $('stage46').selectedIndex=4;$('stage46').onchange=compare;
 lesson();restore();compare();
 $('signal').className='good';text('health','72 lessons replayed');$('body46').hidden=false;
}
