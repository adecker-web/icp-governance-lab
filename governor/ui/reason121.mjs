import {verify,live} from '../reason121/api.mjs';
import {sources,labels,arms,reasons} from '../reason121/model.mjs';
import {build,variants} from '../../benchmarks/v2/cases.mjs';
import data from '../reason121/results.json' with {type:'json'};
import saved from '../reason121/opening.json' with {type:'json'};
const names=['SNS services','DOXA swap','ckDOGE wind-down','NNS app upgrade','ckBTC ledger','Cloud Engines','Provider renewal'];
const terms=['Fee imposed by this motion','US restriction imposed by this motion','Requested withdrawals after minting stops',
 'Proposed Wasm module','Ledger memory allocation','Requested rollout','Proposed mainnet capacity'];
const values=['No','No','3 months',sources[3].x,'10 GiB = 10,737,418,240 bytes','80% = 8,000 basis points','288 × 24 = 6,912 node-months'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function startReason121(doc,win,_id,_connect,service={verify,live,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const add=(p,t,v)=>{const e=doc.createElement(t);e.textContent=v;p.append(e);return e};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='Evidence checks · SSGI Governance Lab';
 main.classList.add('p47','p118','p121');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 121</div>
 <h1>Can the reviewer verify a claim?</h1>
 <p>Seven proposals, 385 test cases. Choose a claim and change the evidence to see when the reviewer should stop.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the record</span></div><small>Research only · No voting authority</small></div></div>
 <section class="box47">
 <div class="choose121">
 <label>Proposal<select id="filing121"></select></label>
 <label>Wording<select id="phrase121"></select></label>
 <label>Test case<select id="variant121"></select></label></div>
 <div class="review121" aria-live="polite">
 <div class="term121"><div class="kicker">Filed evidence</div><h2 id="fact121"></h2><strong id="value121"></strong>
 <p id="note121"></p><a id="link121" rel="noopener noreferrer" target="_blank"></a></div>
 <div class="answer121"><div class="kicker" id="case121"></div><code id="claim121"></code>
 <div class="kicker">Corrected reader with checks</div><h2 id="verdict121"></h2><div id="why121"></div>
 <div class="pair121"><div>Expected<b id="key121"></b></div><div>Checks alone<b id="rule121"></b></div></div></div>
 </div>
 <details><summary>Inspect the exact input</summary><pre id="input121"></pre>
 <p class="micro">The two yes or no questions use 0 for no and 1 for yes. The source digest identifies the archived fields. The test changes the supplied claim or evidence while the original filing stays visible.</p></details>
 </section>
 <section class="box47">
 <div class="kicker">Results across all seven filings</div><h2>Which method found more supported claims?</h2>
 <p>The corrected reader found 26 of 35, up from 18. Checks alone found 28. Both missed unfamiliar wording. Removing the wording check let 52 negated or out-of-scope claims through.</p>
 <div id="chart121"></div>
 <details><summary>Compare decisions by proposal family</summary>
 <label>Family<select id="group121"></select></label>
 <table><thead><tr><th>Method</th><th>Exact</th><th>Found</th><th>False matches</th><th>Deferred</th></tr></thead><tbody id="totals121"></tbody></table>
 <p class="micro">Exact includes correct deferrals. Only 35 cases support a match, 35 contradict a term and 315 call for deferral. Each filing appears 55 times. These are controlled examples, so they cannot establish performance on new proposals.</p>
 </details></section>
 <section class="box47">
 <div class="kicker">Verification</div><h2>What the certificate covers</h2>
 <p id="proof121" role="status">Comparing the saved record, local replay and live Lab.</p>
 <p class="micro">The Lab certifies the experiment. A field match cannot establish a policy’s merits, prove execution or authorize a vote.</p>
 <a href="https://github.com/adecker-web/icp-governance-lab/tree/main/governor/reason121">Methods and results ↗</a> ·
 <a href="https://github.com/adecker-web/icp-governance-lab/blob/main/CONTRIBUTING.md">Submit a test case ↗</a> ·
 <a href="/?ensemble120">January forecasts →</a></section>`;
 const {cases,key,questions}=build(sources);
 const fill=(id,items)=>{$(id).replaceChildren();items.forEach((v,i)=>add($(id),'option',v).value=String(i))};
 const val=id=>Number($(id).value);
 fill('filing121',names.map((name,k)=>'#'+sources[k].id+' · '+name));
 fill('variant121',variants);
 fill('group121',['All families',...new Set(sources.map(s=>s.family))]);
 function draw(){
  const k=val('filing121'),q=val('phrase121'),v=val('variant121'),i=(k*5+q)*11+v;
  const s=sources[k],row=data.rows[i],item=cases[i];
  put('fact121',terms[k]);put('value121',values[k]);put('note121',s.note);
  put('link121','Read NNS #'+s.id+' ↗');$('link121').href='https://dashboard.internetcomputer.org/proposal/'+s.id;
  put('case121','Test claim · '+(i+1)+' of '+cases.length);
  let line=v===5||v===8?item.claim:item.claim.split(' | ')[1];
  if(k<2)line=line.replace('0 flag','no').replace('1 flag','yes');
  if(v===2)line+=' · Evidence missing';
  if(v===3)line+=' · Linked to #'+item.source.id;
  if(v===4)line+=' · Source digest changed';
  put('claim121',line);put('input121',JSON.stringify(item,null,2));
  put('verdict121',labels[row[4]]);
  put('why121',row[6]?reasons[row[6]]:row[4]===2?'The source, target and proposed term agree.':'The supplied term conflicts with the filing.');
  put('key121',labels[key[i]]);put('rule121',labels[row[5]]);
  $('verdict121').dataset.match=String(row[4]===key[i]);
 }
 function change(){fill('phrase121',questions[val('filing121')]);draw()}
 $('filing121').onchange=change;
 $('variant121').onchange=$('phrase121').onchange=draw;change();
 data.summary.forEach((r,i)=>{
  const bar=add($('chart121'),'div','');
  add(bar,'span',arms[i]);
  const meter=add(bar,'progress',r[3]+' of '+r[2]);meter.setAttribute('aria-label',arms[i]);meter.max=r[2];meter.value=r[3];
  add(bar,'strong',r[3]+' / '+r[2]);add(bar,'small',r[4]+' false matches');
 });
 function group(){
  const n=val('group121'),list=n?data.families[n-1]:data.summary;
  $('totals121').replaceChildren();
  list.forEach((r,i)=>{
   const tr=add($('totals121'),'tr','');
   for(const v of [arms[i],r[1]+'/'+r[0],r[3]+'/'+r[2],r[4],r[6]])add(tr,'td',v);
  });
 }
 $('group121').onchange=group;group();
 let archived=false;
 try{
  const meta=await service.verify(service.saved);archived=true;
  const c=await service.live();
  const [reviews,scores,training]=await Promise.all([c.reviews(),c.scores(),c.corrections()]);
  if(c.meta.id!==meta.id||c.receipt.wire!==service.saved.wire||!same(reviews,data.rows)||
    !same(scores,data.summary.concat(data.families.flat()))||!same(training,data.training))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof121','The browser reproduced all 385 cases and matched the live Lab to the record certified on '+new Date(meta.seen*1000).toUTCString().replace('GMT','UTC')+'.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof121',archived?'The saved certificate verified. Live results are unavailable or differ.':'Local examples only. The saved certificate could not be verified.');
 }
}
