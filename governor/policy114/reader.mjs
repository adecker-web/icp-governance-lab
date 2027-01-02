// Handwritten economic and policy vocabulary. Each distinct family can contribute
// at most once per sentence. The weight is chosen from training folds only.
const lex=[
 ['cost|expense|expenditure|bill|budget|pay|paid|spend|savings?|funding|revenue|grant|price|income|charge|profit|finance|surplus|capital|value|break-even|cash flow|discount|shortfall',
  'issuance|issuing|reward|token|mint|burn|dilut|inflation|fee|holding|supply|cycles|demand|treasury|maturity|balance|transfer|remuneration|liquidity'],
 ['technical|hardware|load|adapter|capacity|latency|performance|memory|backups?|restore|recovery|compatib|decode|replica|version|parameter|upgrade|install|schema|build|binary|configuration',
  'staging|rollback|rolled back|rehears|rollout|migrat|deployment|test|implementation|feasib|format|dependenc|operations?|operational|workload|update|software|throughput'],
 ['owner|owns?|employer|bid|sponsor|insider|interest|affiliate|self-dealing|control|conflict|recus|privileg|incentive|preferential|financial stake|related part|benefit.*directly',
  'small|incumbent|tiny|exclude|unfair|crowd out|burden|disadvantage|lose access|left out|shut out|parent company|disproportion|concentrat|favor|downside|displac'],
 ['law|legal|counsel|statut|court|regulat|compliance|jurisdiction|licen[cs]|contractual|charter|permi[t]|eligib|solicitation|legislat|prohibit',
  'resident|country|cross-border|clearance|authorization|obligation|supervisory|local rules|privacy|permission|authorization|restrictions?|authorit'],
 ['instead|compare|comparison|contrast|alternative|preferable|other ways|other application|which other|competing|opportunity cost|give up|trade-off|choice|versus|delay.*other',
  'option|pilot|fallback|another|second path|opt-in|trial|if .*fail|unchanged|doing nothing|or retain|rather than|substitute'],
 ['accessib|public|accountab|trust|transparen|community|clarity|confusion|informed|understand|documentation|explain|risk notice|oversight|responsibilit|clear notice',
  'resilien|independen|decentraliz|continuity|ecosystem|outage|integrity|protect|empower|reliab|open access|open infrastructure|everyone|available to all|usable']
].map(row=>row.map(p=>new RegExp('\\b(?:'+p+')','i')));
export const tags=text=>lex.map(row=>row.filter(f=>f.test(text)).length);
export const width=150;
export function valid(x){
 if(!Array.isArray(x)||x.length!==width||x.some((n,j)=>!Number.isSafeInteger(n)||n<0||n>(j<144?2048:2)))throw Error('Invalid policy vector');
}
export function fit(rows){
 if(rows.length!==120)throw Error('Need six groups of twenty examples');
 rows.forEach(valid);
 return Array.from({length:6},(_,a)=>Array.from({length:width},(_,j)=>
  rows.slice(a*20,(a+1)*20).reduce((n,r)=>n+r[j],0)));
}
export function distances(model,x,scale){
 valid(x);
 return model.map(c=>c.reduce((d,u,j)=>d+((u-20*x[j])*(j<144?1:scale))**2,0));
}
export function select(ds){return ds.indexOf(Math.min(...ds))}
export function tune(rows,m){
 const grid=[0,40,80,120,160,240,320,480];
 const folds=grid.map(scale=>{
  let hits=0;
  rows.forEach((x,i)=>{
   const y=Math.floor(i/20);
   // Removing x changes its own class distance by (20/19)^2.
   const ds=distances(m,x,scale).map((d,k)=>d*(k===y?400:361));
   if(!ds.every(Number.isSafeInteger))throw Error('Numeric overflow');
   hits+=+(select(ds)===y);
  });
  return {scale,hits};
 });
 return {folds,scale:folds.reduce((a,b)=>a.hits>=b.hits?a:b).scale};
}
