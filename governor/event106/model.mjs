// Basis points. A count is cumulative distinct subnet breadth, never a write count.
export function fit(rows){
 if(!rows.length||rows.length>52)throw Error('Bad history size');
 let max=0,support=0,lead=0;
 for(const r of rows){
  if(r.length!==3||!r.every(Number.isSafeInteger)||r.some(n=>n<0)||r[0]>1000000||
    r[1]>47||r[2]>1||(!r[0]&&r[1]))throw Error('Bad lesson');
  const [children,breadth,active]=r;
  max=Math.max(max,children);
  if(active&&children){support++;lead=Math.max(lead,breadth)}
 }
 return [[max,support,lead,support?Math.max(2,lead+1):48]];
}
export function predict(model,x){
 if(!Array.isArray(x)||x.length!==3||!x.every(Number.isSafeInteger)||x.some(n=>n<0))return [0];
 const [p,children,breadth]=x;
 if(p>10000||children>1000000||breadth>47||(!children&&breadth))return [0];
 const [max,,,cut]=model[0];
 const adjust=k=>Math.floor(10000*p/(p+(10000-p)*2**Math.min(4,k)));
 const used=breadth>=cut?breadth:0;
 return [1,adjust(used),Number(children>max),Number(used>0),2**Math.min(4,used),adjust(breadth)];
}
