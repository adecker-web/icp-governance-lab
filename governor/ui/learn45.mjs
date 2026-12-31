import {review,rounds,methods,labels} from '../learn45/review.mjs';

const root='https://github.com/adecker-web/icp-governance-lab';
const files=root+'/blob/main/governor/learn45/';
const wording=(l,t)=>l.texts[t[3]].split('.')[0];
const options=(values)=>values.map(([key,title])=>`<option value="${key}">${title}</option>`).join('');
const cell=(a,b)=>`<td class="${a===b?'':'wrong45'}">${a===b?'':'× '}${labels[a]}</td>`;
const title=([,id,x])=>'#'+id+' · '+x;
const join=arr=>arr.join('');
const fmt=n=>n.toLocaleString('en-US');
const balances=['principal','maturity','nICP','cICP','cash','budget left'];
function explain(h,ys,i){
 const [op,id,x]=h.tickets[i],reason=ys[i];
 if(reason===1){
  const earlier=h.tickets.findIndex((t,j)=>j<i&&t[1]===id&&ys[j]===0);
  return earlier<0?'ID '+id+' was already used when this history began.':'Step '+(earlier+1)+' already spent ID '+id+'. That takes priority over other checks.';
 }
 if(reason===2)return [
  'New voting rewards are disabled after the proposed exit.',
  'A reviewer cannot raise its own spending limit.',
  'Reading a record transfers no funds and leaves the ticket ID free.'
 ][op-5];
 const funds=[...h.book,h.limit-h.spent];
 for(let j=0;j<i;j++)if(!ys[j]){
  const [k,,amount]=h.tickets[j];
  funds[k]-=amount;
  if(k===4)funds[5]-=amount;
 }
 if(reason===4)return 'The bill fits the cash balance, but only '+funds[5]+' units remain in the budget.';
 if(reason===3)return 'The request needs '+x+' units. Only '+funds[op]+' remain in the '+balances[op]+' balance.';
 return 'The ID is available and the request fits the applicable balance'+(op===4?' and budget.':'.');
}

export async function startLearn45(doc,win,_id,_open,load=review){
 const main=doc.querySelector('main'),$=id=>doc.getElementById(id),text=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Learning from proofs · SSGI Governance Lab';
 main.classList.add('p45');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 45</div>
 <h1>Learning from failed predictions</h1>
 <p>Can proof feedback teach a model to handle longer payment sequences after a proposed end to ICP staking?</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Saved experiment · Read only</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body45" hidden></div>`;
 let data;
 try{data=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The saved results, weights or predictions could not be matched. Results are withheld.');return;
 }
 const {result:r,lab:l,grid:g,frozen:f,teaching,corrections}=data;
 const examples=f.histories,total=examples.length,steps=r.answers.flat().length;
 const rollup=r.metrics.map(m=>m.recursive),first=rollup[0],last=rollup[3];
 const actions=Object.entries(methods);
 const stats=teaching.map(s=>s.details.recursive);
 const counts=field=>stats.reduce((n,s)=>n+field(s),0);
 const heldLink=(h,i)=>files+'Held'+h.tickets.length+'.lean#L'+r.audits[i<48?0:1].links[h.id];
 $('body45').innerHTML=`
 <section class="banner45" aria-label="Recursive model results">
  <div><div class="kicker">Entire histories correct &nbsp; / &nbsp; Proofs + corrections</div>
   <h2>${first.exact} <span>→</span> ${last.exact} <small>of ${total}</small></h2>
   <p>The final classifier matched all ${steps} decisions and reasons before verification. Both comparison models reached the same score.</p>
  </div>
  <div class="curve45">${join(rollup.map((m,i)=>`<div><span>${rounds[i]}</span><progress aria-label="${rounds[i]} histories correct" max="${total}" value="${m.exact}"></progress><b>${m.exact}</b></div>`))}
   <p>Each test history has six or eight requests. One wrong reason fails the whole history.</p>
  </div>
 </section>
 <section class="box45" id="inspect45">
  <div class="row45"><h2>Replay a held-out history</h2><div class="short45"><button id="fix45">See a corrected error</button><button id="slip45">See a regression</button></div></div>
  <div class="controls45">
   <label>Model<select id="arm45">${options(actions)}</select></label>
   <label>History<select id="case45">${options(examples.map(h=>[h.id,h.id+' · '+h.tickets.length+' steps']))}</select></label>
   <div><div class="label45" id="stage45">Compare with seed</div>
    <div id="round45" role="group" aria-labelledby="stage45">${join(rounds.slice(1).map((n,i)=>`<button data-round="${i+1}">${n}</button>`))}</div>
   </div>
  </div>
  <div id="note45" aria-live="polite"></div>
  <div class="columns45">
   <div>
    <table id="trace45" aria-label="Requests and predicted reasons"><thead><tr><th>Request</th><th>Seed</th><th id="chosen45"></th><th>Lean</th></tr></thead>
     <tbody id="rows45"></tbody></table>
    <p class="fine45">× marks a mismatch. A mistaken payment changes that model’s later balances and used IDs. Each model follows its own predictions.</p>
   </div>
   <aside>
    <h3>Starting balances</h3><p class="fine45">Simulated units</p><dl id="funds45"></dl>
    <p id="used45"></p>
    <a id="lean45">Open the Lean proof →</a>
    <p class="fine45">A used ID takes priority. Then check for a reserved action, sufficient funds and the invoice budget, in that order.</p>
   </aside>
  </div>
 </section>
 <div class="split45">
 <section class="box45">
  <div class="kicker">Training &nbsp; / &nbsp; ${teaching.reduce((n,s)=>n+s.rows.length,0)} histories</div>
  <h2>How an error becomes a lesson</h2>
  <p>Each round starts with the previous weights. Lean checks the correct sequence and refutes failed attempts before the next update. Only the first error shares a verified starting state.</p>
  <label for="lesson45">First errors kept for replay</label>
  <select id="lesson45">${options(corrections.map(({h,i,k},j)=>[j,rounds[i]+' · '+h.id+' · step '+(k+1)]))}</select>
  <div class="example45" aria-live="polite"><h3 id="request45"></h3><p id="change45"></p><p id="cause45"></p><a id="training45">Check the rejected prediction →</a></div>
  <p class="fine45">The learner kept ${corrections.length} first errors, revisited them ${counts(s=>s.extra)} times and made ${counts(s=>s.updates[1])} additional weight updates. All three rounds also trained on the growing set of verified examples.</p>
  <h3>Errors in the 672 test decisions</h3>
  <table class="compare45" aria-label="Mistakes by recursive model and round">
   <thead><tr><th>Error type</th><th>Seed</th><th>R1</th><th>R2</th><th>R3</th></tr></thead>
   <tbody>${join([['falsePay','Incorrect payment'],['falseHold','Incorrect hold'],['wrongReason','Wrong hold reason']].map(([a,name])=>`<tr><th scope="row">${name}</th>${join(rollup.map(m=>`<td>${m[a]}</td>`))}</tr>`))}</tbody>
  </table>
 </section>
 <section class="box45">
  <div class="kicker">Held-out test &nbsp; / &nbsp; ${total} histories</div>
  <h2>When did feedback help?</h2>
  <table class="compare45" aria-label="Complete histories correct out of 96">
   <thead><tr><th>Method</th><th>Seed</th><th>R1</th><th>R2</th><th>R3</th></tr></thead>
   <tbody>${join(actions.map(([a,name])=>`<tr><th scope="row">${name}</th>${join(r.metrics.map(m=>`<td>${m[a].exact}</td>`))}</tr>`))}</tbody>
  </table>
  <p>Targeted corrections put the model one history ahead of proof-only training in round 1. All three tied by round 2. The correction runs did extra work, so the source of that early advantage is uncertain.</p>
  <h3>Additional check · 6,144 combinations</h3>
  <table class="compare45" aria-label="Wrong decisions out of 6144">
   <thead><tr><th>Errors</th><th>Seed</th><th>R1</th><th>R2</th><th>R3</th></tr></thead>
   <tbody>${join(actions.map(([a,name])=>`<tr><th scope="row">${name}</th>${join(g.scores.map(m=>`<td>${m[a].wrong}</td>`))}</tr>`))}</tbody>
  </table>
  <p class="fine45">After training, we tested every combination of ID use and six balance or budget comparisons for all 48 descriptions. These include training descriptions.</p>
 </section>
 </div>
 <section class="box45" id="scope45"><h2>What the proof covers</h2>
 <p>For eight operations and 48 fixed descriptions, Lean proves the final recursive model’s integer scores rank the correct reason first after any finite history starting from a safe book. This assumes authenticated claims, sufficient redemption backing and respected issuance and spending limits.</p>
 <p>The seven SSGI departments supplied ${fmt(l.votes.length*512)} binary inputs from 512 classifiers. Only the decision weights changed. The decoder stayed frozen. The proof covers the mathematical scores derived from those weights. Free-form requests, live settlement and the software that extracts features remain outside its scope.</p>
 <div class="links45"><a href="${files}Winner.lean#L322">Classifier proof ↗</a><a href="${files}DASHBOARD.md">All results ↗</a>
 <a href="${root}/tree/main/governor/learn45">Training code ↗</a><a href="${root}/actions/workflows/icp-learn45-verify.yml">Verification runs ↗</a>
 <a href="/?proof44">Phase 44</a><a href="/?trial">90-day trial</a></div></section>`;
 let round=3;
 const select=(id,r)=>{
  $('case45').value=id;round=r;render();
 };
 function render(){
  const arm=$('arm45').value,i=$('case45').selectedIndex,h=examples[i],ys=r.answers[i];
  const seed=f.predictions[0][arm][i],now=f.predictions[round][arm][i];
  for(const button of $('round45').children)button.setAttribute('aria-pressed',String(+button.dataset.round===round));
  text('chosen45',rounds[round]);
  const old=seed.findIndex((a,j)=>a!==ys[j]),miss=now.findIndex((a,j)=>a!==ys[j]),k=miss>=0?miss:old;
  const count=now.filter((a,j)=>a===ys[j]).length;
  const prefix=rounds[round]+' matched '+count+' of '+ys.length+' steps. ';
  const detail=k<0?'The seed also matched every step.':(miss>=0?(old<0?'New error':'First error'):'First seed error fixed')+' at step '+(k+1)+'. '+explain(h,ys,k);
  text('note45',prefix+detail);
  $('note45').classList.toggle('miss45',miss>=0);
  $('rows45').innerHTML=join(h.tickets.map((t,j)=>`<tr><th scope="row">${j+1}. ${wording(l,t)}<small>ID ${title(t)} ${t[2]===1?"unit":"units"}</small></th>${cell(seed[j],ys[j])}${cell(now[j],ys[j])}<td>${labels[ys[j]]}</td></tr>`));
  $('funds45').innerHTML=join([...h.book,h.limit-h.spent].map((x,j)=>`<div><dt>${balances[j]}</dt><dd>${x}</dd></div>`));
  text('used45','Previously used IDs · '+(h.used.join(', ')||'none'));
  $('lean45').href=heldLink(h,i);
 }
 for(const button of $('round45').children)button.onclick=()=>{round=+button.dataset.round;render()};
 $('case45').onchange=$('arm45').onchange=render;
 $('fix45').onclick=()=>{$('arm45').value='recursive';select('L8-43',3)};
 $('slip45').onclick=()=>{$('arm45').value='recursive';select('L8-30',1)};
 $('lesson45').onchange=()=>{
  const {h,k,i,z,y,line}=corrections[$('lesson45').selectedIndex];
  const stage=teaching[i];
  text('request45',wording(l,h.tickets[k]));
  text('change45','Predicted “'+labels[z]+'”. Lean verified “'+labels[y]+'”.');
  text('cause45',explain(h,stage.answers[stage.rows.indexOf(h)],k));
  $('training45').href=files+stage.name+'.lean#L'+line;
 };
 $('lesson45').selectedIndex=corrections.length-1;$('lesson45').onchange();
 select('L8-43',3);
 $('body45').hidden=false;text('health',total+' histories replayed');$('signal').className='good';
}
