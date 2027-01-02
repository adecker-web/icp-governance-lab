import {replay,verify,live} from '../ensemble120/api.mjs';
import {outcomes} from '../ensemble120/score.mjs';
import {methods,conditions,comparisons,reportFor} from '../ensemble120/model.mjs';
import {names,scales,units,first,horizons,day,cutoff} from '../prediction118/model.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import data from '../ensemble120/results.json' with {type:'json'};
import saved from '../ensemble120/opening.json' with {type:'json'};
const link='https://github.com/adecker-web/icp-governance-lab/tree/main/governor/ensemble120';
const short=['Locked ICP','Dissolved ICP','Unstaked maturity','Staked maturity','Active providers','Daily base rewards'];
const fmt=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const val=(k,v)=>fmt(v/scales[k],k===4?0:k===5?4:2);
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const overall=reportFor(data);
export async function startEnsemble120(doc,win,_id,_connect,service={replay,verify,live,outcomes,saved}){
 const $=id=>doc.getElementById(id),put=(id,v)=>$(id).textContent=v;
 const tag=(p,t,s)=>{const el=doc.createElement(t);el.textContent=s;p.append(el);return el};
 const home=doc.createElement('a');home.href='/';home.textContent='Reviews';$('about').replaceWith(home);
 const main=doc.querySelector('main');
 doc.title='Ensemble forecasts · SSGI Governance Lab';
 main.classList.add('p47','p118','p119','p120');
 main.innerHTML=`<div class="hero"><div><div class="kicker">SSGI Training Lab &nbsp; / &nbsp; Phase 120</div>
 <h1>Can five forecasts beat one?</h1>
 <p>The blend beat Phase 118 in 10 of 18 historical comparisons. A simple median beat the blend in 10. January is the next test.</p></div>
 <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Checking the evidence</span></div><small>Research only · No voting authority</small></div></div>
 <section class="box47">
 <div class="pick118"><label>Measure<select id="metric120" class="metric119"></select></label>
 <div><div class="label118">Forecast date · January 2027 UTC</div><div id="dates118" role="group" aria-label="January forecast date"></div></div></div>
 <div class="feature119"><div><div class="kicker" id="caption120"></div><h2 id="prediction120" aria-live="polite"></h2><div id="unit120"></div>
 <div id="range120"></div><p id="match120"></p>
 <div class="compare119"><div>Phase 118<b id="prior120"></b></div><div>Phase 119<b id="selector120"></b></div></div>
 <p id="change120"></p></div>
 <div class="reason119"><div class="kicker" id="pattern120"></div><h3 id="lead120"></h3>
 <p id="why120"></p><div id="control120"></div><p id="caution120"></p></div></div>
 <div class="actual118"><b id="status120"></b> <span id="outcome120" role="status"></span></div>
 <div class="methods119"><h3>How much did each method contribute?</h3>
 <p>Each bar shows a share of the forecast. The weights reflect earlier prediction errors. They are not probabilities of being correct.</p>
 <div id="rank119"></div></div>
 <details><summary>Inspect the training periods and calculation</summary>
 <p>Each method starts with 16 points. For each completed period, a method earns two points for each rival it beat on absolute error and one per tie. A matching pattern doubles the points. Divide each method’s points by the total to get its share.</p>
 <p>We use up to 12 non-overlapping periods and wait two days after each target. The pattern comes from the last four weekly changes. At least three increases including the last means rising. The reverse means falling. All zeros means flat. Everything else is mixed.</p>
 <table id="pool120"><thead><tr><th>Period</th><th>Pattern</th><th>Weight</th><th>Observed</th></tr></thead><tbody></tbody></table></details></section>
 <section class="box47"><div class="kicker">Historical replay &nbsp; / &nbsp; July 2026 to January 2027</div>
 <h2>How often did the blend help?</h2>
 <label>Compare Phase 120 with<select id="controlPick120" class="metric119"></select></label>
 <div id="tally120" class="tallies119"></div>
 <p id="paired120"></p><p id="selected120"></p>
 <details><summary>Compare all 18 historical results</summary>
 <p>Mean absolute error in each measure’s own units. Lower values are better. Each row uses 24, 12 or 6 tests for the 7, 14 or 28 day horizon.</p>
 <table id="all120"><thead><tr><th>Measure</th><th>Days</th><th id="col120"></th><th>Phase 120</th></tr></thead><tbody></tbody></table></details>
 <p id="coverage120"></p></section>
 <section class="box47"><div class="kicker">January comparison</div><h2 id="compare120"></h2>
 <p>Each phase used January 1 observations. Estimates were recorded separately before their targets.</p>
 <div id="table119"></div><p id="total120"></p></section>
 <section class="box47"><div class="kicker">Training and evidence</div><h2>What changed in Phase 120?</h2>
 <p>The Lab fitted forecast weights separately for six measures and three horizons. The language model and the original 90-day reviewer stayed fixed. All five methods share observations and may make the same mistake.</p>
 <p>Ranges use earlier forecast errors. They have no guaranteed future coverage. Active providers earned positive base rewards on that date. Balances cannot establish who sold ICP or how holders would respond to ending staking.</p>
 <p id="proof120"></p><div class="links118"><a href="/?prediction118">Phase 118 →</a><a href="/?adaptive119">Phase 119 →</a><a href="/?trial">90-day trial →</a><a id="methodLink120">Method and tests ↗︎</a><a id="csv120">Forecast CSV ↗︎</a><a id="host120">Training Lab ↗︎</a></div></section>`;
 const receipt=service.saved;
 $('methodLink120').href=link;$('csv120').href=link+'/forecasts.csv';
 if(receipt)$('host120').href='https://dashboard.internetcomputer.org/canister/'+receipt.id;
 else for(const id of ['methodLink120','csv120','host120'])$(id).hidden=true;
 const table=(id,values)=>{
  const body=$(id).querySelector('tbody');body.replaceChildren();
  for(const row of values){const line=tag(body,'tr','');for(const v of row)tag(line,'td',v)}
 };
 const scores=new Map();
 let k=0,j=0,c=1;
 names.forEach((title,i)=>{tag($('metric120'),'option',title).value=i});
 comparisons.slice(1).forEach((title,i)=>{tag($('controlPick120'),'option',title).value=i+1});
 const dateBtns=horizons.map((h,i)=>{
  const b=tag($('dates118'),'button',date(cutoff+h*day));tag(b,'small',h+' days');
  b.onclick=()=>{j=i;draw()};return b;
 });
 function draw(){
  const idx=3*k+j,f=data.forecasts[idx],h=f[1],value=f[10],total=f[23];
  const s=data.summary[idx],n=s[2],details=data.details[idx],unit=units[k],num=v=>val(k,v);
  const high=Math.max(...f.slice(18,23)),leaders=details.filter(d=>d[2]===high);
  dateBtns.forEach((b,p)=>b.setAttribute('aria-pressed',String(j===p)));
  put('caption120',date(f[3])+' · '+short[k]);
  put('prediction120',num(value));put('unit120',unit);
  put('range120','80% range · '+num(f[8])+' to '+num(f[9]));
  put('match120','Based on '+f[7]+' earlier forecast errors.');
  put('prior120',num(f[11]));put('selector120',num(f[12]));
  put('change120','January 1 observation · '+num(f[15])+' '+unit);
  put('pattern120',conditions[f[4]]+' pattern · '+h+' days');
  put('lead120',fmt(high*100/total,1)+'% · '+(leaders.length===1?methods[leaders[0][0]]:'Shared lead'));
  put('why120',leaders.length===1?'This method earned the largest share of the blend. All five contributed.':leaders.length+' methods had equal top weights. All five contributed.');
  put('control120','Equal weights give '+num(f[13])+'. The median gives '+num(f[14])+'.');
  put('caution120',f[6]+' of '+f[5]+' periods matched this pattern.'+(f[6]===0?' No comparable period was available.':f[6]<4?' Few comparable periods were available.':''));
  const status=scores.get(h),actual=status?.rows.find(r=>r[0]===idx),comparison=comparisons[c];
  if(actual){
   const a=actual[2],b=actual[2+c];
   put('status120','Observed '+num(actual[1])+' '+unit);
   put('outcome120','Phase 120 error '+num(a)+' · '+comparison+' error '+num(b)+'. '+(a===b?'Tie.':a<b?'Phase 120 came closer.':comparison+' came closer.'));
  }else{
   put('status120',!receipt?'Local preview':status?.state==='pending'?'Outcome pending':'Unscored');
   put('outcome120',!receipt?'Uncertified figures.':status?.state==='pending'?'Scoring opens '+date(readyAt(h))+' at 00:00 UTC.':'A verified outcome is unavailable.');
  }
  const rank=$('rank119');rank.replaceChildren();
  for(const [m,estimate,points] of details){
   const line=tag(rank,'div','');if(points===high)line.className='chosen119';
   const label=tag(line,'div','');tag(label,'b',methods[m]);tag(label,'small',points+' of '+total+' points');
   const score=tag(line,'div',''),bar=tag(score,'meter','');
   bar.min=0;bar.max=1;bar.value=points/total;bar.setAttribute('aria-label',methods[m]+' forecast weight');
   tag(score,'span',fmt(100*points/total,1)+'% weight');
   const prediction=tag(line,'div','');tag(prediction,'b',num(estimate));tag(prediction,'small','Forecast');
  }
  table('pool120',data.evidence[idx].map(([a,b,state,weight,obs])=>[
   date(first+a*day)+' – '+date(first+b*day),conditions[state],weight+'×',num(obs)]));
  const [w,t,l]=overall.paired[c-1],[win,tie,lose]=overall.individual[c-1];
  $('tally120').replaceChildren();
  for(const [a,label] of [[w,'Lower error'],[t,'Same error'],[l,'Higher error']]){
   const block=tag($('tally120'),'div','');tag(block,'b',a);tag(block,'span',label);
  }
  put('paired120','The blend had lower average error than '+comparison+' in '+w+' of 18 comparisons. Across individual forecasts, it won '+win+', tied '+tie+' and lost '+lose+'.');
  put('selected120',short[k]+' at '+h+' days · Across '+n+' tests, the blend averaged '+fmt(s[3]/n/scales[k],2)+' '+unit+' of absolute error versus '+fmt(s[3+c]/n/scales[k],2)+' for '+comparison+'. The range covered '+s[11]+' outcomes.');
  put('col120',comparison);
  table('all120',data.summary.map(r=>[short[r[0]],r[1],fmt(r[3+c]/r[2]/scales[r[0]],2),fmt(r[3]/r[2]/scales[r[0]],2)]));
  put('coverage120','The blend beat both no change and the full trend in '+overall.both+' of 18 comparisons. Its 80% ranges covered '+overall.covered+' of 252 outcomes. Phase 118 remains the reference.');
  put('compare120',date(f[3])+', 2027 · All measures');
  const box=$('table119');box.replaceChildren();
  names.forEach((_,m)=>{
   const row=data.forecasts[3*m+j],item=tag(box,'div','');
   tag(item,'strong',short[m]);tag(item,'span',val(m,row[10])+' · Phase 120');
   tag(item,'b',val(m,row[12])+' · Phase 119');tag(item,'span',val(m,row[11])+' · Phase 118');
  });
  const all=[...scores.values()].flatMap(s=>s.rows),better=all.filter(r=>r[2]<r[2+c]).length,equal=all.filter(r=>r[2]===r[2+c]).length;
  put('total120',all.length?all.length+' outcomes checked · '+better+' lower errors, '+equal+' ties and '+(all.length-better-equal)+' higher errors than '+comparison+'.':'No January outcomes scored here yet.');
 }
 $('metric120').onchange=()=>{k=Number($('metric120').value);draw()};
 $('controlPick120').onchange=()=>{c=Number($('controlPick120').value);draw()};draw();
 let archived=false;
 try{
  if(!receipt){
   await service.replay();put('health','Local replay verified');
   put('proof120','The local model reproduced the test results against the certified Phase 119 record. Phase 120 has not been published or certified.');return;
  }
  const meta=await service.verify(receipt);archived=true;
  const c=await service.live();
  const [a,b]=await Promise.all([c.predictions(),c.backtest()]);
  if(c.meta.id!==meta.id||c.receipt.wire!==receipt.wire||!same(a,data.forecasts)||!same(b,data.summary))throw Error();
  put('health','Lab certificate verified');$('signal').className='good';
  put('proof120','The Lab certified the forecasts on '+new Date(meta.seen*1000).toUTCString().replace('GMT','UTC')+'. This page checks observations on demand from January 10, 17 and 31 UTC. Missing values stay unscored. Reload to check for new data.');
  await Promise.all(horizons.map(async h=>{
   try{scores.set(h,await service.outcomes(h,c))}
   catch{scores.set(h,{state:'unavailable',rows:[]})}
   draw();
  }));
 }catch{
  put('health',archived?'Live verification unavailable':'Verification failed');
  put('proof120',archived?'The saved record verified. Live results are unavailable.':'These local results could not be verified.');
 }
}
