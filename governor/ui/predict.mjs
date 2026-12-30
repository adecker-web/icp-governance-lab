import {ROOT,END,stamp,DAY} from '../trial/core.mjs';
import {collect,evaluate,params,pct,economic,changes,horizons,cohort,groups,scoreLabel,CLOSE} from '../predict/score.mjs';
const repo=ROOT+'/tree/main/governor/predict',file=ROOT+'/blob/main/governor/predict/';
const nns=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const fmt=(x,digits=0)=>Number(x).toLocaleString('en-US',{maximumFractionDigits:digits});
const when=x=>Number(x)?stamp(Number(x)):'Unavailable';
const bp=x=>Number(x)>10000?'Unknown':fmt(Number(x)/100,2)+'%';
const checks=['Health','Recovery','Voting power','Cost','Control','Scope'];
const topics=['Release','Installation','Governance','Funding','Infrastructure','Other'];
export async function startPredict(doc,win,_id,_open,load=collect,seed=OPEN9){
 const $=id=>doc.getElementById(id),main=doc.querySelector('main');
 const e=(tag,str,kind)=>{const z=doc.createElement(tag);if(str!==null)z.textContent=str;if(kind)z.className=kind;return z};
 const a=(str,url)=>{const z=e('a',str);z.href=url;return z};
 const chip=v=>e('strong',v,'hbadge '+(v==='Support'?'positive':v==='Reject'?'negative':''));
 doc.title='Predictive governor · SSGI Governance Lab';
 $('about').replaceWith(a('Reviews','/'));main.classList.add('trial','hybrid','predict');
 main.innerHTML=[
 '<div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 9</div>',
 '<h1>Predictive governor</h1><p>Can we anticipate a failed upgrade or a rollback before the NNS decides?</p></div>',
 '<div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Verifying the observer</span>',
 '<button id="sync" aria-label="Refresh predictions">↻</button></div><span class="micro" id="last">Checking IC certificates</span></div></div>',
 '<div id="error" role="alert" hidden></div><div class="track"><div class="trial-top"><strong>Live trial</strong>',
 '<span id="next">Dec 30, 2026 – Mar 30, 2027</span></div><div class="impact-totals" id="counts">Reading the public journal…</div>',
 '<div id="takeaway" aria-live="polite">Recommendations only. This observer cannot vote.</div></div>',
 '<div class="pair-mini"><a href="#forecast9">Review a forecast ↓</a><a href="#bench9">Accuracy ↓</a><a href="#econ9">Network economics ↓</a>',
 '<a id="reports9">Weekly reports ↗</a><a id="rules9">Study design ↗</a><a href="/?evidence">Phase 10 comparison →</a><a href="/?hybrid">Phase 8 →</a></div>',
 '<section id="forecast9" class="trial-panel"><div class="trial-top"><div class="kicker">Forecast record</div><div class="htabs">',
 '<button id="live9" aria-pressed="false">Live</button><button id="demo9" aria-pressed="true">Replays</button></div></div>',
 '<div class="trial-top hchoose"><div class="explore"><button id="prev9" aria-label="Previous forecast">←</button>',
 '<select id="choose9" aria-label="Choose forecast"></select><button id="next9" aria-label="Next forecast">→</button></div>',
 '<span class="demo-flag" id="flag9">Historical replay · Excluded from trial</span></div><div id="case9" aria-live="polite"></div>',
 '<div class="trial-top hcounter"><span id="proof9">Verifying archived examples…</span><button id="save9" disabled>Download evidence ↓</button></div></section>',
 '<section id="bench9" class="trial-panel"><div class="trial-top"><div class="kicker">Seven-day forecast accuracy</div>',
 '<div class="htabs"><button id="now9">Live</button><button id="past9">Historical test</button></div></div>',
 '<h2 id="scoretitle9"></h2><p id="note9"></p><div class="trial-scroll" id="results9"></div>',
 '<p class="hnote">A Brier score is the average squared error of a probability forecast. Lower is better. The baseline assigns every eligible case the pooled historical rate. The two outcomes have different denominators.</p>',
 '<details><summary>How to interpret these forecasts</summary><p>The execution model learns from action type, summary length, recent failures and registry conflicts. The reversal model groups forward steps by release pair and time since the prior stage. Each estimate is pulled toward the overall rate to limit the influence of small groups.</p>',
 '<p>An execution failure is conditional on adoption. A reversal requires an executed reduction for the same ordered version pair. Rejected proposals have no observed execution. Several stages can share one incident.</p>',
 '<p>The earlier test fit used 2,999 terminal actions. The deployed fit uses 4,140 with seven days of follow-up, including just 16 failures. Neither the training examples nor the opening replays count toward live results.</p></details>',
 '<div class="pair-mini"><a id="data9">Historical data ↗</a><a id="fit9">Model results ↗</a><a id="receipts9">Opening receipts ↗</a></div></section>',
 '<section class="trial-panel"><div class="kicker">Live follow-up</div><h2>What happened after execution?</h2><div class="trial-scroll" id="follow9"></div>',
 '<p id="comp9" class="hnote"></p><p class="hnote">Only completed observation windows with timely forecasts count. A reversal may be a prudent recovery. It cannot establish that deployment was a mistake.</p></section>',
 '<section class="trial-panel" id="econ9"><div class="trial-top"><div class="kicker">Network economics</div><span class="hnote" id="asof9"></span></div>',
 '<h2>Stake, supply and voting rewards</h2><div id="econvalues9" class="hsim"></div><p class="hnote" id="econbase9"></p>',
 '<div class="trial-scroll" id="delta9"></div><p>Daily readings track the network as a whole. They cannot attribute a change in supply or participation to one proposal.</p>',
 '<div class="pair-mini"><a href="/?hybrid#economy8">Explore staking assumptions →</a></div></section>',
 '<footer><span>SSGI Governance Lab · Independent research · No voting authority</span><div class="footlinks"><a href="/?trial">90-day trial</a><a href="/?impact">Decision quality</a><a href="/?rapid">Phase 7</a><a href="/?hybrid">Phase 8</a><a id="code9">Source code ↗</a></div></footer>'
 ].join('');
 for(const [id,path] of [['rules9','PROTOCOL.md'],['data9','frame.csv'],['fit9','model.json'],['receipts9','reports/opening.json']])$(id).href=file+path;
 $('reports9').href=repo+'/reports';$('code9').href=repo;
 const table=(head,rows)=>{
   const q=e('table',null,'pgrid'),line=(vals,tag)=>{const tr=e('tr',null);for(const text of vals)tr.append(e(tag,text));q.append(tr)};
   line(head,'th');for(const row of rows)line(row,'td');return q;
 };
 const card=(name,value,hint)=>{
   const z=e('div',null);z.append(e('small',name),typeof value==='string'?e('b',value):value,e('small',hint));return z;
 };
 let data=null,report=seed.report,records=seed.items,demo=true,chosen=false,id='144973',busy=false,past=true,fixed=false;
 function benchmark(){
   const v=params.validation,t=report.totals,sets=past?[v.failure,v.rollback]:[t.failure,t.reversal];
   $('past9').setAttribute('aria-pressed',String(past));$('now9').setAttribute('aria-pressed',String(!past));
   $('scoretitle9').textContent=past?'The simple baseline did slightly better':'How do live forecasts compare?';
   $('note9').textContent=past?'We trained on earlier proposals and tested on later ones. Only three executions failed in the test. Two rollout stages were reversed by a single proposal.':
     t.failure.n||t.reversal.n?'The scores compare the same mature cases. Early differences can change substantially.':'No mature, verified cases yet. The first results require seven full days of follow-up.';
   $('results9').replaceChildren(table(['Outcome','Cases','Events','Model','Baseline'],sets.map((r,i)=>
     [i?'Rollout reversed':'Execution failed',fmt(r.n),fmt(r.events),scoreLabel(r.brier),scoreLabel(r.baseline)])));
 }
 $('past9').onclick=()=>{fixed=true;past=true;benchmark()};
 $('now9').onclick=()=>{fixed=true;past=false;benchmark()};
 function follow(){
   const t=report.totals;
   $('follow9').replaceChildren(table(['Window','Mature stages','Reversed stages','Reversals','Release pairs'],
     t.follow.map(v=>[v.days+' days',v.n,v.reversed,v.distinctEvents,v.distinctPairs])));
   $('comp9').textContent=t.paired+' timely forecast and critic pairs · '+t.supported+' support · '+t.rejected+' reject · '+t.abstained+' abstain · '+t.agreement+' agreements and '+t.disagreement+' disagreements with the NNS. '+t.unverified+' decisions lacked a timely forecast.';
 }
 function economics(){
   const h=data?.h,b=h?.budget,s=economic(b);
   if(!s){$('econbase9').textContent='Waiting for verified network readings.';return}
   $('asof9').textContent='Read '+when(s.at);
   $('econvalues9').replaceChildren(card('Ledger supply',fmt(s.supply),'ICP outstanding'),
      card('Locked share',fmt(s.share,2)+'%',fmt(s.locked)+' ICP locked'),
      card('Available pool',s.pool===null?'Unknown':fmt(s.pool,2),'ICP-equivalent per round'),
      card('Distributed',s.daily===null?'Unknown':fmt(s.daily,2),'Maturity per round'));
   $('econbase9').textContent=fmt(s.staked)+' staked ICP · '+fmt(s.maturity)+' ICP-equivalent in accrued maturity. Last reward event '+when(b.event)+'. Distribution and minting are distinct.';
   const base=h.daily[0];
   $('delta9').replaceChildren(table(['Since first reading','Supply Δ (ICP)','Locked share Δ (pp)','Maturity per round Δ'],
     horizons.map(d=>{const z=changes(base,h.daily,d,Number(h.clock)+1);
       return [d+' days',...(!z?['Pending','Pending','Pending']:[fmt(z.supply,2),fmt(z.share,3),z.daily===null?'Unknown':fmt(z.daily,2)])]})));
 }
 const choices=()=>report.rows.filter(x=>x.example===demo);
 function draw(){
    const z=$('case9'),r=choices().find(x=>x.id===id);
    z.replaceChildren();$('save9').disabled=!r||!data;
    if(!r){z.append(e('h2','Waiting for a new proposal'),e('p','The observer checks the NNS every 12 seconds during enrollment. Historical examples are available in Replays.'));return}
    const x=records.find(y=>String(y.id)===id),s=x.score;
    const title=e('h2',null);title.append(a('#'+id+' · '+(x.title||x.action),nns(id)));z.append(title);
    const grid=e('div',null,'pmetrics');
    grid.append(card('Failure if adopted',pct(r.chance),'Within 7 days of adoption'),
      card('Reversal if executed',pct(r.roll),r.roll?cohort[r.cohort]+' · 7 days':'Only forward engine steps'),
      card('Final recommendation',chip(r.call),demo?'Historical example':r.criticTiming));
    z.append(grid);
    const result=e('div',null,'poutcome'),v=r.watch[0];
    result.append(e('strong','NNS · '+r.outcome));
    if(v.ref){
      result.classList.add('pincident');
      result.append(e('span','Reversed '+v.hours+' hours later by '),a('#'+v.ref,nns(v.ref)));
    }else if(demo&&id==='144987')result.append(e('span','Rolled the fleet back from 40% to 0%.'),a('Inspect #144973',nns(144973)));
    else result.append(e('span',demo?'Recorded after the fact':r.timing+' · '+v.state));
    z.append(result);
    if(demo&&id==='144973'){
      const line=e('div',null,'psequence');
      for(const [text,caption] of [['20%','Before #144973'],['40%','After #144973'],['0%','After #144987']]){
        const p=e('div',null);p.append(e('small',caption),e('b',text));line.append(p)
      }
      z.append(line,e('p','The critic supported this rollout. The low estimate missed a reversal. A successful execution alone could not have revealed it.','hnote'));
    }
    const notes=e('div',null,'hfacts');
    const add=(label,value)=>notes.append(e('b',label),e('p',value));
    add('Initial review',r.control+' under the policy. '+x.reason+' The risk check returned '+r.advice+'.');
    add('Language critic',r.reviewed?r.critic+' · '+topics[s.risk]+' / '+checks[s.check]+'. '+x.evidence:'Awaiting the separate review.');
    add('Final call',x.explanation);
    if(x.engine)add('Release history',bp(x.prior.pair.bp)+' on the prior pair, '+bp(x.requested.bp)+' requested. '+x.historyCount+' earlier actions involving the target version.'+(Number(x.incident)?' Inspect #'+x.incident+'.':''));
    if(!demo&&r.roll)add('Follow-up',r.watch.map((j,k)=>horizons[k]+' days · '+j.state+(j.ref?' #'+j.ref:'')).join(' / '));
    z.append(notes);
    const more=e('details',null);more.append(e('summary','Inspect inputs, verification and network changes'),e('p',x.facts),e('p',x.request),e('p',x.prompt),
      e('p','Risk group · '+groups[r.group]+'. Prior failure in 30 days · '+(Number(x.recentFailure)?when(x.recentFailure):'none recorded')+'. '+(demo?'Historical test fit.':'Live fit.')));
    if(r.reviewed)more.append(e('p','Critic stance margin '+s.margin+' · '+s.tokens+' tokens · '+fmt(s.instructions)+' instructions. Support requires a margin of 20 or more plus zero risk and check codes.'));
    const links=e('div',null,'pair-mini');
    for(const ref of x.refs)links.append(a('#'+ref,nns(ref)));
    if(Number(x.incident))links.append(a('Incident #'+x.incident,nns(x.incident)));
    if(/^https:\/\/(github\.com|docs\.internetcomputer\.org)\//.test(x.source))links.append(a('Policy source ↗',x.source));
    more.append(links);
    const times=e('div',null,'htimes');
    for(const [l,t] of [['Filed',r.filed],['Forecast receipt',r.early],['Critic receipt',r.slow],['First seen',r.seen],['Deadline',r.deadline],['Decision',r.decided]]){
      const item=e('div',null);item.append(e('small',l),e('span',when(t)));times.append(item)
    }
    more.append(times);
    if(!demo&&Number(x.budget.at))more.append(e('p','Network changes from this review’s economic reading, unrelated causes included.'),table(['Window','Supply Δ','Locked share Δ'],r.economy.map((v,k)=>[horizons[k]+' days',v?fmt(v.supply)+' ICP':'Pending',v?fmt(v.share,3)+' pp':'Pending'])));
    z.append(more);
 }
 function select(){
   const rows=choices(),picker=$('choose9'),count=report.totals.seen;
   $('demo9').setAttribute('aria-pressed',String(demo));$('live9').setAttribute('aria-pressed',String(!demo));$('flag9').hidden=!demo;
   $('live9').textContent='Live ('+count+')';$('demo9').textContent='Replays ('+(report.rows.length-count)+')';
   picker.replaceChildren();
   for(const r of rows){const o=e('option','#'+r.id+' · '+r.call);o.value=r.id;picker.append(o)}
   if(!rows.some(x=>x.id===id))id=rows[0]?.id;
   picker.value=id||'';
   for(const name of ['next9','prev9','choose9'])$(name).disabled=rows.length<2;
   draw();
 }
 function move(step){const rows=choices();if(!rows.length)return;chosen=true;id=rows[(rows.findIndex(x=>x.id===id)+step+rows.length)%rows.length].id;select()}
 $('next9').onclick=()=>move(1);$('prev9').onclick=()=>move(-1);
 $('choose9').onchange=()=>{chosen=true;id=$('choose9').value;draw()};
 $('demo9').onclick=()=>{chosen=true;demo=true;id='144973';select()};
 $('live9').onclick=()=>{chosen=true;demo=false;id=null;select()};
 $('save9').onclick=()=>{
   const x=records.find(v=>String(v.id)===id);if(!x||!data)return;
   const json=JSON.stringify({record:x,result:choices().find(r=>r.id===id),fit:data.h.fit,alerts:data.h.alerts},(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2);
   const url=win.URL.createObjectURL(new win.Blob([json],{type:'application/json'})),el=a('Evidence',url);
   el.download='forecast-'+id+'.json';el.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000)
 };
 select();benchmark();follow();economics();
 async function refresh(){
   if(busy)return;busy=true;$('sync').disabled=true;
   try{
     const current=await load(),next=await evaluate(current),h=current.h,t=next.totals;
     data=current;records=current.items;report=next;
     $('health').textContent=next.issues.length?'Check coverage':Number(h.clock)<END?'Monitoring NNS':Number(h.clock)<CLOSE?'Following outcomes':'Study closed';
     $('last').textContent=fmt(h.scans)+' scans · '+when(h.lastScan);
     $('signal').className=next.issues.length?'warn':'live';
     $('error').hidden=!next.issues.length;$('error').textContent=next.issues.join(' ');
     $('counts').replaceChildren();
     for(const [v,l] of [[t.seen,'Proposals seen'],[t.pending,'Open decisions'],[t.timely,'Timely forecasts'],[t.paired,'Paired reviews'],[t.changed,'Critic changes']]){
       const cell=e('div',null);cell.append(e('strong',fmt(v)),e('span',l));$('counts').append(cell)
     }
     $('takeaway').textContent=(t.seen?t.failure.n+' mature failure forecasts · '+t.reversal.n+' mature reversal forecasts. ':'Waiting for the first new proposal. ')+'Only receipts recorded before the decision and deadline count. No voting authority.';
     const examples=next.rows.filter(x=>x.example);
     $('proof9').textContent=examples.reduce((k,x)=>k+Number(!!x.early)+Number(!!x.slow),0)+' of '+examples.length*2+' replay receipts verified · '+h.history+' recent release references';
     if(!chosen&&t.seen)demo=false;
     if(!fixed&&t.failure.n)past=false;
     select();benchmark();follow();economics();
   }catch{
     $('health').textContent='Verification unavailable';$('error').hidden=false;
     $('error').textContent='The live record could not be verified. Previous readings may be stale. Check the weekly reports or retry.';
     $('signal').className='warn';$('save9').disabled=true;
   }finally{busy=false;$('sync').disabled=false}
 }
 $('sync').onclick=refresh;win.setInterval(()=>{if(!doc.hidden)refresh()},60000);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)refresh()});
 return refresh();
}
