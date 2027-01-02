import {replay,verify,live} from '../adaptive119/api.mjs';
import {outcomes} from '../adaptive119/score.mjs';
import {methods,conditions,reportFor} from '../adaptive119/model.mjs';
import {names,scales,units,first,horizons,day,cutoff} from '../prediction118/model.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import data from '../adaptive119/results.json' with {type:'json'};
import saved from '../adaptive119/opening.json' with {type:'json'};
const link='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/adaptive119';
const short=['Locked ICP','Dissolved ICP','Unstaked maturity','Staked maturity','Active providers','Daily base rewards'];
const fmt=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const val=(k,v)=>fmt(v/scales[k],k===4?0:k===5?4:2);
const signed=(k,v)=>(v>0?'+':'')+val(k,v);
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const overall=reportFor(data);
const meanings=['Keep the last observation.','Extend the past 28 days of change at the same daily pace.','Extend the past 28 days of change at half the daily pace.','Use the median of the last nine weekly changes.','Use the median change from seven separate historical periods with similar recent movement.'];
export async function startAdaptive119(doc,win,_id,_connect,service={replay,verify,live,outcomes,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const tag=(p,t,s)=>{const el=doc.createElement(t);el.textContent=s;p.append(el);return el};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='Adaptive forecasts · SSGI Governance Lab';
 main.classList.add('p47','p118','p119');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 119</div>
 <h1>When should the model switch?</h1>
 <p>Five methods compete to forecast six measures. The selector keeps the last value when the evidence for switching is weak.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the evidence</span></div><small>Research only · No voting authority</small></div></div>
 <section class="box47">
 <div class="pick118"><label>Measure<select id="metric119" class="metric119"></select></label>
 <div><div class="label118">Forecast date · January 2027 UTC</div><div id="dates118" role="group" aria-label="January forecast date"></div></div></div>
 <div class="feature119">
 <div><div class="kicker" id="caption119"></div><h2 id="prediction119" aria-live="polite"></h2><div id="unit119"></div>
 <div id="range119"></div><p id="match119"></p>
 <div class="compare119"><div>January 1 observed<b id="origin119"></b></div><div>Phase 118 forecast<b id="prior119"></b></div></div>
 <p id="change119"></p></div>
 <div class="reason119"><div class="kicker" id="pattern119"></div><h3 id="method119"></h3>
 <p id="reason119"></p><div id="why119"></div><p id="caution119"></p></div>
 </div>
 <div class="actual118"><b id="status119"></b> <span id="outcome119" role="status"></span></div>
 <div class="methods119"><h3>What the selector knew</h3>
 <p>Each bar shows the average absolute error in the earlier periods used to choose a method. A matching pattern counts twice. Shorter bars indicate smaller errors.</p>
 <div id="rank119"></div></div>
 <details><summary>Inspect the earlier periods and switching rule</summary>
 <p>Compare up to 12 completed periods of the same length. The selector waits two days for observations before using them. To switch, it requires at least four periods, a 5% improvement over an unchanged value and a remaining advantage after removing any one period.</p>
 <p>The selector compares four weekly changes. All zeros mean flat. At least three increases and a positive last week mean rising. Falling uses the opposite rule. Other patterns are mixed.</p>
 <table id="pool119"><thead><tr><th>Period</th><th>Pattern</th><th>Weight</th><th>Observed</th></tr></thead><tbody></tbody></table></details>
 </section>
 <section class="box47"><div class="kicker">Historical replay &nbsp; / &nbsp; July 2026 to January 2027</div>
 <h2>Did switching improve on Phase 118?</h2><p id="paired119"></p>
 <div class="tallies119" id="tally119"></div>
 <p id="selected119"></p><p id="coverage119"></p>
 <details><summary>See all 18 historical comparisons</summary>
 <p>Mean absolute error by measure and horizon. Each row uses the unit of that measure. Lower values are better.</p>
 <table id="all119"><thead><tr><th>Measure</th><th>Days</th><th>Phase 118</th><th>Phase 119</th></tr></thead><tbody></tbody></table></details>
 </section>
 <section class="box47"><div class="kicker">January forecast comparison</div><h2>Where the forecasts differ</h2><p id="diff119"></p>
 <div id="table119"></div><p id="total119"></p></section>
 <section class="box47"><div class="kicker">Evidence and limits</div><h2>How to read these estimates</h2>
 <p>The range uses earlier errors of the selector itself. Its target is 80% coverage. Errors can overlap across horizons and the 28-day test has only six periods per measure. The January comparison is separate from the historical replay.</p>
 <p>Provider activity means a positive base reward that day. Balances cannot establish who sold ICP. These forecasts use the rules in effect during training. Ending staking could change that behavior.</p>
 <p id="proof119"></p><div class="links118"><a id="phase118" href="/?prediction118">Phase 118 forecasts →</a><a id="methodLink119">Evidence and tests ↗︎</a><a id="csv119">Forecast CSV ↗︎</a><a id="host119">Training Lab ↗︎</a></div></section>`;
 const receipt=service.saved;
 $('methodLink119').href=link;$('csv119').href=link+'/forecasts.csv';
 if(receipt)$('host119').href='https://dashboard.internetcomputer.org/canister/'+receipt.id;
 else for(const id of ['methodLink119','csv119','host119'])$(id).hidden=true;
 const table=(id,values)=>{
  const body=$(id).querySelector('tbody');body.replaceChildren();
  for(const row of values){const line=tag(body,'tr','');for(const v of row)tag(line,'td',v)}
 };
 const [w,t,l]=overall.paired[4];
 put('paired119','In the same 252 historical tests, the selector had lower average error in '+w+' comparisons, tied in '+t+' and had higher error in '+l+'. Phase 118 remains the reference model.');
 [[w,'Lower error'],[t,'Same error'],[l,'Higher error']].forEach(([n,label])=>{
  const block=tag($('tally119'),'div','');tag(block,'b',n);tag(block,'span',label);
 });
 put('coverage119','The selector beat both simple baselines in '+overall.both+' of 18 comparisons. Phase 118 did so in 6. The 80% ranges for each model covered 209 of 252 historical outcomes.');
 table('all119',data.summary.map(([k,h,n,a,,,,,b])=>[short[k],h,fmt(b/n/scales[k],2),fmt(a/n/scales[k],2)]));
 const scores=new Map();
 let k=0,j=0;
 names.forEach((title,i)=>{tag($('metric119'),'option',title).value=i});
 const dateBtns=horizons.map((h,i)=>{
  const b=tag($('dates118'),'button',date(cutoff+h*day));tag(b,'small',h+' days');
  b.onclick=()=>{j=i;draw()};return b;
 });
 function draw(){
  const idx=3*k+j,f=data.forecasts[idx],h=f[1],selected=f[5],value=f[6],base=f[9],prev=f[13];
  const [,,n,ma,,,,,priorLoss,wins,ties,losses,hits]=data.summary[idx];
  const details=data.details[idx],total=f[16];
  const num=v=>val(k,v),unit=units[k];
  const diff=value-prev;
  dateBtns.forEach((b,p)=>b.setAttribute('aria-pressed',String(j===p)));
  put('caption119',date(f[3])+' · '+short[k]);
  put('prediction119',num(value));put('unit119',unit);
  put('range119','80% range · '+num(f[7])+' to '+num(f[8]));
  put('match119','Based on '+f[17]+' earlier forecast errors.');
  put('origin119',num(base));put('prior119',num(prev));
  put('change119',!diff?'The two forecasts agree.':signed(k,diff)+' '+unit+' compared with Phase 118.');
  put('pattern119',conditions[f[4]]+' pattern · '+h+' days');
  put('method119',methods[selected]);put('reason119',meanings[selected]);
  const gain=selected?100*(details[0][2]-details[selected][2])/details[0][2]:0;
  put('why119',selected?'Weighted error fell by '+fmt(gain,1)+'% versus no change. The advantage held after removing any one period.':
    'No alternative cleared both checks for a switch. The selector kept the January 1 value.');
  put('caution119',f[15]+' of '+f[14]+' periods matched this pattern.'+(f[15]===0?' There is no direct evidence for this pattern.':f[15]<4?' Few comparable periods were available.':''));
  const status=scores.get(h),actual=status?.rows.find(r=>r[0]===idx);
  if(actual){
   const [,,a,,,,,old]=actual;
   put('status119','Observed '+num(actual[1])+' '+unit);
   put('outcome119','Phase 119 error '+num(a)+' · Phase 118 error '+num(old)+'. '+(a===old?'Tie.':a<old?'Phase 119 came closer.':'Phase 118 came closer.'));
  }else{
   put('status119',!receipt?'Local preview':status?.state==='pending'?'Outcome pending':'Unscored');
   put('outcome119',!receipt?'The Phase 119 figures have no public timestamp.':status?.state==='pending'?'Scoring opens '+date(readyAt(h))+' at 00:00 UTC.':'A verified result is not available for this selection.');
  }
  const rank=$('rank119');rank.replaceChildren();
  const max=Math.max(1,...details.map(r=>r[2]));
  for(const [m,estimate,loss,margin,allowed] of details){
   const line=tag(rank,'div','');if(m===selected)line.className='chosen119';
   const label=tag(line,'div','');tag(label,'b',methods[m]);
   const reason=m===selected?'Selected':m===0?'Baseline':allowed?'Qualified':100*loss>95*details[0][2]?'Gain below 5%':margin<=0?'No robust gain':'Too few periods';
   tag(label,'small',reason);label.title=meanings[m];
   const score=tag(line,'div',''),bar=tag(score,'meter','');
   bar.min=0;bar.max=max/total/scales[k];bar.value=loss/total/scales[k];bar.setAttribute('aria-label',methods[m]+' weighted mean absolute error');
   tag(score,'span',fmt(loss/total/scales[k],2)+' error');
   const prediction=tag(line,'div','');tag(prediction,'b',num(estimate));tag(prediction,'small','Forecast');
  }
  table('pool119',data.evidence[idx].map(([start,end,state,weight,obs])=>[
   date(first+start*day)+' – '+date(first+end*day),conditions[state],weight+'×',num(obs)]));
  put('selected119',short[k]+' at '+h+' days · Over '+n+' tests, Phase 119 averaged '+fmt(ma/n/scales[k],2)+' '+unit+' of absolute error versus '+fmt(priorLoss/n/scales[k],2)+' for Phase 118. The selector won '+wins+', tied '+ties+' and lost '+losses+'. Its range covered '+hits+' outcomes.');
  put('diff119','The two models differ on '+overall.different+' of 18 January estimates. The selector kept the unchanged value '+overall.use[0]+' times. Showing '+date(f[3])+', 2027.');
  const box=$('table119');box.replaceChildren();
  names.forEach((_,m)=>{
   const key=3*m+j,row=data.forecasts[key],item=tag(box,'div','');
   tag(item,'strong',short[m]);tag(item,'span',methods[row[5]]);
   tag(item,'b',val(m,row[6])+' · Phase 119');tag(item,'span',val(m,row[13])+' · Phase 118');
  });
  const all=[...scores.values()].flatMap(s=>s.rows),better=all.filter(r=>r[2]<r[7]).length,equal=all.filter(r=>r[2]===r[7]).length;
  put('total119',all.length?all.length+' outcomes checked · '+better+' lower errors, '+equal+' ties and '+(all.length-better-equal)+' higher errors than Phase 118.':'January outcomes have not been scored here.');
 }
 $('metric119').onchange=()=>{k=Number($('metric119').value);draw()};draw();
 let archived=false;
 try{
  if(!receipt){
   await service.replay();put('health','Local replay verified');
   put('proof119','The local model reproduced the test results against the certified Phase 118 record. Phase 119 has not been published or certified.');return;
  }
  const meta=await service.verify(receipt);archived=true;
  const c=await service.live();
  const [a,b]=await Promise.all([c.predictions(),c.backtest()]);
  if(c.meta.id!==meta.id||c.receipt.wire!==receipt.wire||!same(a,data.forecasts)||!same(b,data.summary))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof119','The Lab certified the forecasts on '+new Date(meta.seen*1000).toUTCString().replace('GMT','UTC')+'. This page checks observations on demand from January 10, 17 and 31 UTC. Missing values stay unscored. Reload to check for new data.');
  await Promise.all(horizons.map(async h=>{
   try{scores.set(h,await service.outcomes(h,c))}
   catch{scores.set(h,{state:'unavailable',rows:[]})}
   draw();
  }));
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof119',archived?'The saved record verified. Live results are unavailable.':'These local results could not be verified.');
 }
}
