import {journal,START,END,SETTLE,periods,ROOT,ISO,stamp,pad} from '../trial/core.mjs';
import {specialist} from '../specialist/api.mjs';
import {readSpecialist,compare,issues,pairedCSV,checks,risks,calls,questions,evidence,REPORTS5} from '../specialist/pairs.mjs';

const path=ROOT+'/tree/main/governor/specialist';
const official=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const archive=id=>'/#proposal-'+id;
const date=t=>new Date(t*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const when=t=>ISO(t).slice(0,19).replace('T',' ')+' UTC';
const badge=s=>s==='Adopted'?'Support':s==='Rejected'?'Reject':'';
const result=s=>s===1?'Pending':s===2?'Rejected':[3,4,5].includes(s)?'Adopted':'Unknown';

export async function startCompare(doc,win,id,open,open5=specialist){
 doc.title='Governor comparison · SSGI Governance Lab';
 const $=id=>doc.getElementById(id);
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
 const link=(text,url)=>{const n=el('a',text);n.href=url;return n};
 const wrap=doc.querySelector('main');
 wrap.classList.add('trial','pair');
 $('about').replaceWith(link('Reviews','/'));
 wrap.innerHTML=`
  <div class="hero"><div><div class="kicker">SSGI research &nbsp; / &nbsp; Phase 5</div>
  <h1>Governor comparison</h1><p>Two independent reviews of the same proposal, measured against the official NNS decision.</p></div>
  <div class="monitor"><div class="monitorline"><span id="signal"></span><span role="status" id="health">Reading both observers</span>
    <button id="sync" aria-label="Refresh comparisons">↻</button></div><span class="micro" id="last"></span></div></div>
  <div id="error" role="alert" hidden></div>
  <section class="duo" aria-label="Comparison results">
    <article><div class="eyebrow">Phase 4 &nbsp; / &nbsp; Baseline</div><h2>Policy governor</h2>
      <p>73.8K parameters · Classifier and evidence checks</p><div id="left" class="duo-figures"></div></article>
    <article><div class="eyebrow">Phase 5 &nbsp; / &nbsp; Specialist</div><h2>Governance language model</h2>
      <p>134.5M parameters · SmolLM2 with ICP adapter</p><div id="right" class="duo-figures"></div></article>
  </section>
  <div class="pair-mini"><a href="/?impact">Phase 6 · Decision quality →</a><a href="/?trial">Phase 4 trial →</a><a id="reports">Comparison reports ↗</a><a id="protocol">Study rules ↗</a></div>
  <div class="trial-top period"><div><h2 id="scope">Live comparison</h2><p id="scope-dates">Fetching the two journals…</p></div>
    <select id="period" aria-label="Comparison period" disabled><option>Trial to date</option></select></div>
  <div class="trial-stats" id="stats"></div>
  <p id="story" class="trial-note" aria-live="polite"></p>
  <section class="trial-panel" id="live-cases">
    <div class="trial-top"><h2>Trial proposals</h2><button id="csv" disabled>Download period CSV ↓</button></div>
    <p class="trial-note" id="coverageText"></p>
    <div class="case-filters" id="tools" hidden>
      <select aria-label="Filter trial proposals" id="filter"><option value="all">All proposals</option>
       <option value="diff">Different calls</option><option value="direction">Both took a position</option>
       <option value="motion">Governance motions</option><option value="missing">Late or unpaired</option></select><span id="rowCount"></span>
    </div>
    <div id="liveRecords"></div><button id="moreRows" hidden>Show 50 more ↓</button>
  </section>
  <section class="trial-panel" id="examples">
    <div class="trial-top"><h2>Replay examples</h2><span class="demo-flag">Excluded from scores</span></div>
    <p class="trial-note">Older proposals reviewed on SSGI. The first column of recommendations comes from the original archive. Select a row to inspect the evidence.</p>
    <div id="archiveRows"></div>
  </section>
  <section class="trial-panel rules"><h2>What counts as a fair comparison?</h2>
    <p>Both reviews must finish while voting is open, before the known first deadlines and the decision. A missing review is recorded separately. A pending vote has no score. Coverage is the share of timely pairs where that governor took a position.</p>
    <p><strong>NNS agreement</strong> in the top panels uses only decided proposals where both took a position. A dash means there is no qualifying case. Each governor’s own record appears below. Agreement alone cannot prove a decision benefits the network.</p>
    <p id="own"></p><p id="motions"></p>
    <p>The specialist reads up to 100 proposal tokens plus a short evidence summary. Its three generated fields describe risk, a check and a stance. Safeguards can require abstention. The questions and evidence explanations in this view are fixed text linked to those fields.</p>
    <p>SSGI operates both upgradeable systems. Neither can vote. The trial ends March 30, 2027 at 06:40 UTC. A final check on April 6 follows unresolved decisions.</p>
    <p id="quality"></p><div class="trial-links"><a id="source">Model and tests ↗</a><a href="/?trial">Full Phase 4 trial →</a><a href="/">Proposal reviews →</a></div>
  </section><footer><div>SSGI Governance Lab · Internet Computer</div><span>Read-only · All times UTC</span></footer>`;
 $('reports').href=REPORTS5;$('source').href=path;
 $('protocol').href=ROOT+'/blob/main/governor/specialist/PROTOCOL.md';
 const param=Number(new URLSearchParams(win.location.search).get('week'));
 let week=Number.isInteger(param)&&param>=1&&param<=13?param:0,limit=50;
 let a,b,view,api,api5,busy=false,history=new Map();
 const expanded=new Set();
 function modelCard(side,x,m){
   const figure=(label,v,hint)=>{const d=el('div');d.append(el('span',label),el('strong',v),el('small',hint));return d};
   $(side).replaceChildren(figure('NNS agreement',x.rate,x.hits+' of '+m.scored+' scored'),
      figure('Coverage',x.coverage,x.directional+' of '+m.paired+' timely'),figure('Abstained',x.abstain,'Timely pairs'));
 }
 function buildTable(box,items,example){
    box.replaceChildren();
    if(!items.length){
      box.append(el('p',example?'Waiting for replay records.':!view.rows.length?'No new proposals in this period yet. The examples below are outside the trial.':'No proposals match this filter.','trial-empty'));
      return;
    }
    const header=el('div',null,'pair-row pair-head');
    for(const name of ['Proposal',example?'Archived call':'Phase 4','Phase 5','NNS vote',''])header.append(el('span',name));
    box.append(header);
    for(const r of items){
      const x=r.a,y=r.b;
      const details=el('details',null,'pair-record'),row=el('summary',null,'pair-row');
      details.open=expanded.has(r.id);details.ontoggle=()=>{if(details.isConnected){if(details.open)expanded.add(r.id);else expanded.delete(r.id)}};
      const title=el('span',null,'pair-title');
      title.append(el('small','#'+r.id+' · '+(example?'Replay':r.label)),el('b',y?.title||'Review pending or unavailable'));
      row.append(title);
      for(const [label,v] of [[example?'Archived':'Phase 4',x?.call],['Phase 5',y?.call],['NNS',r.outcome]]){
        const value=el('span',null,'pair-cell');
        value.append(el('small',label),el('span',v||'—','pill '+(calls.includes(v)?v:badge(v))));
        row.append(value);
      }
      row.append(el('span','⌄','chev'));
      const panel=el('div',null,'pair-detail');
      if(y){
        panel.append(el('div',risks[y.risk]+' · '+checks[y.check],'eyebrow'),el('h3',questions[y.check]),el('p',evidence[y.card]));
        panel.append(el('p','Decoded stance · '+['Yes','No','Wait'][y.stance]+'   /   Recorded · '+y.call+
          (y.call!==calls[y.stance]?' (safeguard applied)':'')+'   /   '+y.tokens+' tokens · '+(y.reviewed-y.started)+'s for inference'));
        panel.append(el('p','Phase 5 · '+when(y.reviewed)+(x?.reviewed?'   /   '+(example?'Archive':'Phase 4')+' · '+when(x.reviewed):''),'micro'));
        if(y.refs.length){
          const refs=el('div','Earlier evidence  ','trial-links');
          for(const ref of y.refs)refs.append(link('#'+ref,official(ref)));
          panel.append(refs);
        }
      }
      if(x?.tally)panel.append(el('p','Voting power · '+BigInt(x.tally.yes).toLocaleString('en-US')+' yes · '+BigInt(x.tally.no).toLocaleString('en-US')+' no'));
      if(x?.execution==='Failed')panel.append(el('p','Adopted, then execution failed.'));
      const links=el('div',null,'trial-links');
      if(x)links.append(link(example?'Archive · '+x.policy+' →':'Phase 4 review →',archive(r.id)));
      links.append(link('NNS proposal ↗',official(r.id)));
      panel.append(links);details.append(row,panel);box.append(details);
    }
 }
 function rows(){
   const f=$('filter').value;
   const items=view.rows.filter(r=>f==='all'||f==='motion'&&r.motion||f==='missing'&&!r.timely||
     f==='diff'&&r.timely&&r.a.call!==r.b.call||f==='direction'&&r.timely&&r.a.call!=='Abstain'&&r.b.call!=='Abstain');
   $('tools').hidden=!view.rows.length;$('moreRows').hidden=items.length<=limit;
   $('rowCount').textContent=items.length+' of '+view.rows.length+' records';
   buildTable($('liveRecords'),items.slice(0,limit),false);
 }
 function render(){
   const h=b.h,t=Math.min(a.clock,h.clock,SETTLE);
   const options=[el('option','Trial to date')];options[0].value='0';
   for(const p of periods){
     const opt=el('option','Week '+p.number+' · '+date(p.start)+' – '+date(p.end));
     opt.value=String(p.number);opt.disabled=p.start>t;options.push(opt);
   }
   if(week&&periods[week-1].start>t)week=0;
   $('period').replaceChildren(...options);$('period').disabled=false;$('period').value=String(week);
   const p=week?periods[week-1]:null,cut=p?Math.min(t,p.end):t;
   view=compare(a,b,cut,week);
   const m=view.total;
   $('scope').textContent=week?'Week '+week+(cut===p.end?' · At close':' · In progress'):t>=END?'Full comparison':'Trial to date';
   $('scope-dates').textContent=date(Math.max(p?.start||START,h.opened))+(date(cut)===date(Math.max(p?.start||START,h.opened))?'':' – '+date(cut))+' · '+m.observed+' observed · '+m.excluded+' late or unclear';
   modelCard('left',m.first,m);modelCard('right',m.second,m);
   const fields=[['Timely pairs',m.paired,'Both reviewed'],['Same call',m.same,m.bothAbstain+' shared abstentions'],
    ['Different calls',m.different,m.opposite+' opposite directions'],['Pending NNS',m.pending,'Among timely pairs'],
    ['Scored',m.scored,'Both took a side']];
   $('stats').replaceChildren(...fields.map(([k,n,s])=>{const d=el('div');d.append(el('span',k),el('strong',n),el('small',s));return d}));
   $('story').textContent=m.scored?'Always supporting the same '+m.scored+' proposals would match '+m.baselineRate+' of NNS decisions.':
     'Agreement will appear when both governors take a position in time and the NNS settles the vote.';
   $('coverageText').textContent=m.only4+' Phase 4 only · '+m.only5+' Phase 5 only · '+view.motions.paired+' timely governance motions';
   $('csv').disabled=false;rows();
   const past=b.examples.map(y=>{const x=history.get(y.id);return {id:y.id,b:y,a:x&&{...x.advice,reviewed:Number(x.reviewed),policy:x.policy},
       outcome:x?result(x.status):'Unavailable'}});
   buildTable($('archiveRows'),past,true);
   const own=x=>x.ownHits+' of '+x.own+' ('+x.ownRate+')';
   $('own').textContent='Each governor’s own decided calls within timely pairs · Phase 4 '+own(m.first)+' · Phase 5 '+own(m.second)+'.';
   $('motions').textContent='Governance motions · '+view.motions.same+' identical calls · '+view.motions.different+' differences · '+view.motions.scored+' jointly scored.';
   $('quality').textContent='Phase 5 began '+when(h.opened)+' · '+h.scans+' scans · '+h.gaps+' gaps over 10 minutes · '+h.waiting+' in queue · '+h.missed+' missed · '+h.failures+' inference errors. Only observed cases are counted.';
   const notes=issues(a,b);
   $('health').textContent=notes.length?'Check data quality':t>=END?'Review period closed':'Both observers online';
   $('signal').className=notes.length?'':'good';
   $('error').hidden=!notes.length;$('error').textContent=notes.join(' ');
   $('last').textContent='Last scans · '+stamp(a.health.lastSuccess).slice(11,16)+' / '+stamp(h.lastScan).slice(11,16)+' UTC';
 }
 async function refresh(){
   if(busy)return;busy=true;$('sync').disabled=true;
   try{
    [api,api5]=await Promise.all([api||open(),api5||open5()]);
    const [x,y]=await Promise.all([journal(api),readSpecialist(api5)]);
    await Promise.all(y.examples.map(async row=>{
       try{const r=await api.review(row.id);if(r)history.set(row.id,r);else history.delete(row.id)}catch{history.delete(row.id)}
    }));
    a=x;b=y;render();
   }catch(err){
    api=api5=null;$('health').textContent='Comparison delayed';$('signal').className='';
    $('error').hidden=false;$('error').textContent='Could not verify both journals. '+(view?'Showing the previous read.':'Please retry.');
    console.warn('Comparison read failed',err);
   }finally{busy=false;$('sync').disabled=false}
 }
 $('period').onchange=()=>{week=Number($('period').value);$('filter').value='all';limit=50;
   win.history.replaceState(null,'','/?compare'+(week?'&week='+week:''));render()};
 $('filter').onchange=()=>{limit=50;rows()};
 $('moreRows').onclick=()=>{limit+=50;rows()};
 $('csv').onclick=()=>{
   const u=win.URL.createObjectURL(new win.Blob([pairedCSV(view.rows)],{type:'text/csv;charset=utf-8'}));
   const a=link('Download CSV',u);a.download='governors-'+(week?'week-'+pad(week):'cumulative')+'.csv';a.click();
   win.setTimeout(()=>win.URL.revokeObjectURL(u),1000);
 };
 $('sync').onclick=refresh;
 win.setInterval(()=>{if(!doc.hidden)refresh()},180000);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)refresh()});
 return refresh();
}
