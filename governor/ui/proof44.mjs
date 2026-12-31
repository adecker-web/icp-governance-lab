import {describe,execute,methods,names,review,title} from '../proof44/review.mjs';
import lines from '../proof44/lines.json' with {type:'json'};

const root='https://github.com/adecker-web/icp-governance-lab';
const files=root+'/blob/main/governor/proof44/';
const balances={W:'principal',M:'accrued maturity',N:'nICP obligations',C:'cICP obligations',I:'service cash'};
const fmt=n=>n.toLocaleString('en-US');
const units=n=>n+(n===1?' unit':' units');
function explain(p,mask,w,paid){
 if(!paid){
  if(w.j===1)return 'The first payment used ticket 1. A second payment cannot use it again, even from a different balance.';
  if(w.x+w.y>w.book['WMNCI'.indexOf(p[1])])return 'Each payment fits alone. Together they exceed the shared balance.';
  return 'Cash is sufficient, but paying both bills would exceed the approved spending limit.';
 }
 if((mask&1)&&w.j===1)return 'The first request was blocked. Ticket 1 is still available for a valid payment.';
 const limit=(mask&4)&&!(w.met&4);
 const amount=limit?w.limit-w.book[5]:w.book['WMNCI'.indexOf(p[1])];
 const label=limit?'spending allowance':balances[p[1]];
 return 'The proposed rule counts '+(w.x+w.y)+' units against '+units(amount)+' of '+label+'. Only the second claim draws on it, so '+units(w.y)+' can be paid.';
}
const leanLink=(r,name)=>files+(r.test?'Evaluation':'Training')+'.lean#L'+lines[name];
const lesson=p=>{
 if('VH'.includes(p[0]))return 'The first request is prohibited. It spends nothing and leaves its ticket ID available.';
 if(p==='II')return 'Provider and AI review bills share cash and a spending limit. Both must cover the total.';
 if(p[0]===p[1])return 'Both payments draw from the same balance. They need separate IDs and enough funds for the total.';
 return 'These payments use separate balances. They share the list of used ticket IDs, so the second ID must be different.';
};
const comparison=part=>Object.entries(methods).map(([key,name])=>{
 const c=part.counts[key];
 return '<tr><th scope="row">'+name+'</th><td data-stat="Correct">'+c.correct+' / '+part.subset.length+'</td><td data-stat="Weak">'+c.weak+'</td><td data-stat="Strict">'+c.strict+'</td><td data-stat="Attempts">'+c.attempts+'</td></tr>';
}).join('');
const heading='<thead><tr><th>Starting rule</th><th>Correct first</th><th>Too weak</th><th>Too strict</th><th>Attempts</th></tr></thead>';

export async function startProof44(doc,win,_id,_open,load=review){
 const main=doc.querySelector('main'),$=id=>doc.getElementById(id);
 const text=(id,value)=>{$(id).textContent=value};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Automated theorem search · SSGI Governance Lab';
 main.classList.add('p44');
 main.innerHTML=`
 <div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 44</div>
 <h1>Which payments can follow each other?</h1>
 <p>Testing the rules for settling claims after a proposed end to ICP staking.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
 <span class="micro">Saved experiment · Read only</span></div></div>
 <div id="error" role="alert" hidden></div>
 <div id="body44" hidden>
 <section class="overview44" aria-label="Results on held-out pairs">
  <div><div class="kicker">First proposals &nbsp; / &nbsp; 12 held-out pairs</div>
  <h2 id="score44"></h2><p id="finding44"></p></div>
  <div><div class="legend44"><span>Correct first try</span><span>Repaired after one example</span></div>
  <div id="grid44"></div><p>Choose a pair to inspect the model’s first rule.</p></div>
 </section>
 <section class="trial-panel" id="try44">
  <div class="top44"><h2>Test a payment rule</h2><button id="miss44">Next model error →</button></div>
  <div class="cols44">
   <div>
    <label for="pair44" class="kicker">First request → second claim</label>
    <select id="pair44"></select>
    <p id="type44" class="note44"></p>
    <fieldset><legend>What else must be true for the second claim to settle?</legend>
     <label><input id="ids44" type="checkbox">The two ticket IDs differ.</label>
     <label><input id="sum44" type="checkbox"><span id="funds44"></span></label>
     <label id="budget44"><input id="limit44" type="checkbox">The remaining spending limit covers both amounts.</label>
    </fieldset>
    <div class="tools44"><button id="model44">Model’s first rule</button><button id="proved44">Use proved rule</button></div>
    <p class="note44">Start with a safe ledger and positive amounts. Each payable claim fits individually before the first request. All figures are test units.</p>
   </div>
   <div id="explanation44" aria-live="polite" aria-atomic="true">
    <div class="kicker" id="status44"></div><h3 id="outcome44"></h3>
    <p id="reason44"></p>
    <dl id="example44"></dl>
    <p id="observed44"></p>
    <a id="lean44" target="_blank" rel="noopener noreferrer"></a>
   </div>
  </div>
  <div class="path44"><div><div class="kicker">Model’s search</div><p id="path44"></p></div>
  <div><div class="kicker">Why the proved rule works</div><p id="lesson44"></p></div></div>
 </section>
 <section class="trial-panel" id="compare44">
  <h2>How much search did the model save?</h2><p id="attempts44"></p>
  <table aria-label="Held-out results">${heading}<tbody id="held44"></tbody></table>
  <p class="note44">A weak rule can allow an impossible payment. A strict rule can block a valid one. The most common training rule requires different ticket IDs. Its comparison uses fixed order for retries. Attempts count proposed rules. We did not measure time savings.</p>
  <details><summary>Compare results on the 23 training pairs</summary>
   <table aria-label="Training results">${heading}<tbody id="train44"></tbody></table>
  </details>
 </section>
 <section class="trial-panel" id="scope44"><h2>What Lean checked</h2>
  <div class="cols44"><div><h3 id="totals44"></h3>
  <p id="scopeText44"></p><p>Each proof assumes the proposed handover has occurred, ticket details are authentic and the opening ledger is safe. It says whether the second payment can still settle. It gives no deadline.</p></div>
  <div><h3>What the model learned</h3>
  <p>Three trained outputs on a frozen SmolLM2 rank combinations of the conditions above. A search program eliminates bad guesses with examples and writes Lean scripts from templates.</p>
  <p>The browser replays published evidence. Lean runs off-chain. Seven SSGI departments separately reproduced 24,576 advisory votes. They cannot authorize payments or govern ICP.</p></div></div>
  <div class="tools44"><a href="${files}README.md">Reproduce the run ↗</a><a href="${files}DASHBOARD.md">All 35 rules ↗</a>
  <a href="${root}/actions/workflows/icp-proof44-verify.yml">Verification runs ↗</a><a href="/?formal43">Phase 43 →</a><a href="/?trial">90-day trial →</a></div>
 </section></div>`;
 let stats;
 try{stats=await load()}catch{
  text('health','Evidence unavailable');$('error').hidden=false;
  text('error','The predictions or proof record failed validation. Results are withheld.');return;
 }
 const {test,train,rows,cases,rejected}=stats;
 const {guided,plain}=test.counts;
 text('score44',guided.correct+' right on the first try. '+guided.strict+' repaired.');
 text('finding44','All five misses would have blocked valid payments. A counterexample corrected each one. Lean verified the final rule for every pair.');
 text('attempts44','On the 12 held-out pairs, model guidance took '+guided.attempts+' proposals versus '+plain.attempts+' in fixed order. Both searches reached all 12 proved rules.');
 $('held44').innerHTML=comparison(test);$('train44').innerHTML=comparison(train);
 text('totals44',rows.length+' exact rules · '+rejected+' refutations');
 text('scopeText44','Lean checked one rule for each distinct pair, plus a disproof of every alternative in this search. On '+fmt(cases)+' small examples, running the ledger directly agreed with the search. Provider and AI bills use the same operation.');
 const selector=$('pair44'), checks=['ids44','sum44','limit44'].map($);
 for(const [label,part] of [['Held out',test],['Training',train]]){
  const group=doc.createElement('optgroup');group.label=label;
  for(const r of part.subset){
   const opt=doc.createElement('option');opt.value=r.pair;opt.textContent=title(r.pair);
   group.append(opt);
  }
  selector.append(group);
 }
 const tiles=test.subset.map(r=>{
  const button=doc.createElement('button');
  button.textContent=title(r.pair);
  const miss=r.guided.length>1;
  button.className=miss?'repair44':'first44';
  button.setAttribute('aria-label',title(r.pair)+(miss?', repaired':', correct first try'));
  button.onclick=()=>{
   select(r.pair);
   if(win.innerWidth<791)$('try44').scrollIntoView?.({block:'start'});
  };
  $('grid44').append(button);return button;
 });
 let current;
 function render(){
  const r=current,p=r.pair;
  const mask=checks.reduce((m,c,i)=>m+(c.checked?1<<i:0),0);
  const fail=r.failures[mask],w=fail?.example??r.positive;
  const {paid,firstPaid,remaining,authority}=execute(p,w);
  const wrong=Boolean(fail);
  $('explanation44').classList.toggle('invalid44',wrong);
  text('status44',wrong?'Counterexample · Lean refutation':'Exact rule · Lean proof');
  text('outcome44',wrong?(paid?'This rule blocks a valid claim':'This rule allows an impossible claim'):'This rule works in both directions');
  text('reason44',wrong?explain(p,mask,w,paid):'The theorem covers every ledger meeting the assumptions. Here is one example.');
  const second=names[p[1]];
  const values=[['Request 1 · ID 1',names[p[0]]+' · '+w.x+(firstPaid?' paid':' blocked')],
    ['Request 2 · ID '+w.j,second+' · '+w.y+' requested'],
    ['Available for request 2',units(remaining)]];
  if(p[1]==='I')values.push(['Spending room',units(authority)]);
  values.push(['Ledger outcome',paid?'Second claim pays':firstPaid&&w.j===1?'Ticket ID already used':remaining<w.y?'Insufficient balance':'Spending limit reached']);
  $('example44').innerHTML=values.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
  text('observed44',wrong?'Across '+fmt(r.count)+' examples this rule allows '+fail.unsafe+' impossible payments and blocks '+fail.blocked+' valid ones.':'All '+fmt(r.count)+' small examples agreed with the proved condition.');
  $('lean44').href=leanLink(r,wrong?'reject'+p+'_'+mask:'rule'+p);
  text('lean44',wrong?'Open the Lean refutation ↗':'Open the Lean proof ↗');
 }
 function setMask(m){checks.forEach((c,i)=>{c.checked=Boolean(m&(1<<i))});render()}
 function select(p){
  current=rows.find(r=>r.pair===p);
  selector.value=p;
  tiles.forEach((t,i)=>t.setAttribute('aria-pressed',String(test.subset[i].pair===p)));
  text('type44',(current.test?'Held out':'Training')+' · '+current.count+' examples · '+(current.guided.length>1?'First rule rejected':'First rule proved'));
  text('funds44','Both amounts together fit the available '+balances[p[1]]+'.');
  $('budget44').hidden=p[1]!=='I';checks[2].disabled=p[1]!=='I';
  text('path44',current.guided.map(describe).join(' → '));
  text('lesson44',lesson(p));
  setMask(current.guided[0]);
 }
 for(const c of checks)c.onchange=render;
 selector.onchange=()=>select(selector.value);
 $('proved44').onclick=()=>setMask(current.mask);
 $('model44').onclick=()=>setMask(current.guided[0]);
 $('miss44').onclick=()=>{
  const misses=test.subset.filter(r=>r.guided.length>1);
  select(misses[(misses.indexOf(current)+1)%misses.length].pair);
 };
 select('NC');
 text('health',rows.length+' rules checked');$('signal').className='good';
 $('body44').hidden=false;
 if(/^#(try|compare|scope)44$/.test(win.location.hash))$(win.location.hash.slice(1)).scrollIntoView?.();
}
