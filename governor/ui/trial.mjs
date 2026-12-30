import {START,END,SETTLE,WEEK,DAY,ROOT,REPORTS,closes,stamp,summarize,journal,csv,warnings,totals,pad} from '../trial/core.mjs';

const short=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const format=n=>BigInt(n).toLocaleString('en-US');
const title='AI governor vs. NNS';

export async function startTrial(doc,win,id,open){
  doc.title=title+' · SSGI Governance Lab';
  const $=key=>doc.getElementById(key);
  const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const link=(text,url)=>{const a=el('a',text);a.href=url;return a};
  const main=doc.querySelector('main');
  main.classList.add('trial');
  const reviews=link('Reviews','/');$('about').replaceWith(reviews);
  main.innerHTML=`
    <div class="hero"><div><div class="kicker">Phase 4 &nbsp; / &nbsp; 90-day governance trial</div>
    <h1>AI governor vs. NNS</h1><p>How often do SSGI’s recommendations agree with the official vote?</p></div>
    <div class="monitor"><div class="monitorline"><span id="signal"></span><span id="health" role="status">Connecting to ICP</span>
    <button id="sync" aria-label="Refresh trial">↻</button></div><span id="last" class="micro"></span></div></div>
    <div id="error" role="alert" hidden></div>
    <a class="trial-entry compare-entry" href="/?compare"><span><b>Phase 5</b> Governance language model</span><span>Compare both governors →</span></a>
    <section class="track"><div class="trial-top"><strong id="trial-day">Checking trial status…</strong>
    <span id="next"></span></div><div id="segments" aria-hidden="true"></div>
    <div class="trial-top ends"><span>Dec 30, 2026</span><span>Mar 30, 2027</span></div></section>
    <div class="trial-top period"><div><h2 id="scope">Trial to date</h2><p id="scope-dates"></p></div>
    <select aria-label="Comparison period" id="period"><option value="0">Trial to date</option></select></div>
    <div id="score" class="trial-stats"></div>
    <p class="trial-note" id="story" aria-live="polite">Retrieving first reviews and official outcomes…</p>
    <section class="trial-panel"><div class="trial-top"><h2>Weekly comparisons</h2>
    <a id="ghReports">GitHub reports ↗</a></div><p class="trial-note">The table reflects the latest decisions. Select a closed week to see its original results.</p>
    <div class="trial-scroll"><table><thead><tr><th>Week starting</th><th>Timely</th><th>Abstained</th><th>Pending</th>
    <th>Agreed</th><th>Differed</th><th>Agreement</th><th>Coverage</th></tr></thead><tbody id="weekRows"></tbody></table></div></section>
    <section id="cases" class="trial-panel"><div class="trial-top"><h2>Proposal comparisons</h2><button id="csv" disabled>Download CSV ↓</button></div>
    <div class="case-filters"><select id="filter" aria-label="Filter proposals">
    <option value="all">All observations</option><option value="motion">Governance motions</option>
    <option value="diff">Disagreements</option><option value="open">Pending decisions</option>
    <option value="late">Late or unverifiable</option></select><span id="caseCount"></span></div>
    <p class="trial-note" id="motionStats"></p>
    <div id="records"></div><button id="moreRows" hidden>Show 50 more ↓</button></section>
    <section class="trial-panel rules"><h2>How to read this trial</h2>
    <p>Only new public proposals filed and reviewed in the 90-day window enter this trial. The 208 earlier reviews are excluded. Timely means the first review saw an open proposal before both its known deadline and its decision. Ties, late reviews and missing deadlines are excluded from rates.</p>
    <p><strong>Agreement</strong> counts timely Support or Reject calls with a known decision. <strong>Coverage</strong> shows how often the governor took a position among all timely reviews. Pending includes open abstentions. An em dash marks an unavailable rate. The always-support baseline uses the same decided cases.</p>
    <p>Yes and no are voting power recorded after a decision. Adoption and execution are separate. Agreement alone cannot establish network benefit. The governor has no voting authority. SSGI operates the observer, classifier and dashboard.</p>
    <p>The first 12 weeks run for seven days each. Week 13 lasts six days. The settlement check on April 6 adds no new proposals. Times are UTC.</p>
    <p id="quality"></p><div class="trial-links"><a href="/?impact">Phase 6 · Decision quality →</a><a id="protocol">Trial protocol ↗</a><a id="code">Scoring code ↗</a><a href="/">Review queue →</a></div></section>
    <footer><div>SSGI Governance Lab · Network Nervous System</div><span>Read-only · ICP</span></footer>`;
  $('ghReports').href=REPORTS;
  $('protocol').href=ROOT+'/blob/main/governor/trial/PROTOCOL.md';
  $('code').href=ROOT+'/blob/main/governor/trial/core.mjs';
  const param=Number(new URLSearchParams(win.location.search).get('week'));
  let chosen=Number.isInteger(param)&&param>=1&&param<=13?param:0;
  let data,api,busy=false,visible=[],limit=50;
  const td=(v,cls)=>el('td',v,cls);
  function rows(){
    const pick=$('filter').value;
    const items=visible.filter(r=>pick==='all'||pick==='motion'&&r.motion||pick==='diff'&&r.result==='Disagreed'||
      pick==='open'&&r.onTime&&r.outcome==='Pending'||pick==='late'&&!r.onTime);
    $('caseCount').textContent=items.length+' of '+visible.length+' records';
    $('moreRows').hidden=items.length<=limit;
    const box=$('records');box.replaceChildren();
    if(!items.length){
      box.append(el('p',!visible.length?'No new proposals in this period yet. Earlier reviews are available in the review queue.':'No proposals match this filter.','trial-empty'));
      return;
    }
    const wrap=el('div',null,'trial-scroll'),table=el('table'),head=table.createTHead().insertRow();
    for(const label of ['Proposal','Governor','NNS','Yes power','No power','Execution','Result'])head.append(el('th',label));
    const body=table.createTBody();
    for(const r of items.slice(0,limit)){
      const tr=body.insertRow(),num=td(''),nns=td('');
      num.append(link('#'+r.id,'/#proposal-'+r.id));num.title=stamp(r.reviewed);
      nns.append(link(r.outcome+' ↗','https://dashboard.internetcomputer.org/proposal/'+r.id));
      tr.append(num,td(r.call),nns,td(r.tally?format(r.tally.yes):'—'),td(r.tally?format(r.tally.no):'—'),
        td(r.execution),td(r.result,r.result==='Disagreed'?'differ':''));
    }
    wrap.append(table);box.append(wrap);
  }
  function choose(n){
    chosen=n;limit=50;$('filter').value='all';
    win.history.replaceState(null,'','/?trial'+(chosen?'&week='+chosen:''));
    render();
  }
  function render(){
    const {clock,health}=data,now=Math.min(clock,SETTLE);
    const closed=clock>=END,active=clock>=START&&!closed;
    const all=summarize(data.rows,now);
    const wk=chosen?all.weeks[chosen-1]:null;
    const slice=wk&&wk.end<=now?summarize(data.rows,wk.end):all;
    visible=slice.items.filter(x=>!chosen||x.week===chosen).reverse();
    const m=totals(visible),motions=totals(visible.filter(r=>r.motion));
    const notes=warnings(data);
    $('signal').className=notes.length?'':'good';
    $('health').textContent=notes.length?'Check data quality':'Observer online';
    $('last').textContent='Last scan · '+stamp(health.lastSuccess);
    $('error').hidden=!notes.length;$('error').textContent=notes.join(' ');
    $('trial-day').textContent=active?'Day '+(Math.floor((clock-START)/DAY)+1)+' of 90':
      closed?(clock>=SETTLE?'Trial complete':'Enrollment closed'):'Enrollment scheduled';
    const next=closes.find(t=>t>clock);
    $('next').textContent=clock<START?'Starts '+stamp(START):!next?'Settlement cutoff · '+stamp(SETTLE):
      (next===SETTLE?'Settlement · ':next===END?'Trial closes · ':'Next weekly close · ')+stamp(next);
    $('segments').replaceChildren(...all.weeks.map(w=>el('span',null,w.state==='Closed'?'complete':w.state==='Upcoming'?'future':'active')));
    const options=[el('option',closed?'All 90 days':'Trial to date')];options[0].value='0';
    for(const w of all.weeks){
      const opt=el('option','Week '+w.number+' · '+short(w.start)+' – '+short(w.end));
      opt.value=String(w.number);opt.disabled=w.start>clock&&w.number!==chosen;options.push(opt);
    }
    $('period').replaceChildren(...options);$('period').value=String(chosen);
    $('scope').textContent=wk?'Week '+chosen+' · '+wk.state:closed?'All 90 days':'Trial to date';
    $('scope-dates').textContent=wk?stamp(wk.start)+' – '+stamp(wk.end):
      'Cumulative results · '+m.observed+' observed · '+m.excluded+' late or unverifiable';
    const cells=[['Agreement',m.agreement,m.agreed+' of '+m.scored+' scored'],['Coverage',m.coverage,m.directional+' of '+m.timely+' timely'],
      ['Abstained',m.abstain,m.support+' support · '+m.reject+' reject'],['Pending',m.open,m.adopted+' adopted · '+m.rejected+' rejected'],
      ['Always support',m.alwaysSupport,m.baseline+' of '+m.scored+' scored']];
    $('score').replaceChildren(...cells.map(([label,value,hint])=>{
      const cell=el('div');cell.append(el('span',label),el('strong',value),el('small',hint));return cell;
    }));
    $('story').textContent=(m.scored?m.agreed+' agreements and '+m.disagreed+' disagreements. ':
      'Agreement will appear once a timely Support or Reject recommendation has a decision. ')+
      (wk?m.excluded+' late or unverifiable. ':'')+(m.failed?m.failed+' adopted but failed execution. ':'')+
      (m.unavailable?m.unavailable+' missing voting power.':'');
    const weekRows=[];
    for(const w of all.weeks){
      if(w.start>clock&&w.number!==1&&chosen!==w.number)continue;
      const tr=el('tr',null,chosen===w.number?'selected-week':''),col=td(''),b=el('button','W'+pad(w.number)+' · '+short(w.start));
      b.type='button';b.onclick=()=>{choose(w.number);$('scope').scrollIntoView({block:'start'})};col.append(b,el('small',w.state));
      const a=w.overall;
      tr.append(col,...[a.timely,a.abstain,a.open,a.agreed,a.disagreed,a.agreement,a.coverage].map(v=>td(w.start>clock?'—':v)));
      weekRows.push(tr);
    }
    $('weekRows').replaceChildren(...weekRows);
    $('motionStats').textContent='Governance motions · '+motions.timely+' timely · '+motions.abstain+' abstained · '+motions.scored+' scored';
    $('quality').textContent=health.scans+' scans · '+health.gaps+' gaps over 10 minutes · '+health.longestGap+'s longest interval. Observer '+health.schema+'. Only observed proposals are included.';
    $('csv').disabled=false;rows();
  }
  async function refresh(){
    if(busy)return;busy=true;$('sync').disabled=true;
    try{
      api??=await open();data=await journal(api);render();
    }catch(e){
      api=null;$('signal').className='';$('health').textContent='Update delayed';$('error').hidden=false;
      $('error').textContent='Unable to verify a complete trial snapshot. '+(data?'Displaying the last successful read.':'Please retry.');
      console.warn('Trial read failed',e);
    }finally{busy=false;$('sync').disabled=false}
  }
  $('csv').onclick=()=>{
    const url=win.URL.createObjectURL(new win.Blob([csv(visible)],{type:'text/csv;charset=utf-8'}));
    const anchor=link('Download',url);anchor.download='nns-'+(chosen?'week-'+pad(chosen):'trial')+'.csv';anchor.click();
    win.setTimeout(()=>win.URL.revokeObjectURL(url),1000)
  };
  $('sync').onclick=refresh;
  $('filter').onchange=()=>{limit=50;rows()};
  $('moreRows').onclick=()=>{limit+=50;rows()};
  $('period').onchange=()=>{if(data)choose(Number($('period').value))};
  win.setInterval(()=>{if(!doc.hidden)refresh()},180000);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)refresh()});
  return refresh();
}
