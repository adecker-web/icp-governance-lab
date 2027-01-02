import {verify,live} from '../behavior117/api.mjs';
import saved from '../behavior117/opening.json' with {type:'json'};
import panel from '../behavior117/panel.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import fixed from '../behavior117/lock.json' with {type:'json'};
import design from '../economics/design.json' with {type:'json'};
import {analyze,simulate,sweep,presets,sustained} from '../behavior117/model.mjs';
const link='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/behavior117';
const n=(x,d=0)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const plus=(x,d=0)=>(x>0?'+':'')+n(x,d);
const pct=b=>n(b/100,2)+'%';
const names=['Maturity paid sooner','Work to replace','Replacement premium','Reduction in ICP burned','Released ICP offered for sale'];
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const delta=(x,sgn)=>sgn===0?'Equal supply':(x===0?'Under 1':n(Math.abs(x)))+(sgn>0?' fewer ICP':' more ICP');
function plot(root,rows,index){
 const svg=(parent,tag,attrs,label='')=>{
  const node=root.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [a,b] of Object.entries(attrs))node.setAttribute(a,b);
  node.textContent=label;parent.append(node);return node;
 };
 root.replaceChildren();
 const graph=svg(root,'svg',{viewBox:'0 0 532 245',role:'img','aria-label':'Difference in modeled supply by year, in millions of ICP. Positive values mean less supply after ending rewards. The table below gives results to the nearest ICP.'});
 const values=rows.map(r=>r[4]/1e6),top=Math.max(0,...values),bottom=Math.min(0,...values);
 const step=Math.max(5,Math.ceil((top-bottom)/20)*5),lo=Math.floor(bottom/step)*step,hi=Math.ceil(top/step)*step;
 const x=i=>63+23.5*i,y=v=>16+(hi-v)*190/(hi-lo||1);
 for(let v=lo;v<=hi;v+=step){
  svg(graph,'path',{d:'M50 '+y(v)+'H525',stroke:v?'#dbe6df':'#96aea4','stroke-width':v?1:1.6});
  svg(graph,'text',{x:42,y:y(v)+5,'text-anchor':'end'},plus(v));
 }
 values.forEach((v,i)=>{
  const marked=i===index;
  const bar=svg(graph,'rect',{x:x(i)-8,width:16,y:Math.min(y(0),y(v)),height:Math.max(1,Math.abs(y(0)-y(v))),rx:2,
    fill:v>=0?'#12755c':'#b55d2b',opacity:marked?1:0.68,stroke:marked?'#103d31':'none','stroke-width':2});
  svg(bar,'title',{},'Year '+(i+1)+' · '+delta(rows[i][4],rows[i][5]));
  if([0,4,9,14,19].includes(i))svg(graph,'text',{x:x(i),y:233,'text-anchor':'middle'},i+1);
 });
 svg(graph,'circle',{cx:x(index),cy:y(values[index]),r:4.6,stroke:'white','stroke-width':1.5,fill:'#123e31'});
}
export async function startBehavior117(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const tag=(p,t,s)=>{const el=doc.createElement(t);el.textContent=s;p.append(el);return el};
 const opt=(id,v,t)=>tag($(id),'option',t).value=v;
 const makeRows=(id,rows)=>{
  const body=$(id).querySelector('tbody');body.replaceChildren();
  for(const row of rows){const tr=tag(body,'tr','');for(const c of row)tag(tr,'td',c)}
 };
 const main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Behavior and staking · SSGI Governance Lab';
 main.classList.add('p47','p117');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 117</div>
 <h1>Would ending staking still lower supply?</h1>
 <p>Compare ending new rewards immediately with continuing staking. Test how holders and providers might respond.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <small>Read only · No voting authority</small></div></div>
 <section class="box47">
 <div class="split117"><div>
 <div class="kicker" id="caption117"></div>
 <h2 id="change117" aria-live="polite"></h2>
 <p id="transition117"></p>
 <div class="keys117"><span>Lower supply</span><span>Higher supply</span><small>Million ICP · Years 1–20</small></div>
 <div id="chart117"></div>
 <div class="range117"><label for="year117">Model year <b id="yearLabel117"></b></label><input id="year117" type="range" min="1" max="20" value="6" step="1"></div>
 <div class="band117"><strong id="single117"></strong><b id="wins117"></b><span id="stable117"></span></div>
 </div><div class="controls117">
 <h3>Test the assumptions</h3>
 <p>Each preset is an illustration. Edit any percentage to try your own response.</p>
 <div id="presets117" role="group" aria-label="Response presets"><button value="0">Original</button><button value="1">Example</button><button value="2">Severe</button></div>
 <label>Economic scenario<select id="case117"></select></label>
 <div id="inputs117"></div>
 <p id="offer117"></p>
 <div class="verify117"><button id="verify117" disabled>Verify with Lab</button><span id="verified117" role="status"></span></div>
 </div></div>
 <div class="threshold117"><b id="threshold117"></b> <span id="limit117"></span><span id="allLimit117"></span></div>
 <details id="components117"><summary>Where the difference comes from</summary>
 <table id="cost117"><thead><tr><th>Effect on the supply advantage</th><th>ICP</th></tr></thead><tbody></tbody></table>
 <p>Early payout converts a share of otherwise outstanding earned maturity into ICP at face value. Replacement cost applies the premium to the share of provider work that must be replaced. Lower demand reduces the modeled non-fee burn. Transaction fee burn stays unchanged.</p>
 <p>All changes apply to the immediate exit policy only. The original Phase 24 scenarios already include their own assumptions about demand and governance costs. Adjustments here are additional. They do not predict a market price or model feedback from sales.</p></details>
 <details><summary>All 20 years in the selected case</summary><table id="years117"><thead><tr><th>Year</th><th>Original gap</th><th>Adjusted gap</th><th>Cases lower</th></tr></thead><tbody></tbody></table>
 <p>Positive gaps mean fewer ICP under immediate exit. Values round to whole ICP. The comparison uses unrounded gaps.</p></details>
 </section>
 <section class="box47"><div class="kicker">Observed behavior &nbsp; / &nbsp; Node providers</div>
 <h2>Did providers keep earning base rewards?</h2>
 <p>On July 15, 2026, temporary reductions began for the first 19 providers under the readiness policy. We compared them with 60 others who also had positive base rewards for all 56 prior days.</p>
 <div class="filter117"><label>Observation window<select id="period117"></select></label>
 <label>Comparison group<select id="group117"><option value="1">All 60 initially outside</option><option value="2">55 never covered</option></select></label></div>
 <div class="pair117" id="activity117"></div>
 <p id="difference117"></p><p id="caution117"></p>
 <details><summary>How gaps and overlapping reductions are handled</summary>
 <p>Continuity means a positive base reward each day, before temporary reductions. The lower count requires a complete record. The upper count allows missing days when all recorded days were positive. The sensitivity check fills each gap at that provider’s average base reward over the previous 28-day reference period.</p>
 <p>Base rewards depend on the equipment mix and regional schedules. They cannot establish uptime or prove a provider would stay if staking ended. The comparison group differs in prior readiness and five of its members were covered later. Excluding those five uses future information and is only a sensitivity check.</p>
 <a href="/?effects116">Inspect the two reward changes →</a></details></section>
 <section class="box47"><div class="kicker">Observed behavior &nbsp; / &nbsp; Holder balances</div>
 <h2>Locked ICP rose while total stake fell</h2>
 <p>Between the start of 2026 and the start of 2027 UTC, balances in dissolved neurons fell by more than locked principal rose. The table separates those balances from earned maturity.</p>
 <table id="stocks117"><thead><tr><th>Balance</th><th>Full year</th><th>Lowest 30-day change</th><th>Highest 30-day change</th></tr></thead><tbody></tbody></table>
 <p>Changes are in ICP or ICP-equivalent maturity. The 334 overlapping 30-day comparisons use recorded endpoints. April 4 had incomplete data. A lower balance cannot by itself establish a sale.</p></section>
 <section class="box47"><div class="kicker">Sources and limits</div><h2>What these scenarios tell us</h2>
 <p>The archived simulations supply the original economic paths. The 2026 observations describe behavior under the existing rules. The network has no observed transition to this exit policy, so the response percentages are assumptions. Lower issuance alone cannot establish the best governance policy.</p>
 <p id="receipt117"></p><div class="links117"><a href="/?policy114">Earlier supply comparison →</a>
 <a id="method117">Evidence and formulas ↗︎</a><a id="host117">Training Lab ↗︎</a></div></section>`;
 $('method117').href=link;$('host117').href='https://dashboard.internetcomputer.org/canister/'+saved.id;
 const report=analyze(fixed.paths,panel,history);
 const inputs=names.map((title,i)=>{
  const label=tag($('inputs117'),'label',title+' (%)'),el=tag(label,'input','');
  Object.assign(el,{id:'value117-'+i,type:'number',min:'0',max:i===2?'200':'100',step:'0.01'});
  return el;
 });
 design.cases.forEach((v,i)=>opt('case117',i,v.name));
 const buttons=Array.from($('presets117').children);
 let active=null,lab=null;
 function update(){
  put('verified117','');active=null;$('verify117').disabled=true;
  const j=Number($('year117').value)-1;
  put('yearLabel117',j+1);
  const ready=inputs.every(el=>el.value!==''&&el.validity.valid);
  for(const id of ['chart117','transition117','single117','threshold117','limit117','allLimit117','wins117','stable117','offer117'])put(id,'');
  makeRows('cost117',[]);makeRows('years117',[]);
  put('caption117',design.cases[Number($('case117').value)].name+' · Year '+(j+1));
  if(!ready){
   put('change117','Check the percentages');
   put('transition117','Enter 0–100% for each response. The replacement premium allows up to 200%.');
   buttons.forEach(b=>b.setAttribute('aria-pressed','false'));return;
  }
  const args=[Number($('case117').value),...inputs.map(el=>Math.round(el.valueAsNumber*100))];
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(same(presets[i].slice(1),args.slice(1)))));
  const curve=simulate(fixed.paths,args),group=sweep(fixed.paths,args);
  const [start,mint,extra,lost,net,sgn,bound,offer]=curve[j],wins=group[j][0];
  put('change117',delta(net,sgn));
  put('transition117','With no added responses, ending rewards would mean '+delta(start,Math.sign(start))+' compared with continued staking.');
  const first=sustained(curve);
  put('single117',!first?'This case still has equal or higher supply in year 20.':
   first===20?'This case only reaches sustained lower supply in the final year.':'This case stays below continued staking from year '+first+' through year 20.');
  plot($('chart117'),curve,j);
  put('wins117',wins+' of 8 cases show lower supply in year '+(j+1));
  const all=group.findLastIndex(r=>r[0]!==8)+2;
  put('stable117',all>20?'No year through 20 starts a period of consistently lower supply in every case.':
    all===20?'All eight first stay below continued staking in the final modeled year.':'All eight stay below continued staking from year '+all+' through year 20.');
  put('threshold117','Early payout threshold · Year '+(j+1));
  put('limit117',bound<0?'Even a 0% early payout leaves no supply advantage.':bound===10000?
    'Supply stays lower even if all remaining maturity is paid early.':
    'Supply stays lower with up to '+pct(bound)+' of otherwise outstanding maturity paid sooner. At '+pct(bound+1)+', that advantage disappears. Other inputs stay fixed.');
  const common=group[j][3];
  put('allLimit117',common<0?'Even with no early payout, at least one of the eight cases loses the supply advantage.':
   'For all eight cases to have lower supply, early payout can be at most '+pct(common)+'.');
  makeRows('cost117',[['Original advantage',plus(start)],['Maturity paid sooner',plus(-mint)],['Additional provider cost',plus(-extra)],['Burn forgone',plus(-lost)],['Adjusted advantage',plus(net)]]);
  put('offer117',n(offer)+' ICP could be offered for sale. This principal already exists, so transfers add zero ICP to supply.');
  makeRows('years117',curve.map((r,i)=>[i+1,plus(r[0]),plus(r[4]),group[i][0]+' / 8']));
  active={args,curve,group};$('verify117').disabled=!lab;
 }
 for(const [i,b] of buttons.entries())b.onclick=()=>{inputs.forEach((el,k)=>el.value=presets[i][k+1]/100);update()};
 inputs.forEach(el=>el.oninput=update);$('case117').onchange=update;$('year117').oninput=update;
 buttons[1].click();
 $('verify117').onclick=async()=>{
  const s=active;if(!lab||!s)return;
  put('verified117','Checking all 20 years…');
  try{
   const [curve,group]=await Promise.all([lab.simulate(s.args),lab.compare(s.args)]);
   if(!same(curve,s.curve)||!same(group,s.group))throw Error();
   if(active===s)put('verified117','Verified all 20 years and eight cases.');
  }catch{if(active===s)put('verified117','Verification failed. Showing local calculations.')}
 };
 ['Days 56–29 before','Last 28 days before · Reference','First 14 days','First 28 days','First 90 days','First 150 days'].forEach((t,i)=>opt('period117',i,t));
 $('period117').value='5';
 function activity(){
  const j=Number($('period117').value),g=Number($('group117').value);
  const wrap=$('activity117'),a=report.groups[0][j],b=report.groups[g][j];
  wrap.replaceChildren();
  for(const [title,[count,lo,hi,positive,missing,base,fill]] of [['First group',a],[g===1?'Initially outside':'Never covered in this period',b]]){
   const card=tag(wrap,'article','');
   tag(card,'h3',title);
   tag(card,'strong',(lo===hi?lo:lo+'–'+hi)+' of '+count);
   tag(card,'span','with positive base rewards every day');
   tag(card,'p',n(positive)+' positive provider-days · '+n(missing)+' missing');
   tag(card,'p','Daily base rewards in XDR averaged '+pct(base)+' of the reference rate. Filling gaps gives '+pct(fill)+'.');
  }
  const gap=k=>plus((a[k]-b[k])/100,2);
  put('difference117','The difference between these indices was '+gap(5)+' percentage points using reported rewards and '+gap(6)+' points after filling gaps.');
  put('caution117',j<2?'Both groups were observed before reductions began. Use the earlier window to check how their reward rates were already changing.':
    g===2?'Removing five later participants changes the comparison. The groups still differed in readiness.':
    b[9]?'The comparison includes '+n(b[9])+' provider-days under later reductions. Gaps do not establish that providers left.':'No comparison provider faced a reduction in this window. The groups were selected by readiness.');
 }
 $('period117').onchange=activity;$('group117').onchange=activity;activity();
 const labels=['Locked ICP','Dissolved in neurons','Total staked ICP','Unstaked maturity','Staked maturity'];
 makeRows('stocks117',report.holders.map(([,,v,lo,hi],i)=>[labels[i],plus(v/100),plus(lo/100),plus(hi/100)]));
 let archived=false;
 try{
  const meta=await service.verify(saved);archived=true;
  const conn=await service.live();
  if(conn.meta.id!==meta.id||conn.receipt.wire!==saved.wire||!same(await conn.providers(),report.groups.flat())||!same(await conn.holders(),report.holders))throw Error();
  lab=conn;$('verify117').disabled=!active;
  put('health','Lab certificate verified');$('signal').className='good';
  put('receipt117','The live Lab program and saved checkpoint match. The provider and holder summaries agree with the local calculations. Verify with Lab also checks your custom assumptions.');
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('receipt117',archived?'The saved checkpoint verified. Live results could not be confirmed. Showing local calculations.':'The saved evidence could not be verified. Treat these local results as unverified.');
 }
}
