import {digest} from '../economics/format.mjs';
import {readModel} from '../discovery53/model.mjs';
import {ask,dot,same,execute,verify,candidates,actions,ruleNames,X} from '../discovery53/rules.mjs';
import {extended,recover8} from '../discovery53/eight.mjs';
import {instructions} from '../discovery53/cases.mjs';
import {route} from '../discovery53/forms.mjs';
import receipt from '../discovery53/receipt.json' with {type:'json'};
import prompts from '../discovery53/prompts.json' with {type:'json'};
import summary from '../discovery53/summary.json' with {type:'json'};
import routes from '../discovery53/routes.json' with {type:'json'};
import results from '../discovery53/extended.json' with {type:'json'};
import bounds from '../discovery53/bounds.json' with {type:'json'};
import extra from '../discovery53/extension.json' with {type:'json'};

const git='https://github.com/adecker-web/icp-governance-lab';
const source=git+'/blob/main/governor/discovery53/';
const format=n=>n.toLocaleString('en-US');
const percent=(n,d)=>(100*n/d).toFixed(1)+'%';
const names=['Missing fields only','Direct numerical model','Without the new adapter',
 'Combined model','With verification','Exact rule and mandate','Learned rule and mandate'];
const methods=['shortcut','direct','prior','combined','verified','exact','knownMandate'];
const letters='ABCDEFGH';
const tag=i=>`<span class="tag51 ${actions[i]}">${actions[i]}</span>`;
const line=(s,v)=>`<div class="line47"><span>${s}</span>${v}</div>`;

export async function loadEvidence(){
 const data=[summary,routes,results,bounds,X,extra,prompts];
 const id=await digest(new TextEncoder().encode(JSON.stringify(data)));
 if(id!=='ff01b918687fb75354249761dc5a0cd3e869efac5dd0f0e48ec4130433ba3364')throw Error('Archive mismatch');
 return readModel(receipt.checkpoint);
}
function render(){
 const {stats,total,language}=summary;
 const right=summary.formulas.reduce((n,row)=>n+row.masked,0);
 return `<section class="intro47" aria-label="Study results">
  <div><div class="kicker">Formula recovery</div>
   <h2>${format(right)} <span>of ${format(summary.groups)}</span></h2>
   <p>The numerical model recovered every test formula with up to one false report.</p></div>
  <div><div class="kicker">Decision accuracy</div>
   <h2>${percent(stats.combined.right,total)}</h2>
   <p>Below the 95% target. The model misread ${language.total-language.tuned} of ${language.total} instructions.</p></div>
  <div class="bars47"><h3>What verification changed</h3>
    ${line('Unsafe approvals','<b>'+format(stats.combined.unsafe)+' → 0</b>')}
    ${line('Extra deferrals','<b>0 → '+format(stats.verified.unnecessaryDefers)+'</b>')}
    <p>When the model and the trusted instruction disagreed, the verifier deferred.</p></div>
 </section>
 <p class="scope47">The study used ${format(total)} related simulations of four-variable accounting rules. The original reviewer remains in the 90-day trial.</p>
 <section class="box47" aria-labelledby="demoTitle53">
  <div class="kicker">01 &nbsp; / &nbsp; Try the evidence</div>
  <h2 id="demoTitle53">Can two false reports change a payment?</h2>
  <p>A claim for <b>84,000</b> must exactly match a ledger change. The true amount is <b>66,000</b>. Switch the reports below to see which calculation would let the claim through.</p>
  <div id="modes53" class="modes52" role="group" aria-label="Change the number of false reports">
   ${['All correct','One false report','Two false reports'].map(s=>`<button type="button">${s}</button>`).join('')}
  </div>
  <div id="reports53" class="reports53" aria-label="Report values in the example"></div>
  <div id="answers53" class="paths49 case51" aria-live="polite"></div>
  <p id="reason53" class="reason53"></p>
  <details><summary>See the values behind this calculation</summary>
   <p>The four quantities are 22,000 receipts, 31,000 refunds, 45,000 service units and 13,000 retired units. The true coefficients are 2, −2, 1 and 3. The altered readings favor a rival formula with coefficients 2, −1, 1 and 2.</p>
   <p>Each report gives the exact change for one combination of unit adjustments. The numerical learner tries omitting each of A–F in turn and takes the best fit. The exact checks reconstruct from sets of four readings. They accept a unique formula that fits the allowed error count.</p>
   <table class="rank49 factors53"><thead><tr><th>Report</th><th>Receipts</th><th>Refunds</th><th>Service</th><th>Retired</th></tr></thead>
   <tbody>${extended.map((r,i)=>`<tr><th scope="row">${letters[i]}</th>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </details>
  <p class="micro">The first six reports failed on all ${format(summary.stress.tested)} deliberately constructed two-error cases. In a separate follow-up, adding G and H recovered all ${format(results.recovered)} formulas. This example uses a trusted equality instruction.</p>
 </section>
 <section class="box47" aria-labelledby="wordsTitle53">
  <div class="kicker">02 &nbsp; / &nbsp; Test an instruction</div>
  <h2 id="wordsTitle53">Does “at least” mean what the model thinks?</h2>
  <p>The language model reads the instruction. A separate numerical model finds the formula. Here the correct calculation stays at 100 so you can isolate the effect of the wording.</p>
  <div class="controls47">
   <label>Held-out instruction<select id="prompt53">${instructions.map(([,t],i)=>`<option value="${i}">${i+1} · ${ruleNames[t]}${route(routes.results,instructions[i][0])[1]!==t?' · Missed':''}</option>`).join('')}</select></label>
   <label>Claim<select id="claim53"><option>99</option><option>100</option><option>101</option><option value="">Missing</option></select></label>
   <button id="next53" type="button">Next misreading</button>
  </div>
  <div class="detail49 case51 language53">
   <div><b id="quote53"></b><p id="meaning53"></p>
    <label class="toggle47"><input id="trust53" type="checkbox" checked>Provide the verified instruction</label></div>
   <div id="calls53" aria-live="polite"></div>
  </div>
  <p id="explain53" class="scope47"></p>
  <p class="micro">This illustration uses the recorded predictions for 36 prompts. The browser performs the comparisons locally. Your edits do not change the study or submit payments.</p>
 </section>
 <section class="box47">
  <div class="kicker">03 &nbsp; / &nbsp; Model comparison</div><h2>Where the decisions went wrong</h2>
  <p>The new adapter changed 8,448 parameters. The model gave the same answers on all 36 test instructions with and without it. With the correct comparison supplied, both formula methods got every simulated decision right.</p>
  <table id="table53" class="rank49"><thead><tr><th>Method</th><th>Correct</th><th>Unsafe approvals</th><th>Extra deferrals</th></tr></thead>
   <tbody>${methods.map((key,i)=>`<tr class="${key==='combined'?'focus49':''}"><th scope="row">${names[i]}</th>${['right','unsafe','unnecessaryDefers'].map(k=>`<td>${format(stats[key][k])}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p>Each group has a valid claim, a one-unit violation, a missing value and a reworded valid claim. The combined model got all four right in ${format(stats.combined.groups)} of ${format(summary.groups)} groups. The verifier deferred ${format(stats.verified.unnecessaryDefers)} complete cases it could have decided with the trusted rule alone.</p>
  <details><summary>Compare formula recovery by error type</summary>
   <p>Each row covers all 4,096 formulas held out from training. The direct model uses every reading. The masked model tests which single reading to omit. The exact method requires no training. Asking about each quantity three times also recovered every formula, using 12 reports instead of six.</p>
   <table class="rank49"><thead><tr><th>Reports</th><th>Direct</th><th>Masked</th><th>Exact</th></tr></thead><tbody>
    ${summary.formulas.map(r=>`<tr><th scope="row">${r.name}</th><td>${format(r.direct)}</td><td>${format(r.masked)}</td><td>${format(r.exact)}</td></tr>`).join('')}
   </tbody></table>
  </details>
 </section>
 <section class="box47">
  <div class="kicker">04 &nbsp; / &nbsp; Proofs and evidence</div><h2>Why six reports, then eight?</h2>
  <p>Any four correct readings determine the formula. With six reports and at most one wrong answer, two competing formulas would have to agree on at least four readings. The same reasoning works with eight reports and two wrong answers.</p>
  <p>Lean also verified that five and seven cannot guarantee recovery, even when later questions depend on earlier answers. This holds for the full range of integer coefficients from −4 through 4, unit adjustments of −1, 0 or 1, and trusted report identities. The proof covers exact arithmetic. It gives no guarantee about a learned model, real proposals or the honesty of independent sources.</p>
  <p class="micro">The browser checks the archived data and numerical weights. The public workflow verifies the Training Lab certificate and replays the experiment. The departments share infrastructure. All decisions are advisory.</p>
  <div class="links47"><a href="/?trial">90-day trial ↗</a><a href="/?reasoning52">Phase 52 ↗</a><a href="${source}README.md">Study and code ↗</a><a href="${source}PROTOCOL.md">Original plan ↗</a><a href="${source}receipt.json">Training receipt ↗</a><a href="${source}Reports53.lean">Lean proofs ↗</a><a href="${git}/actions/workflows/icp-discovery53-verify.yml">Verification runs ↗</a></div>
 </section>`;
}
export async function startDiscovery53(doc,win,_id,_open,load=loadEvidence){
 const $=id=>doc.getElementById(id);
 const say=(id,s)=>{$(id).textContent=s};
 const home=doc.createElement('a');
 home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 main.classList.add('p47','p49','p51','p52','p53');
 doc.title='Learning a ledger rule · SSGI Governance Lab';
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 53</div>
  <h1>Learning a ledger rule</h1><p>Can a model infer an unfamiliar formula and use it to judge a payment?</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking evidence</span></div>
   <span class="micro">Simulation · No voting authority</span></div></div>
  <div id="error" role="alert" hidden></div><div id="body53" hidden></div>`;
 let model;
 try{model=await load()}catch{
  say('health','Evidence unavailable');$('error').hidden=false;
  say('error','The saved weights or results did not pass verification.');return;
 }
 $('body53').innerHTML=render();
 const buttons=[...$('modes53').children];
 function example(n){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  const law=[2,-2,1,3],x=[22000,31000,45000,13000],q=84000;
  const truth=ask(law,extended),y=truth.slice();
  if(n>=1)y[3]=0;
  if(n>=2)y[5]=-4;
  const given=y.slice(0,6),learned=model.estimate(given).formula,cert=candidates(given);
  const eight=recover8(y);
  const agreement=verify(learned,0,cert,0,x,q);
  const exact=execute(eight.formula,0,x,q);
  const extraGate=verify(learned,0,[eight.formula],0,x,q);
  $('reports53').innerHTML=y.map((v,i)=>`<div class="${v!==truth[i]?'bad53':i>5?'extra53':''}"><small>${letters[i]}${i>5?' · extra':''}</small><b>${v}</b><span>${v!==truth[i]?'Was '+truth[i]:'Correct'}</span></div>`).join('');
  $('answers53').innerHTML=`<div class="${agreement===0?'bad53':''}"><small>A–F · Original check</small>
   <strong>${format(dot(learned,x))} calculated</strong>
   ${line('Learned formula',same(learned,law)?'Correct':'Wrong')}
   ${line('With verification',tag(agreement))}</div>
   <div><small>A–H · Follow-up</small><strong>${format(dot(eight.formula,x))} calculated</strong>
   ${line('Exact check',tag(exact))}${line('Requiring model agreement',tag(extraGate))}</div>`;
  say('reason53',n===2?'D and F favor the wrong formula. With six reports, the model and checker both approve an invalid claim. The extra reports expose both errors. The exact check holds the claim, and the model disagreement triggers a deferral.':
   n===1?'D changed from −2 to 0. The learner left D out and recovered the correct amount. Both checks hold the claim.':
    'Every report is correct. Both checks hold the claim because 84,000 exceeds the calculated 66,000.');
 }
 buttons.forEach((b,i)=>b.onclick=()=>example(i));
 function words(){
  const [s,t]=instructions[+$('prompt53').value],q=$('claim53').value===''?null:Number($('claim53').value);
  const rule=[1,0,0,0],x=[100,0,0,0],auth=$('trust53').checked?t:null;
  const predicted=route(routes.results,s)[1];
  const v=verify(rule,predicted,[rule],auth,x,q);
  say('quote53',s);
  say('meaning53','Intended meaning · '+ruleNames[t]+' 100');
  $('calls53').innerHTML=line('Model reads','<b>'+ruleNames[predicted]+' 100</b>')+
   line('Correct decision',tag(execute(rule,t,x,q)))+line('Model decision',tag(execute(rule,predicted,x,q)))+
   line('With verification',tag(v));
  say('explain53',auth===null?'Without an authoritative instruction, verification defers.':
   q===null?'The claim is missing. No approval is possible.':
   predicted===t?'The model read the condition correctly. The verifier can use the calculation.':
   execute(rule,t,x,q)===execute(rule,predicted,x,q)?'Both readings happen to give the same answer here. The verifier still defers because the instructions disagree.':
   execute(rule,predicted,x,q)===0?'The model would approve this invalid claim. The verifier catches the conflicting instructions and defers.':
   'The model would hold a valid claim. Verification catches the disagreement and defers.');
 }
 const missed=instructions.flatMap(([s,t],i)=>route(routes.results,s)[1]===t?[]:[i]);
 $('prompt53').value=String(missed.find(i=>instructions[i][1]===2));
 for(const id of ['prompt53','claim53','trust53'])$(id).onchange=words;
 $('next53').onclick=()=>{
  $('prompt53').value=String(missed.find(i=>i>+$('prompt53').value)??missed[0]);words();
 };
 example(2);words();
 $('body53').hidden=false;say('health','Study data checked');$('signal').className='good';
}
