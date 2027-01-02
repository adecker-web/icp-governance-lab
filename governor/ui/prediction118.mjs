import {verify,live} from '../prediction118/api.mjs';
import {outcomes,readyAt,holderDay,providerDay} from '../prediction118/outcomes.mjs';
import {scales,units,names,horizons,cutoff,inputs,day,first,compareSummary} from '../prediction118/model.mjs';
import saved from '../prediction118/opening.json' with {type:'json'};
import report from '../prediction118/results.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
const link='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/prediction118';
const rows=inputs(history,providers),stats=compareSummary(report.summary);
const short=['Locked ICP','Dissolved ICP','Unstaked maturity','Staked maturity','Active providers','Base rewards'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const fmt=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const display=(k,v,full=false)=>fmt(v/scales[k],k===4?0:k===5?(full?4:2):full?2:0);
const change=(k,v)=>(v>0?'+':'')+display(k,v);
function graph(root,f){
 const [k,h,,,,pred,,,,hiLevel]=f,loLevel=f[8],series=rows.slice(-85).map(r=>r[k]);
 const svg=(p,tag,attrs,text='')=>{
  const el=root.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [a,v] of Object.entries(attrs))el.setAttribute(a,v);
  el.textContent=text;p.append(el);return el;
 };
 const axis=n=>k<4?fmt(n/scales[k]/1e6,2)+'M':fmt(n/scales[k]);
 const lo=Math.min(...series,pred,loLevel),hi=Math.max(...series,pred,hiLevel);
 const y=v=>188-(v-lo)*160/(hi-lo||1),x=i=>88+i*4.35;
 const mid=k===4?Math.round((lo+hi)/2):(lo+hi)/2;
 root.replaceChildren();
 const s=svg(root,'svg',{viewBox:'0 0 590 238',role:'img','aria-label':names[k]+'. Observations since '+date(cutoff-84*day)+' through January 1, then a forecast for '+date(f[3])+' of '+display(k,pred)+' '+units[k]+'.'});
 for(const v of new Set([lo,mid,hi])){
  svg(s,'path',{d:'M84 '+y(v)+'H578',stroke:'#dfe8e2'});
  svg(s,'text',{x:76,y:y(v)+5,'text-anchor':'end'},axis(v));
 }
 const end=x(84),target=x(84+h),last=y(f[4]);
 svg(s,'rect',{x:end,y:14,width:target-end,height:188,fill:'#fbf4e6',opacity:.74});
 svg(s,'polyline',{points:series.map((n,i)=>x(i)+','+y(n)).join(' '),fill:'none',stroke:'#11614e','stroke-width':3,'stroke-linejoin':'round'});
 svg(s,'path',{d:'M'+end+' '+last+'L'+target+' '+y(pred),stroke:'#ad6127','stroke-dasharray':'5 4','stroke-width':2.5});
 svg(s,'path',{d:'M'+target+' '+y(loLevel)+'V'+y(hiLevel)+'m-6 0h12M'+(target-6)+' '+y(loLevel)+'h12',stroke:'#b96524','stroke-width':2.5});
 for(const [a,b,fill] of [[end,last,'#11614e'],[target,y(pred),'#ad5620']])svg(s,'circle',{cx:a,cy:b,r:5.5,fill,stroke:'white','stroke-width':1.5});
 for(const j of [0,28,56,84,84+h]){
  const align=j===84||j===112?'end':j>84&&h===7?'start':'middle';
  svg(s,'text',{x:x(j),y:226,'text-anchor':align},date(cutoff+(j-84)*day));
 }
}
export async function startPrediction118(doc,win,_id,_connect,service={verify,live,outcomes,holderDay,providerDay}){
 const $=id=>doc.getElementById(id),put=(id,t)=>$(id).textContent=t;
 const tag=(p,name,t)=>{const el=doc.createElement(name);el.textContent=t;p.append(el);return el};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='January forecasts · SSGI Governance Lab';
 main.classList.add('p47','p118');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 118</div>
 <h1>What will holders and providers do next?</h1>
 <p>18 forecasts for January 2027. Each one competes with an unchanged value and a continuation of the previous 28-day trend.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the Lab</span></div><small>Read only · No voting authority</small></div></div>
 <section class="box47">
 <div class="pick118"><label>Measure<select id="metric118"></select></label>
 <div><div class="label118">Forecast date · UTC</div><div id="dates118" role="group" aria-label="January forecast date"></div></div></div>
 <div class="split118"><div>
 <div class="kicker" id="caption118"></div>
 <h2 id="headline118" aria-live="polite"></h2><p id="delta118"></p>
 <div id="graph118"></div>
 <div class="key118"><span>Observed</span><span>Forecast and 80% range</span></div>
 <div class="range118"><strong id="range118"></strong><div id="comparators118"></div></div>
 </div><div class="errors118">
 <div class="kicker">Historical test &nbsp; / &nbsp; 2026</div>
 <h3>Which method came closest?</h3><p id="mae118"></p><div id="bars118"></div>
 <p id="winner118"></p><p id="coverage118"></p>
 </div></div>
 <div class="actual118"><b id="actualTitle118"></b> <span id="actual118" role="status"></span></div>
 <details><summary>Inspect the seven historical matches</summary><p id="why118"></p>
 <table id="matches118"><thead><tr><th>Start</th><th>End</th><th>Observed change</th></tr></thead><tbody></tbody></table>
 <p id="first118"></p></details>
 <details><summary>Inspect every historical test for this selection</summary>
 <p>Each row uses only data through its start date. The table shows absolute errors in the selected unit. Smaller errors are better.</p>
 <table id="tests118"><thead><tr><th>Start</th><th>Lab</th><th>Unchanged</th><th>Trend</th></tr></thead><tbody></tbody></table></details>
 </section>
 <section class="box47"><div class="kicker">All six measures</div><h2 id="dateTitle118"></h2>
 <p>Amounts use ICP for principal, ICP equivalents for maturity and XDR for daily base rewards. Active providers are those with a positive base reward that day.</p>
 <div id="all118"></div><p id="state118" role="status"></p><p id="score118" role="status"></p></section>
 <section class="box47"><div class="kicker">Historical evidence &nbsp; / &nbsp; July 2026 to January 2027</div>
 <h2 id="past118"></h2><p id="pastDetail118"></p>
 <p>The original model counted one November drop in provider activity in 11 overlapping matches. Using separate windows changed the January 15 estimate from 57 to 63 providers. The revised model reduced average error in 12 of 18 comparisons. We chose the revision after examining the historical data. January is the first forward test.</p>
 <p>These are forecasts under current rules. The records do not identify sales, reasons for leaving or responses to ending staking.</p>
 <a href="/?behavior117">Explore the effects of ending staking →</a></section>
 <section class="box47"><div class="kicker">Audit trail</div><h2>How the forecasts are checked</h2><p id="receipt118"></p>
 <p>The last observation date is January 1 UTC. Each forecast date is 7, 14 or 28 days from that date. Holder measurements use midnight balances from the public IC Dashboard archive. Provider data comes from signed Node Rewards Canister queries for the full service day. An IC certificate verifies the Lab calculation and its time. The historical archive can be revised.</p>
 <p>Open this page from January 10, 17 or 31 UTC to compare the corresponding forecasts with published observations. The dashboard reads results on demand and leaves missing observations unscored. Reload to check for later data.</p>
 <div class="proof118"><button id="verify118" disabled>Check January 1 inputs</button><span id="feedback118" role="status"></span></div>
 <div class="links118"><a id="method118">Method and tests ↗︎</a><a id="book118">Forecast record ↗︎</a><a id="host118">Training Lab ↗︎</a></div></section>`;
 $('method118').href=link;$('book118').href=link+'/forecasts.csv';$('host118').href='https://dashboard.internetcomputer.org/canister/'+saved.id;
 put('past118','The Lab beat both baselines in '+stats.both+' of 18 comparisons');
 put('pastDetail118','We measured average absolute error separately for each measure and horizon. In '+stats.n+' historical tests the Lab beat the unchanged value '+stats.wins+' times, tied '+stats.ties+' times and lost '+stats.losses+' times. The 80% ranges contained '+stats.coverage+' outcomes ('+fmt(100*stats.coverage/stats.n,1)+'%). Tests overlap across horizons and measures.');
 let k=0,j=0,client=null;
 const scores=new Map();
 names.forEach((name,i)=>{const item=tag($('metric118'),'option',name);item.value=i});
 const dates=horizons.map((h,i)=>{
  const b=tag($('dates118'),'button',date(cutoff+h*day));tag(b,'small',h+' days');
  b.onclick=()=>{j=i;draw()};return b;
 });
 const list=names.map((title,i)=>{
  const r=tag($('all118'),'div',''),name=tag(r,'span',short[i]),v=tag(r,'b',''),prior=tag(r,'span',''),result=tag(r,'span','');
  name.title=title;
  return {v,prior,result};
 });
 function table(id,items){
  const t=$(id).querySelector('tbody');t.replaceChildren();
  for(const r of items){const line=tag(t,'tr','');for(const c of r)tag(line,'td',c)}
 }
 function draw(){
  const idx=3*k+j,f=report.forecasts[idx],h=f[1],t=f[3];
  const [,,n,a,b,c,wins,ties,losses,hits]=report.summary[idx];
  const value=v=>display(k,v),unit=units[k],errors=[a,b,c];
  dates.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===j)));
  put('caption118',short[k]+' · '+date(t)+', 2027');
  put('headline118',value(f[5])+' '+unit);
  put('delta118',(f[5]===f[4]?'No change':change(k,f[5]-f[4]))+' from January 1 · '+value(f[4])+' '+unit+' observed');
  graph($('graph118'),f);
  put('range118','80% range · '+value(f[8])+' to '+value(f[9])+' '+unit);
  put('comparators118','Unchanged '+value(f[6])+' · Trend '+value(f[7]));
  put('mae118','Mean absolute error in '+unit+' across '+n+' separate '+h+'-day periods. Shorter bars mean smaller errors.');
  const bars=$('bars118');bars.replaceChildren();
  const best=Math.min(...errors);
  const methods=['Lab model','Unchanged','28-day trend'];
  methods.forEach((name,i)=>{
   const r=tag(bars,'div',''),line=tag(r,'div','');
   tag(line,'span',name);tag(line,'b',fmt(errors[i]/n/scales[k],k===4||k===5?2:0));
   const bar=tag(r,'meter','');bar.min=0;bar.max=Math.max(1,...errors)/(n*scales[k]);bar.value=errors[i]/(n*scales[k]);bar.setAttribute('aria-label',name+' mean absolute error in '+unit);
   if(errors[i]===best)r.className='best118';
  });
  const leaders=methods.filter((_,i)=>errors[i]===best);
  put('winner118',leaders.length===1?leaders[0]+' had the lowest average error.':leaders.join(' and ')+' tied for lowest error.');
  put('coverage118','Against no change, the Lab won '+wins+', tied '+ties+' and lost '+losses+'. The 80% range covered '+hits+' of '+n+' outcomes.');
  put('why118','The model compared '+f[10]+' prior dates using the previous 7 and 28 days of change. It added the median change from seven non-overlapping matches to the January 1 value. The range uses '+f[11]+' earlier forecast errors.');
  table('matches118',report.neighbors[idx].map(([i,,d])=>[date(first+i*day),date(first+(i+h)*day),change(k,d)+' '+unit]));
  put('first118','The original model allowed overlapping periods. Its estimate for this date was '+value(f[12])+' '+unit+'.');
  table('tests118',report.tests.filter(r=>r[0]===k&&r[1]===h).map(r=>[date(first+r[2]*day),...r.slice(4,7).map(v=>display(k,Math.abs(v-r[3]),true))]));
  const score=scores.get(h),actual=i=>score?.rows.find(r=>r[0]===i);
  const current=actual(idx),state=score?.state;
  const all=[...scores.values()].flatMap(s=>s.rows);
  const strict=all.filter(r=>r[2]<Math.min(r[3],r[4])).length;
  const tied=all.filter(r=>r[2]===Math.min(r[3],r[4])).length;
  put('score118',all.length?'January results · '+all.length+' of 18 scored. The Lab beat both baselines '+strict+' times, tied for best '+tied+' times and trailed at least one baseline '+(all.length-strict-tied)+' times.':'');
  put('actualTitle118',current?'Observed '+value(current[1])+' '+unit:state==='pending'?'Outcome pending':'Awaiting verification');
  const title=state==='pending'?'Scoring opens '+date(readyAt(h))+' at 00:00 UTC.':state==='unavailable'||state==='partial'?'No verified observation for this measure.':'Checking the signed forecast record.';
  if(current){
   const smallest=Math.min(...current.slice(2,5)),closest=methods.filter((_,i)=>current[i+2]===smallest);
   const amounts=current.slice(2,5).map((e,i)=>methods[i]+' '+display(k,e,true));
   put('actual118','Absolute errors in '+unit+' · '+amounts.join(' · ')+'. '+closest.join(' and ')+(closest.length===1?' came closest. ':' tied for closest. ')+(current[5]?'Inside':'Outside')+' the original 80% range.');
  }else put('actual118',title);
  put('dateTitle118',date(t)+', 2027 · '+h+' days from the last observation');
  list.forEach(({v,prior,result},m)=>{
   const i=3*m+j,p=report.forecasts[i],y=actual(i);
   v.textContent=display(m,p[5])+' forecast';
   prior.textContent=display(m,p[4])+' on Jan 1';
   result.textContent=y?display(m,y[1])+' observed':state==='pending'?'Pending':'Unscored';
  });
  put('state118',state==='pending'?'Each forecast stays fixed while we wait for published data.':(score?.rows.length??0)+' of 6 outcomes checked for this date.');
 }
 $('metric118').onchange=()=>{k=Number($('metric118').value);draw()};draw();
 $('verify118').onclick=async()=>{
  if(!client)return;
  $('verify118').disabled=true;put('feedback118','Reading the original date…');
  try{
   const [hs,ps]=await Promise.all([service.holderDay(cutoff),service.providerDay(cutoff,client.agent)]);
   if(!same([...hs,...ps],rows.at(-1)))throw Error();
   put('feedback118','All six January 1 observations matched.');
  }catch{put('feedback118','Could not confirm all six inputs. The forecast remains fixed.')}
  $('verify118').disabled=false;
 };
 let checked=false;
 try{
  const original=await service.verify(saved);checked=true;
  const c=await service.live();
  const [a,b]=await Promise.all([c.predictions(),c.backtest()]);
  if(c.meta.id!==original.id||c.receipt.wire!==saved.wire||!same(a,report.forecasts)||!same(b,report.summary))throw Error();
  client=c;$('verify118').disabled=false;
  put('health','Lab certificate verified');$('signal').className='good';
  put('receipt118','All 18 forecasts match the record certified on '+new Date(original.seen*1000).toUTCString().replace('GMT','UTC')+', before the first target date.');
  await Promise.all(horizons.map(async h=>{
   try{scores.set(h,await service.outcomes(h,c))}
   catch{scores.set(h,{state:'unavailable',rows:[]})}
   draw();
  }));
 }catch{
  put('health',checked?'Live verification unavailable':'Verification failed');
  put('receipt118',checked?'The archived certificate verified. Live checks are unavailable.':'The saved forecast could not be verified. Treat the figures as unverified.');
  for(const h of horizons)scores.set(h,{state:'unavailable',rows:[]});
  draw();
 }
}
