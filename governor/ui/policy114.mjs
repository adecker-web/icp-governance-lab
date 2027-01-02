import {verify,live} from '../policy114/api.mjs';
import {stress,critique,witness,nominal} from '../policy114/stress.mjs';
import saved from '../policy114/opening.json' with {type:'json'};
import fixed from '../policy114/lock.json' with {type:'json'};
import examples from '../policy114/cases.json' with {type:'json'};
import bench from '../policy114/comparison.json' with {type:'json'};
import packets from '../policy113/masked.json' with {type:'json'};
import design from '../economics/design.json' with {type:'json'};
const repo='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/policy114';
const policies=['Continue staking','End new rewards now','Phase out over two years','End and pay all maturity'];
const fmt=x=>x.toLocaleString('en-US'),money=x=>(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const diff=d=>d===0?'No difference':fmt(Math.abs(d))+(d>0?' fewer ICP':' more ICP');
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export async function startPolicy114(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,text)=>$(id).textContent=text;
 const add=(el,tag,text)=>{const child=doc.createElement(tag);child.textContent=text;el.append(child);return child};
 const opt=(el,k,text)=>{add(el,'option',text).value=k};
 const main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Economic policy tests · SSGI Governance Lab';
 main.classList.add('p47','p88','p89','p100','p114');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 114</div>
 <h1>When does the economic case hold?</h1>
 <p>Compare four staking policies, then test the assumptions behind three NNS motions. Every result is advisory.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <small>Read only · No voting authority</small></div></div>
 <section class="box47"><div class="kicker">01 &nbsp; / &nbsp; Staking &nbsp; · &nbsp; 8 modeled scenarios</div>
 <h2>How quickly would supply change?</h2>
 <p>Ending new staking rewards immediately while preserving accrued maturity produces the lowest modeled supply in every scenario from year six through year twenty. Earlier results depend on replacement costs.</p>
 <div class="duo114"><div class="chart114"><div class="cap114">Supply reduction vs. continued staking · Million ICP</div>
 <svg id="plot114" viewBox="0 0 560 260" role="img" aria-label="Supply reduction if new rewards stop immediately. The range crosses zero for the last time between years five and six."></svg>
 <div class="legend114"><span>Range of eight scenarios</span><span>Selected scenario</span></div>
 <label class="year114">Year <output id="year114">5</output><input aria-label="Years since transition" type="range" id="horizon114" min="1" max="20" value="5" step="1"></label>
 <div id="jump114"></div></div>
 <div class="result114"><div class="kicker" id="count114"></div>
 <h3 id="stable114"></h3><p id="reason114"></p>
 <label>Scenario<select id="path114"></select></label><strong id="effect114"></strong>
 <small>Immediate end compared with continued staking</small></div></div>
 <div id="policies114" class="grid114"></div>
 <p class="fine114">All figures come from the archived Phase 24 simulation. A lower supply alone says nothing about price, governance quality, transition readiness or the value of a holder’s portfolio.</p>
 <div class="line47"><a href="/?economics">Inspect the original model →</a><button id="verifyYear114" disabled>Verify year with Lab</button></div>
 <div class="fine114" id="yearStatus114" role="status"></div></section>
 <section class="box47"><div class="kicker">02 &nbsp; / &nbsp; Policy alternatives</div>
 <h2>What could overturn the first choice?</h2>
 <label class="wide114">NNS motion<select id="motion114"></select></label>
 <div class="gap114"><h3>Economic decision deferred</h3><p id="gap114"></p><p id="frame114"></p>
 <a id="original114" target="_blank" rel="noopener noreferrer">Read the motion ↗</a> &nbsp; <a id="prior114">Phase 113 review →</a></div>
 <details id="evidence114"><summary id="evidenceTitle114"></summary>
 <p id="what114"></p><ol id="excerpts114"></ol>
 <p class="fine114">The reader assigns one category to each passage. These flags direct attention to evidence. All three examples lack verified estimates, so the calculation below uses separate assumptions.</p></details>
 <h3>Run a hypothetical comparison</h3><p id="measure114"></p>
 <p class="fine114">Example inputs only. Edit any whole ICP-equivalent amount to compare two proposals with no additional action. The calculation cannot establish authority, safety or legality.</p>
 <div class="assume114"><label>Years to compare<input type="number" min="1" max="20" step="1" id="duration114"></label>
 <label>Years of benefits and costs<input type="number" min="1" max="20" step="1" id="life114"></label></div>
 <div id="variants114"></div>
 <div class="line47"><button id="reset114">Reset example</button><button id="verifyCase114" disabled>Check scenario with Lab</button></div>
 <div class="fine114" role="status" id="caseStatus114"></div>
 <div class="base114" aria-live="polite"><div><div class="kicker">Initial choice · 5% discount</div><h3 id="initial114"></h3></div>
 <div><div class="kicker">After 432 comparisons</div><h3 id="final114"></h3></div></div>
 <div id="stress114" class="grid114"></div>
 <div class="counter114"><h3 id="challenger114"></h3><p id="detail114"></p><p id="assumptions114"></p></div>
 <details><summary>How the challenge works</summary>
 <p>The initial comparison uses a 5% discount rate, full estimated benefits, stated costs and no delay. Each alternative then faces 50%, 100% or 125% of estimated benefits, stated or 50% higher costs, and either on-time or one-year-late benefits. Both use the same discount rate of 0%, 5% or 10%.</p>
 <p>Each option has 12 conditions. Comparing every pair at three rates gives 432 combinations. These counts have no probability weights. Only a unique winner in every comparison survives. The worst shortfall is the largest gap to the best alternative under the same conditions.</p>
 <p>Benefits and annual costs stop at the earlier of the two year limits. The delay removes the first benefit without extending the window. Annual values are discounted at year-end. Costs include the annual value of other work forgone. Transfers between holders add no new network surplus. Comparisons use values truncated toward zero to 0.01 ICP.</p></details></section>
 <section class="box47"><div class="kicker">03 &nbsp; / &nbsp; Language model evaluation</div>
 <h2>Can it recognize an economic claim?</h2>
 <label class="wide114">Evaluation set<select id="set114"><option value="confirm">Final check · 60 sentences</option><option value="fresh">First new test · 72 sentences</option><option value="old">Phase 113 replay · 24 sentences</option></select></label>
 <div id="readers114" class="grid114"></div>
 <p id="accuracy114"></p><p>The final reader uses the whole sentence and the final answer position. The original language model stays frozen. The datasets were written for this experiment. Recognizing a financial claim does not verify its amount.</p>
 <div class="line47"><a id="code114" target="_blank" rel="noopener noreferrer">Source, checks and data ↗</a><a href="/?policy113">Earlier policy review →</a></div></section>`;
 $('code114').href=repo;
 let lab,yearState,caseState,example;
 const setUrl=(k,v)=>{const q=new URL(win.location.href);q.searchParams.set(k,v);win.history.replaceState(null,'',q)};
 const params=new URL(win.location.href).searchParams;
 const qyear=Number(params.get('year'));
 if(Number.isInteger(qyear)&&qyear>0&&qyear<=20)$('horizon114').value=qyear;
 const grid=(id,head,rows)=>{
  const el=$(id);el.replaceChildren();
  for(const [i,values] of [head,...rows].entries()){
   const row=add(el,'div','');
   for(const text of values)add(row,i?'span':'strong',text);
  }
 };
 function draw(y,p){
  const svg=$('plot114');svg.replaceChildren();
  const mark=(tag,attrs,t='')=>{
   const node=doc.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
   node.textContent=t;svg.append(node);
  };
  const X=i=>52+i*25.5,Y=d=>207-d*1.31;
  const delta=fixed.paths.map(s=>s.map(r=>(r[0]-r[1])/1e6));
  const band=(fn)=>delta.map((r,i)=>X(i)+','+Y(fn(...r)));
  mark('polygon',{points:band(Math.max).concat(band(Math.min).reverse()).join(' '),fill:'#cce9dc'});
  for(const n of [0,40,80,120]){
   mark('line',{x1:50,y1:Y(n),x2:539,y2:Y(n),stroke:n?'#c9d9d2':'#879f92','stroke-dasharray':n?'4 4':'none'});
   mark('text',{x:40,y:Y(n)+6,'text-anchor':'end'},String(n));
  }
  for(const n of [1,5,10,15,20])mark('text',{x:X(n-1),y:239,'text-anchor':'middle'},String(n));
  mark('polyline',{points:delta.map((r,i)=>X(i)+','+Y(r[p])).join(' '),stroke:'#08634d','stroke-width':4,fill:'none','stroke-linejoin':'round'});
  mark('line',{x1:X(y-1),x2:X(y-1),y1:16,y2:214,stroke:'#a05e27','stroke-width':2,'stroke-dasharray':'4 3'});
  mark('circle',{cx:X(y-1),cy:Y(delta[y-1][p]),r:7,fill:'#a05e27',stroke:'white','stroke-width':2});
 }
 design.cases.forEach((s,i)=>opt($('path114'),i,s.name));
 for(const n of [1,5,6,10,20]){
  const b=add($('jump114'),'button','Year '+n);b.value=n;
  b.onclick=()=>{$('horizon114').value=n;showYear()};
 }
 function showYear(){
  const y=Number($('horizon114').value),p=Number($('path114').value);
  const report=fixed.supply[y-1],paths=fixed.paths[y-1],vals=paths[p];
  yearState={y,report};put('yearStatus114','');setUrl('year',y);put('year114',y);
  for(const b of $('jump114').children)b.setAttribute('aria-pressed',String(Number(b.value)===y));
  draw(y,p);
  const [,,,margin,idx,rival]=report[2];
  put('count114','Year '+y+' · Immediate end leads '+report[2][1]+' of 8');
  put('stable114',margin>0?'Lowest supply across all eight':'The result can reverse');
  put('reason114',design.cases[idx].name+' is the toughest test. Ending now leaves '+diff(margin)+' than “'+policies[rival]+'” in that scenario.');
  put('effect114',diff(vals[0]-vals[1]));
  grid('policies114',['Approach','Supply (ICP)','Scenarios won','Worst excess (ICP)'],policies.map((n,k)=>[n,fmt(vals[k]),report[k+1][1]+' / 8',fmt(report[k+1][2])]));
 }
 $('horizon114').oninput=showYear;$('path114').onchange=showYear;showYear();
 $('verifyYear114').onclick=async()=>{
  const s=yearState;put('yearStatus114','Checking…');
  try{
   if(!equal(await lab.supply(s.y),s.report))throw Error();
   if(s===yearState)put('yearStatus114','Verified all four approaches in year '+s.y+' across eight scenarios.');
  }catch{if(s===yearState)put('yearStatus114','Could not verify this year. Showing the saved comparison.')}
 };
 const inputs=[$('duration114'),$('life114')];
 const fields=['Upfront cost','Annual cost','Annual benefit','Annual value forgone','Transfer between holders'];
 for(let a=0;a<2;a++){
  const box=add($('variants114'),'fieldset','');add(box,'legend','').id='name114'+a;
  fields.forEach((label,j)=>{
   const el=add(add(box,'label',label),'input','');
   Object.assign(el,{type:'number',min:'0',max:'1000000000',step:'1',id:'assumption114-'+a+'-'+j});
   inputs[j===4?10+a:2+4*a+j]=el;
  });
 }
 function compute(){
  put('caseStatus114','');
  const x=inputs.map(i=>i.valueAsNumber),rows=stress(x),m=critique(rows,nominal);
  caseState=m.length?{x,m}:null;$('verifyCase114').disabled=!lab||!caseState;
  if(!caseState){
   put('initial114','Invalid inputs');put('final114','Defer');
   put('challenger114','Check the inputs');put('detail114','Use 1–20 years and whole amounts between zero and one billion.');
   put('assumptions114','');$('stress114').replaceChildren();return;
  }
  const n=example.names,[pick,firm]=m[0];
  put('initial114',n[pick]??'No unique winner');put('final114',n[firm]??'Defer · No consistent winner');
  grid('stress114',['Alternative','Base net benefit','Wins','Worst shortfall'],n.map((name,i)=>[name,money(m[i+1][0]),fmt(m[i+1][1])+' / 432',money(m[i+1][2])]));
  if(pick===-1){
   put('challenger114','The initial estimates tie');put('detail114','No single option leads at the initial values.');put('assumptions114','');return;
  }
  const [,,,margin,i,rival]=m[pick+1],state=rows[i],[rate,a,b]=witness(i);
  put('challenger114',margin>0?'The narrowest lead':margin<0?'A competing choice wins':'At least one challenger ties');
  put('detail114','At a '+rate+'% discount rate, “'+n[pick]+'” returns '+money(state[pick])+' ICP equivalent and “'+n[rival]+'” returns '+money(state[rival])+'. The gap is '+money(Math.abs(margin))+' ICP equivalent.');
  const explain=(name,[benefit,cost,d])=>name+' receives '+benefit+'% of expected benefits at '+cost+'% of stated cost'+(d?', with benefits delayed a year.':', on time.');
  put('assumptions114',explain(n[1],a)+' '+explain(n[2],b));
 }
 for(const inp of inputs)inp.oninput=compute;
 function pickMotion(){
  example=examples.find(c=>String(c.id)===$('motion114').value);
  setUrl('proposal',example.id);
  for(const key of ['gap','frame','measure'])put(key+'114',example[key]);
  const binding=fixed.bindings[examples.indexOf(example)];
  const clauses=packets.find(p=>p.key===binding.key).clauses;
  const flags=bench.motions.find(m=>m.key===binding.key).labels;
  const mentions=clauses.filter((_,i)=>flags[i]===0);
  if(mentions.length!==binding.mentions)throw Error('Unmatched record');
  put('evidenceTitle114','Economic passages flagged by the reader · '+mentions.length+' of '+clauses.length);
  put('what114',mentions.length?'The following excerpts are from the masked filing. Check the full motion for context.':'The reader identified no economic passage. Delays, participation and avoidable losses still need assessment.');
  $('excerpts114').replaceChildren();
  for(const s of mentions)add($('excerpts114'),'li',s);
  $('original114').href='https://dashboard.internetcomputer.org/proposal/'+example.id;
  $('prior114').href='/?policy113&proposal='+example.id;
  for(let i=0;i<2;i++)put('name114'+i,example.names[i+1]);
  inputs.forEach((el,i)=>el.value=example.x[i]);compute();
 }
 for(const c of examples)opt($('motion114'),c.id,'#'+c.id+' · '+c.title);
 if(examples.some(c=>String(c.id)===params.get('proposal')))$('motion114').value=params.get('proposal');
 $('motion114').onchange=pickMotion;$('reset114').onclick=pickMotion;pickMotion();
 $('verifyCase114').onclick=async()=>{
  const s=caseState;if(!s||!lab)return;put('caseStatus114','Checking…');
  try{
   if(!equal(await lab.challenge(s.x),s.m))throw Error();
   if(s===caseState)put('caseStatus114','Lab results match this 432-scenario comparison.');
  }catch{if(s===caseState)put('caseStatus114','Could not verify this scenario. Showing the local calculation.')}
 };
 $('set114').onchange=()=>{
  const {metrics,n}=bench[$('set114').value];
  grid('readers114',['Reader','Correct','Economic hits','False economic flags'],metrics.map(r=>[r.reader,r.total+' / '+6*n,r.hits[0]+' / '+n,r.falseEcon+' / '+5*n]));
  const [a,,b]=metrics;
  put('accuracy114','The whole-sentence reader correctly classified '+(b.total-a.total)+' more sentences than Phase 113. It missed '+(n-b.hits[0])+' economic statements and flagged '+b.falseEcon+' other statements as economic.');
 };
 $('set114').onchange();
 try{
  const info=await service.verify(saved),conn=await service.live();
  if(conn.meta.id!==info.id||conn.receipt.wire!==saved.wire)throw Error();
  lab=conn;$('verifyYear114').disabled=false;$('verifyCase114').disabled=!caseState;
  put('health','Lab certificate verified');$('signal').className='good';
 }catch{put('health','Saved replay · Lab unavailable')}
}
