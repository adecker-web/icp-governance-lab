import {digest} from '../economics/format.mjs';
import {actions,relations,compile,decide,checked,same} from '../semantics54/logic.mjs';
import {expressions,forms,cases} from '../semantics54/cases.mjs';
import summary from '../semantics54/summary.json' with {type:'json'};
import readings from '../semantics54/readings.json' with {type:'json'};
import primary from '../semantics54/primary.json' with {type:'json'};
import transfer from '../semantics54/transfer.json' with {type:'json'};
import questions from '../semantics54/questions.json' with {type:'json'};
import bounds from '../semantics54/bounds.json' with {type:'json'};
import manifest from '../semantics54/manifest.json' with {type:'json'};
import receipt from '../semantics54/receipt.json' with {type:'json'};

const repo='https://github.com/adecker-web/icp-governance-lab';
const src=repo+'/blob/main/governor/semantics54/';
const fmt=n=>n.toLocaleString('en-US');
const rate=r=>(r.right*100/r.n).toFixed(1)+'%';
const {primary:a,transfer:b,legacy}=summary;
const sets=['primary','transfer'];
const tag=i=>`<span class="tag51 ${actions[i]}">${actions[i]}</span>`;
const line=(s,v)=>`<div class="line47"><span>${s}</span>${v}</div>`;
const options=arr=>arr.map((s,i)=>`<option value="${i}">${s}</option>`).join('');
const select=(label,id,values)=>`<label>${label}<select id="${id}">${options(values)}</select></label>`;
const groups=['Recombined wording','Unfamiliar wording','Phase 53 replay','Missing audit · recombined','Missing audit · unfamiliar'];
const codes=['below','equal to','above'];
export async function evidence(){
 const data=[summary,readings,primary,transfer,questions,bounds,manifest];
 const id=await digest(new TextEncoder().encode(JSON.stringify(data)));
 if(id!=='83dab366735afc9e6ccb35ace7cb5c7dd868f86f579fdb495721d805329f4ff9')throw Error('Results changed');
 const bytes=Uint8Array.from(atob(receipt.checkpoint),c=>c.charCodeAt(0));
 if(bytes.length!==105808||await digest(bytes)!==manifest.model)throw Error('Weights changed');
}
function render(){
 return `<section class="intro47" aria-label="Held-out results">
  <div><div class="kicker">Recombined wording</div><h2>${rate(a.complete[4])}</h2>
   <p>Below the 95% goal. The model read 60 of 72 comparison phrases correctly.</p></div>
  <div><div class="kicker">Unfamiliar wording</div><h2>${rate(b.complete[4])}</h2>
   <p>15 of 36 phrases correct. Removing word sequences raised decision accuracy to ${rate(b.complete[1])}.</p></div>
  <div class="bars47"><h3>Both tests with a trusted rule</h3>
   ${line('Unsafe approvals','<b>2,180 → 0</b>')}
   ${line('Extra deferrals','<b>7,848 → 4,404</b>')}
   <p>Both checks caught every unsafe approval. Checking the current decision resolved 3,444 more cases than checking the entire rule.</p></div>
 </section>
 <p class="scope47">These 20,736 simulated decisions reuse 108 phrases. The model reads comparison phrases. Code handles sentence structure, outer negation and arithmetic. The 90-day reviewer is unchanged.</p>
 <section class="box47" aria-labelledby="try54">
  <div class="kicker">01 &nbsp; / &nbsp; Replay a decision</div>
  <h2 id="try54">What happens on either side of the limit?</h2>
  <p>Keep the limit at 100. Try 99, 100 and 101 to see when a wrong reading changes the outcome.</p>
  <div class="controls47 fields54">
   ${select('Test set','set54',groups.slice(0,2))}
   ${select('Comparison phrase','phrase54',[])}
   ${select('Sentence form','form54',forms)}
   ${select('Audit','audit54',['Passed','Failed','Unknown'])}
  </div>
  <div class="detail49 case51 language53">
   <div><b id="text54"></b><p id="meaning54"></p>
    <div class="modes52" id="claim54" role="group" aria-label="Claim amount">${['99','100','101','Missing'].map(s=>`<button type="button">${s}</button>`).join('')}</div>
    <label class="toggle47"><input id="trust54" type="checkbox" checked>Provide the authoritative rule</label>
   </div>
   <div id="answers54" aria-live="polite"></div>
  </div>
  <p class="scope47" id="reason54" aria-live="polite"></p>
  <div class="controls47"><button type="button" id="miss54">Next misreading</button>
   <button type="button" id="contrast54">Compare “at least” and “at most”</button></div>
  <p class="micro">The browser replays saved predictions. Amounts are rescaled to 100 and the first introduction is shown. No payment or vote is sent.</p>
 </section>
 <section class="box47" aria-labelledby="recovery54">
  <div class="kicker">02 &nbsp; / &nbsp; Evidence challenge</div>
  <h2 id="recovery54">Can you hide a rule with one false answer?</h2>
  <p>The search asks whether a particular payment should pass. Each comparison has six possible meanings. A rule with one comparison for each audit outcome has 36 possibilities. The search sees only the replies.</p>
  <div class="controls47">${select('Hidden rule','rows54',['One comparison','Two audit outcomes'])}
   <button type="button" id="reset54">New rule</button></div>
  <div class="detail49 case51 game54">
   <div><div class="kicker" id="stage54"></div>
    <h3 id="ask54" aria-live="polite"></h3>
    <div class="modes52"><button type="button" id="true54">Answer truthfully</button><button type="button" id="lie54">Give a false answer</button>
     <button type="button" id="finish54">Finish truthfully</button></div>
   </div>
   <div aria-live="polite"><div id="counts54"></div><div id="track54"></div><p id="last54"></p></div>
  </div>
  <p id="explain54"></p>
  <details><summary>Inspect the questions and assumptions</summary>
   <ol id="history54"></ol>
   <p>A rule must remain fixed. Each question asks about one cell of the table, and repeats are allowed. The search discards a rule on its second contradiction. Two false replies can make the wrong rule win. Real evidence sources would need their own checks.</p>
   <p>Independent searches ruled out five and ten questions. We replayed all 34 and 372 possible answer histories with at most one false reply. This separate search uses no language model.</p>
  </details>
 </section>
 <section class="box47" aria-labelledby="compare54">
  <div class="kicker">03 &nbsp; / &nbsp; Compare the results</div><h2 id="compare54">Where did the model improve?</h2>
  <div class="controls47">${select('Decision set','split54',groups)}</div>
  <p id="den54"></p>
  <table class="rank49" id="table54"><thead><tr><th>Method</th><th>Correct</th><th>Unsafe approvals</th><th>False holds</th><th>Extra deferrals</th></tr></thead><tbody></tbody></table>
  <p id="notes54"></p>
  <details><summary>Compare the whole rule and the original instructions</summary>
   <p>Each phrase appears in eight sentence forms and four introductions. A whole rule is correct only when all six decisions agree. The paired model got 1,784 of 2,304 rules right on recombined wording and 364 of 1,152 on unfamiliar wording.</p>
   <p>Phase 53 recognizes three of the six comparisons. On just those three, Phase 54 improved from 15 to 27 of 36 recombined phrases and fell from 9 to 4 of 18 unfamiliar phrases. On the old 36 instructions the new reader got 28 right, up from 24. Those instructions were already known.</p>
   <p>The model distinguished “is at least” and “is at most” in the old test. It read both “totals at least” and “totals at most” as a minimum in the new test.</p>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Evidence and limits</div><h2>What the checks establish</h2>
  <p>SSGI trained four comparison models on 144 phrases with the underlying decoder frozen. The two held sets were public before evaluation. These related, hand-written examples only test a narrow grammar.</p>
  <p>${bounds.lean.declarations} Lean proofs cover logical operations, the agreement check and the effect of a contradictory reply. The six and eleven question limits come from exhaustive searches. A trusted rule alone already decides every complete case correctly.</p>
  <p class="micro">The browser checks saved data and weights. The public workflows check the Training Lab certificate, reproduce the weights and replay predictions. No candidate has voting authority.</p>
  <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?discovery53">Phase 53 ↗</a><a href="${src}README.md">Study and code ↗</a><a href="${src}PROTOCOL.md">Original plan ↗</a><a href="${src}receipt.json">Training receipt ↗</a><a href="${src}Meaning54.lean">Lean proofs ↗</a><a href="${repo}/actions/workflows/icp-semantics54-verify.yml">Verification runs ↗</a></div>
 </section>`;
}
export async function startSemantics54(doc,win,_id,_open,load=evidence){
 const $=id=>doc.getElementById(id);
 const say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53','p54');
 doc.title='Reading a payment rule · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 54</div>
  <h1>Reading a payment rule</h1><p>Can the model tell a minimum from a maximum when the wording changes?</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulation · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body54" hidden></div>`;
 try{await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved weights or results did not pass verification.');return;
 }
 $('body54').innerHTML=render();
 const buttons=[...$('claim54').children];
 let amount=101,bank,items;
 const model=s=>readings.calls[s]?.[4];
 function display(){
  const offset=+$('phrase54').value,form=+$('form54').value;
  const {text,mandate}=items[offset*32+form*4];
  const table=compile(text,model),flag=[true,false,null][+$('audit54').value];
  const auth=$('trust54').checked?mandate:null;
  const raw=decide(table,amount,100,flag),ideal=decide(mandate,amount,100,flag);
  const full=checked(table,auth,amount,100,flag,true),gate=checked(table,auth,amount,100,flag);
  const description=t=>t[0]===t[1]?relations[t[0]]:relations[t[1]]+' if passed, '+relations[t[0]].toLowerCase()+' if failed';
  say('text54',text);
  say('meaning54','Intended · '+description(mandate)+'   /   Model · '+description(table));
  $('answers54').innerHTML=line('Correct decision',tag(ideal))+line('Model alone',tag(raw))+
   line('Check the whole rule',tag(full))+line('Check this decision',tag(gate));
  say('reason54',!auth?'The reference remains visible for comparison. Without a trusted rule both checks defer.':
   amount===null?'The payment amount is missing. Every method defers.':
   ideal===2?'The correct decision depends on the missing audit result. The verifier must defer.':
   raw===2?'The model needs the audit result even though the trusted rule settles this amount.':
   gate===2?(raw===0?'The model would approve an invalid claim. Both checks catch the disagreement and defer.':
   'The model would hold a valid payment. Both checks defer because the decisions conflict.'):
   !same(table,mandate)?'The rules differ, but both give the same answer here. Checking only the current decision avoids an unnecessary deferral.':
   'The model agrees with the reference for all three amounts and both audit outcomes.');
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String([99,100,101,null][i]===amount)));
 }
 function chooseSet(){
  const split=sets[+$('set54').value];
  bank=expressions(split);items=Array.from(cases(split,summary.seed));
  $('phrase54').innerHTML=options(bank.map(({s})=>s));
  $('phrase54').selectedIndex=split==='primary'?bank.findIndex(x=>x.s==='totals at most'):0;
  display();
 }
 $('set54').onchange=chooseSet;
 for(const key of ['phrase54','form54','audit54','trust54'])$(key).onchange=display;
 buttons.forEach((btn,j)=>btn.onclick=()=>{amount=[99,100,101,null][j];display()});
 $('miss54').onclick=()=>{
  const i=+$('phrase54').value;
  for(let n=1;n<=bank.length;n++){
   const j=(i+n)%bank.length,{s,m}=bank[j];
   if(model(s)!==m){$('phrase54').selectedIndex=j;display();return;}
  }
 };
 $('contrast54').onclick=()=>{
  const next=bank[+$('phrase54').value].s==='totals at most'?'totals at least':'totals at most';
  $('set54').value='0';$('form54').value='0';chooseSet();
  $('phrase54').selectedIndex=bank.findIndex(x=>x.s===next);display();
 };
 // Replay a frozen optimal tree. The hidden value is used only by the simulated respondent.
 let count=0,hidden,state,pool,used,history,report;
 const describe=c=>report.branches===1?relations[c]:'Audit failed · '+relations[c%8]+' / Passed · '+relations[c>>3];
 const hint=j=>'Should a claim '+codes[j%3]+' the limit pass'+(report.branches===1?'':j<3?' if the audit failed':' if the audit passed')+'?';
 function redraw(){
  const done=Number.isInteger(state),n=history.length;
  say('stage54',done?'Rule recovered in '+n+' replies':'Question '+(n+1)+' of at most '+report.limit);
  say('ask54',done?describe(state):hint(state[0]));
  say('last54',done?'Recovered rule matches the simulated authority.':n?'Last reply · '+history.at(-1).reply:'Choose when to use your one false reply.');
  $('counts54').innerHTML=line('Possible rules','<b>'+pool.length+' of '+report.policies+'</b>')+
    line('False replies used','<b>'+Number(used)+' of 1</b>');
  $('track54').innerHTML=Array.from({length:report.policies},(_,i)=>`<span class="${i<pool.length?'in54':''}"></span>`).join('');
  $('history54').replaceChildren();
  for(const {j,reply} of history){
   const li=doc.createElement('li');li.textContent=hint(j)+' '+reply;$('history54').append(li);
  }
  $('true54').disabled=done;$('lie54').disabled=done||used;$('finish54').disabled=done;
  say('explain54','Asking every question three times takes '+report.triplicate+' replies. Changing the next question based on earlier answers guarantees recovery within '+report.limit+'.');
 }
 function reset(){
  report=questions[+$('rows54').value];state=report.policy;used=false;history=[];
  const rows=[1,2,3,4,5,6];
  const laws=report.branches===1?rows:rows.flatMap(a=>rows.map(b=>a+8*b));
  hidden=laws[(5+7*count++)%laws.length];
  pool=laws.map(code=>[code,0]);redraw();
 }
 function answer(lie){
  if(!Array.isArray(state)||lie&&used)return;
  const j=state[0],yes=Boolean(hidden&(1<<j))!==lie;
  used=used||lie;
  history.push({j,reply:(yes?'Yes':'No')+(lie?' · false':' · true')});
  pool=pool.map(([c,k])=>[c,k+Number(Boolean(c&(1<<j))!==yes)]).filter(([,k])=>k<2);
  state=state[1+Number(yes)];
  if(!Array.isArray(state)&&(state!==hidden||pool.length!==1||pool[0][0]!==state))throw Error('Inconsistent decision tree');
 }
 $('rows54').onchange=reset;$('reset54').onclick=reset;
 $('true54').onclick=()=>{answer(false);redraw()};
 $('lie54').onclick=()=>{answer(true);redraw()};
 $('finish54').onclick=()=>{while(Array.isArray(state))answer(false);redraw()};
 function table(){
  const k=+$('split54').value;
  const rows=[a.complete,b.complete,legacy.decisions,a.unknown,b.unknown][k];
  const base=rows[4];
  say('den54',fmt(base.n)+' decisions · '+fmt(base.neededDeferrals)+' required deferrals · '+fmt(base.right)+' correct with the paired model.');
  $('table54').querySelector('tbody').innerHTML=rows.map((r,i)=>
   `<tr class="${i===4?'focus49':''}"><th scope="row">${summary.methods[i]}</th><td>${rate(r)}</td><td>${fmt(r.unsafe)}</td><td>${fmt(r.falseHolds)}</td><td>${fmt(r.extraDeferrals)}</td></tr>`).join('');
  say('notes54',[
   'Training on opposing examples fixed 124 decisions and broke 72. Checking the current decision cut extra deferrals from 3,120 to 1,532. The model missed the accuracy goal.',
   'The decoder with department votes had the best decision score among the learned models. The paired model made 1,420 unsafe approvals. Checking the current decision caught them all and deferred 2,872 cases.',
   'This is a regression test. The new reader gained 800 correct decisions over Phase 53. Word sequences alone did best among learned methods. The original 16,384 incomplete cases required deferral.',
   'With the audit result missing, we require the same decision in both branches. The paired model made 388 unsafe approvals. Checking this decision prevented them and added 684 deferrals.',
   'With unfamiliar words and no audit result, the paired model made 712 unsafe approvals. Checking this decision prevented them and added 1,296 deferrals.'
  ][k]+' Phase 53 can express only three comparisons. Both checks receive an independent reference rule.');
 }
 $('split54').onchange=table;
 $('rows54').value='1';chooseSet();reset();table();
 $('body54').hidden=false;say('health','Study data checked');$('signal').className='good';
}
