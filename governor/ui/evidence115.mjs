import {verify,live} from '../evidence115/api.mjs';
import saved from '../evidence115/opening.json' with {type:'json'};
import records from '../evidence115/records.json' with {type:'json'};
import {summary,sum,fees,price} from '../evidence115/model.mjs';
const n=(x,d=0)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const icp=(x,d=2)=>n(x/1e8,d)+' ICP';
const xdr=x=>n(x/10000,1)+' XDR';
const monthNames='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const choice=['SNS service fees','DOXA safeguards','Gen1 renewal'];
const base='https://dashboard.internetcomputer.org/';
const source='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/evidence115';
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const names=['Last payment','Three-month mean','XDR median','Adaptive choice'];
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export async function startEvidence115(doc,win,_id,_connect,service={verify,live}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(el,name,text)=>{const child=doc.createElement(name);child.textContent=text;el.append(child);return child};
 const main=doc.querySelector('main');
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 doc.title='Economic evidence · SSGI Governance Lab';
 main.classList.add('p47','p115');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 115</div>
 <h1>What can the records prove?</h1>
 <p>Trace three NNS motions to public records and see where a decision still needs evidence.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div>
 <small>Read only · No voting authority</small></div></div>
 <section class="box47" id="case115">
 <div class="chooser115" role="group" aria-label="Choose a motion"></div>
 <div class="casehead115"><div><div id="when115" class="kicker"></div><h2 id="heading115"></h2></div>
 <a id="filing115">Read motion ↗︎</a></div>
 <div class="split115">
 <div><p id="question115"></p>
 <div class="measure115"><strong id="metric115"></strong><span id="unit115"></span></div>
 <p id="evidence115"></p>
 <a id="prior115">Compare Phase 114 assumptions →</a></div>
 <div class="card115">
 <h3 id="exercise115"></h3><p id="help115"></p>
 <div id="inputs115"></div><div id="answer115" role="status"></div>
 <div class="confirm115"><button type="button" id="check115" disabled>Verify with Lab</button><span id="checked115" role="status"></span></div>
 </div></div>
 <div class="limit115"><b id="verdict115"></b> <span id="need115"></span></div>
 </section>
 <section class="box47">
 <div class="kicker">Provider payments &nbsp; / &nbsp; 2026</div>
 <h2>Could the models predict the next payment?</h2>
 <p>For nine Gen1 providers, the last payment tied the adaptive model for the lowest average error. These retrospective tests use each provider’s full payments across services. They cannot isolate the proposed renewal.</p>
 <div class="split115 plot115"><div>
 <label for="model115">Forecast to compare</label><select id="model115"></select>
 <div class="keys115"><span>Observed</span><span>Forecast</span><small>Thousands of ICP · All nine providers</small></div>
 <div id="graph115"></div></div>
 <div><h3>Average error per provider</h3><p>Absolute error in ICP. Lower is better.</p>
 <table id="mae115"><thead><tr><th>Method</th><th>Apr–Nov</th><th>Dec</th><th>All 9 months</th></tr></thead><tbody></tbody></table>
 <p class="explain115" id="description115"></p></div></div>
 <details id="detail115"><summary>Inspect 108 ledger matches by month</summary>
 <div class="select115"><label>Payment period<select id="month115"></select></label><p id="monthResult115"></p></div>
 <div class="confirm115"><button id="audit115" disabled>Verify month</button><span id="audited115" role="status"></span></div>
 <table id="blocks115"><thead><tr><th>Provider</th><th>ICP minted</th><th>Block</th><th>Delay</th></tr></thead><tbody></tbody></table>
 <p class="explain115">Each mint matched the destination and amount in the NNS rewards record within ten minutes. Provider IDs are abbreviated. The public projection retains block heights and excludes payment addresses.</p>
 </details></section>
 <section class="box47"><div class="kicker">Coverage and sources</div><h2>Three of eight motions matched a research method</h2>
 <p>The reviewer found a service fee study, a linked token swap and a provider renewal. Five motions remain outside these methods, including two with economic language. Their costs remain unknown.</p>
 <p id="receipt115"></p><div class="links115"><a id="source115">Records and methods ↗</a>
 <a id="lab115">Training Lab ↗</a><a href="/?policy113">All eight motions →</a></div></section>`;
 const {fields,test,inputs,totals}=summary(records);
 const [scope,d,plan,bench,loss]=fields;
 const filings=[1,2,3].map(k=>records.filings.find(f=>f.kind===k));
 const prior=bench[3]-3;
 const undated=records.sns.rows.filter(r=>r[3]!==null&&!r[2]).length;
 $('source115').href=source;$('lab115').href=base+'canister/'+saved.id;
 let lab=null,active=null,period=null;
 const params=new URLSearchParams(win.location.search);
 const group=main.querySelector('.chooser115');
 filings.forEach((f,i)=>{
  const b=tag(group,'button',choice[i]);tag(b,'span','#'+f.id);b.type='button';b.onclick=()=>pick(i);
 });
 const input=(name,label,value,min,max,step=1)=>{
  const item=tag($('inputs115'),'label',label);
  const el=tag(item,'input','');Object.assign(el,{id:name+'115',type:'number',min,max,step,value});
  return el;
 };
 function pick(i){
  const f=filings[i];
  Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  put('when115','Filed '+date(f.at)+' UTC');
  $('filing115').href=base+'proposal/'+f.id;$('prior115').href='/?policy114&proposal='+f.id;
  $('inputs115').replaceChildren();$('check115').hidden=i===1;
  let controls=[],compute;
  if(i===0){
   put('heading115','How many SNS projects could share the cost?');
   put('question115','The motion asks for a study of separating SNS services from the NNS interface and charging fees. Adopting it would leave fees and product changes for later review.');
   put('metric115',scope[1]+' opened · '+scope[2]+' committed');
   put('unit115','Recorded swap milestones by the filing date');
   put('evidence115','The SNS snapshot contains '+scope[0]+' deployments. '+scope[3]+' returned no lifecycle data and '+undated+' more lacked an end date. Opening and commitment counts overlap. Neither establishes who would pay.');
   put('exercise115','Test a break-even fee');
   put('help115','Compare two hypothetical payer counts. The annual cost and collection rate below are examples you can change.');
   controls=[input('cost','Annual cost · ICP',10000,1,1000000),input('collection','Collected · %',100,1,100)];
   compute=([cost,pct])=>{
    const args=[cost*1e8,pct*100],result=fees(scope,...args);
    return {method:'fee',args,result,lines:result.map((v,j)=>[scope[1+j]+' payers',icp(v,8)])};
   };
   put('verdict115','Study the costs first.');
   put('need115','A fee decision still needs audited operating costs, a billing rule and evidence of how projects would respond. A fee moves ICP between participants. Any net benefit depends on what changes as a result.');
  }else if(i===1){
   put('heading115','What happened after the DOXA motion?');
   put('question115','The motion requests counsel’s disclosure and conditional safeguards before U.S. participation. It does not itself pause the swap or restrict eligibility.');
   put('metric115',icp(d[1],8));
   put('unit115','Gross direct contributions · '+d[0]+' participants');
   put('evidence115','The linked swap opened on '+date(d[5])+' and committed on '+date(d[6])+'. Both dates follow the filing. The '+icp(d[4],0)+' cap cannot be used as the amount contributed or lost.');
   put('exercise115','Reconcile the swap');
   put('help115','The sum of individual contributions agrees with the swap total. The NNS creation proposal and SNS canister IDs also match.');
   const a=tag($('inputs115'),'a','Creation #'+records.sns.terms.link+' ↗');a.href=base+'proposal/'+records.sns.terms.link;
   tag($('inputs115'),'a','Swap canister ↗').href=base+'canister/'+records.sns.terms.swap;
   compute=()=>({lines:[['Gross',icp(d[1],8)],['Transfer fees',icp(d[2],8)],['Net transferred',icp(d[3],8)]]});
   put('verdict115','U.S. participation remains unresolved.');
   put('need115','The swap settings did not list the U.S. among restricted countries. The data cannot establish anyone’s location, legal eligibility, losses or the cost of a pause. Later contributions cannot justify an earlier decision.');
  }else{
   put('heading115','What would the Gen1 renewal cost?');
   put('question115','The proposed 24-month terms cover 288 rewarded nodes across nine providers. Each term starts when the current schedule ends. Further proposals must implement the changes.');
   put('metric115',n(plan[1]/10000,1)+'–'+xdr(plan[2]));
   put('unit115',n(plan[0])+' node-months · Full nominal regional rates');
   put('evidence115','Using the three prior months of provider payments and scaling by the renewed share gives '+xdr(bench[0])+'. That proxy includes other work and adjustments. The registry estimate varies with location and assumes full payment.');
   put('exercise115','Change the conversion rate');
   put('help115','The November reward record used a floor of 2 XDR per ICP. Test a constant rate for the full proposal. Actual payments depend on future rates and eligibility.');
   controls=[input('rate','XDR per ICP',bench[1]/10000,0.1,100,0.0001),input('floor','Floor · XDR per ICP',bench[2]/10000,0.1,100,0.0001)];
   compute=([x,floor])=>{
    const args=[24,Math.round(x*10000),Math.round(floor*10000)],result=price(inputs,...args);
    return {method:'price',args,result,lines:[['Low regional rate',icp(result[3])],['High regional rate',icp(result[4])]]};
   };
   put('verdict115','Defer a net-benefit judgment.');
   put('need115','The exact node locations, performance adjustments, capacity value and alternative costs remain unresolved. Historical payments establish a baseline only.');
  }
  function update(){
   active=null;put('checked115','');$('answer115').replaceChildren();$('check115').disabled=true;
   if(controls.some(el=>!el.checkValidity()||!el.value)){put('answer115','Enter values within the allowed range.');return}
   try{
    const c=compute(controls.map(el=>el.valueAsNumber));
    for(const [a,b] of c.lines){const row=tag($('answer115'),'div','');tag(row,'span',a);tag(row,'strong',b)}
    if(c.method){active=c;$('check115').disabled=!lab}
   }catch{put('answer115','These inputs exceed the supported range.')}
  }
  controls.forEach(e=>e.oninput=update);update();
 }
 pick(Math.max(0,filings.findIndex(f=>String(f.id)===params.get('proposal'))));
 function table(id,values){
  const body=$(id).querySelector('tbody');body.replaceChildren();
  for(const row of values){const tr=tag(body,'tr','');for(const value of row)tag(tr,'td',value)}
 }
 const avg=(a,j)=>n(sum(a.map(r=>r[j+5]))/(a.length*inputs.length*1e8),2);
 table('mae115',names.map((name,j)=>[name,avg(test.slice(0,prior),j),avg(test.slice(prior),j),n(loss[j]/(test.length*inputs.length*1e8),2)]));
 names.forEach((name,j)=>tag($('model115'),'option',name).value=j);
 monthNames.forEach((name,j)=>tag($('month115'),'option',name+' 2026').value=j+1);
 $('month115').value='12';
 function inspect(){
  const m=Number($('month115').value),r=records.months[m-1],j=Number($('model115').value);
  put('audited115','');
  table('blocks115',r.matches.map(([id,v,block,t])=>[id,n(Number(v)/1e8,8),String(block),String(t-r.t)+' s']));
  const scored=m>=4;
  period=scored?{method:'month',args:[m],result:test[m-4]}:null;
  $('audit115').disabled=!lab||!scored;
  put('monthResult115',date(r.t)+' · '+icp(totals[m-1])+' observed. '+(scored?icp(test[m-4][j+1])+' forecast.':'Used for the initial three-month history.'));
 }
 function plot(){
  const j=Number($('model115').value);
  put('description115',[
   'Use the most recent payment for each provider. December is the only month after the renewal filing.',
   'Average the previous three payments for each provider. Volatile early payments kept this estimate high in May.',
   'Take the median of the last three XDR equivalents, then use the median quote subject to the latest known floor.',
   'Select the method with the smallest total error before each month. The last payment held that lead after the initial tie.'
  ][j]);
  for(const [k,tr] of Array.from($('mae115').querySelectorAll('tbody tr')).entries())tr.classList.toggle('chosen115',k===j);
  const x=i=>54+41*i,y=v=>216-172*v/225e11;
  const svg=(el,name,attrs,text='')=>{
   const q=doc.createElementNS('http://www.w3.org/2000/svg',name);
   for(const [k,v] of Object.entries(attrs))q.setAttribute(k,v);
   el.append(q);q.textContent=text;return q;
  };
  $('graph115').replaceChildren();
  const g=svg($('graph115'),'svg',{viewBox:'0 0 529 259',role:'img','aria-label':'Monthly ICP payments compared with '+names[j]+' from April to December 2026. The month selector below provides the amounts.'});
  for(const val of [0,50,100,150,200]){
   svg(g,'path',{d:'M47 '+y(val*1e11)+'H515',stroke:'#dbe6df'});
   svg(g,'text',{x:36,y:y(val*1e11)+5,'text-anchor':'end'},val);
  }
  const line=(v,start,color,style)=>{
   const points=v.map((a,i)=>[x(i+start),y(a)]);
   svg(g,'polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linejoin':'round','stroke-dasharray':style});
   points.forEach(([xx,yy],i)=>{
    const point=svg(g,'circle',{cx:xx,cy:yy,r:4.6,fill:color,stroke:'white','stroke-width':1.25});
    svg(point,'title',{},monthNames[i+start]+' · '+icp(v[i],4));
   });
  };
  line(totals,0,'#0d6b54','none');line(test.map(r=>r[j+1]),3,'#a95025','7 4');
  monthNames.forEach((m,i)=>{if(i%2===0||i===11)svg(g,'text',{x:x(i),y:242,'text-anchor':'middle'},m)});
  inspect();
 }
 $('model115').onchange=plot;$('month115').onchange=inspect;plot();
 async function confirm(get,id){
  const state=get();if(!state||!lab)return;
  put(id,'Checking…');
  try{
   const result=await lab[state.method](...state.args);
   if(!same(result,state.result))throw Error();
   if(state===get())put(id,'Verified against the Lab.');
  }catch{if(state===get())put(id,'Verification failed. Local result only.')}
 }
 $('check115').onclick=()=>confirm(()=>active,'checked115');
 $('audit115').onclick=()=>confirm(()=>period,'audited115');
 let archived=false;
 try{
  const info=await service.verify(saved);
  archived=true;
  put('receipt115','The saved Lab certificate from '+date(info.seen)+' binds the published record set to the calculations. Replaying the source queries checks the underlying records separately.');
  const conn=await service.live();
  if(conn.meta.id!==info.id||conn.receipt.wire!==saved.wire)throw Error();
  lab=conn;$('check115').disabled=!active;$('audit115').disabled=!period;
  put('health','Lab certificate verified');$('signal').className='good';
 }catch{
  put('health',archived?'Saved replay · Lab unavailable':'Certificate check failed');
  if(!archived)put('receipt115','The stored receipt could not be verified. Treat all displayed calculations as unverified.');
 }
}
