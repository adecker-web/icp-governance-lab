// Keep filing terms, dated observations and subsequent evidence separate.
// The economics reviewer has no authority to issue a vote.
import {bounds,price,summary} from './model.mjs';
export function findings(data){
 const {filings,sns,months,table}=data;
 return filings.map(f=>{
  const item={id:f.id,at:f.at,priorEconomicLabels:f.tags,netBenefit:'unresolved'};
  if(f.kind===1){
   const rows=sns.rows,by=t=>t>0&&t<=f.at;
   return {...item,method:'SNS coverage',filing:'design study',
    dated:{opened:rows.filter(r=>by(r[1])).length,committed:rows.filter(r=>by(r[2])&&r[3]===3).length},
    snapshot:{records:rows.length,unavailable:rows.filter(r=>r[3]===null).length,
     noTerminationDate:rows.filter(r=>r[3]!==null&&!r[2]).length},
    missing:['operating budget','liable projects','behavioral response']};
  }
  if(f.kind===2){
   const d=sns.terms,row=sns.rows.find(v=>v[0]===d.swap);
   if(d.link!==f.link||!row||row[3]!==3||row[1]!==d.start||row[2]<d.start||
     d.success!==d.buyers||d.gross!==d.direct||d.paid+d.fees!==d.gross||d.total!==d.direct+d.fund)
    throw Error('Swap cannot be reconciled');
   const timing=d.start>f.at?'opened after filing':row[2]<=f.at?'ended by filing':'ended after filing';
   return {...item,method:'linked swap',filing:{creationProposal:f.link},
    observed:{timing,start:d.start,end:row[2],contributors:d.buyers,grossE8:d.gross,feeE8:d.fees,netE8:d.paid},
    missing:['participant geography','eligibility evidence','intervention effects and costs']};
  }
  if(f.kind===3){
   const prior=months.filter(m=>m.t+600<f.at),last=prior.at(-1);
   if(!last||table.stamp>=f.at)throw Error('No contemporaneous rate');
   const [nodeMonths,lo,hi]=price(bounds(f.providers,table.rates),f.months,last.x,last.floor);
   return {...item,method:'regional schedule',filing:{months:f.months,nodeMonths,providerCount:f.providers.length},
    dated:{months:prior.length,xdrTenThousandths:[lo,hi]},
    snapshot:{matches:months.flatMap(m=>m.matches).length,afterFiling:months.filter(m=>m.t>f.at).length},
    missing:['actual locations and adjustments','capacity value','alternative costs']};
  }
  return {...item,method:null,missing:['supported research method']};
 });
}
if(import.meta.main){
 const {readFileSync,writeFileSync}=await import('node:fs');
 const data=JSON.parse(readFileSync('evidence115/records.json'));
 const {fields,test,totals}=summary(data);
 writeFileSync('build/115/results.json',JSON.stringify({findings:findings(data),fields,test,totals},null,2)+'\n');
}
