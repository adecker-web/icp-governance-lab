// Each candidate is a policy paired with its number of contradictory answers.
// Queries read one cell. The same cell may be queried more than once.
export function planner(branches){
 if(branches!==1&&branches!==2)throw Error('Choose one or two rows');
 const rows=[1,2,3,4,5,6];
 const codes=branches===1?rows:rows.flatMap(a=>rows.map(b=>a+8*b));
 const start=codes.map(code=>[code,0]);
 const cells=Array.from({length:3*branches},(_,i)=>i);
 const answer=(code,j)=>Boolean(code&(1<<j));
 function step(state,j,yes){
  if(!cells.includes(j)||typeof yes!=='boolean')throw Error('Invalid response');
  const keep=[];
  for(const [code,used] of state){
   const count=used+Number(yes!==answer(code,j));
   if(count<=1)keep.push([code,count]);
  }
  return keep;
 }
 // With d remaining replies a candidate with no contradictions needs d+1
 // different transcripts, including a flip in each position. Pad early stops.
 const cost=(s,d)=>s.reduce((n,[,used])=>n+(used?1:d+1),0);
 const memo=new Map();
 function choose(s,d){
  if(!Number.isInteger(d)||d<0)throw Error('Invalid budget');
  if(s.length<=1)return -1;
  if(d===0||cost(s,d)>2**d)return null;
  const key=d+'|'+s.flat().join(',');
  if(memo.has(key))return memo.get(key);
  const tests=cells.map(j=>{
   const a=step(s,j,true),b=step(s,j,false);
   return [Math.max(cost(a,d-1),cost(b,d-1)),j,a,b];
  }).sort(([a],[b])=>a-b);
  let found=null;
  for(const [worst,j,a,b] of tests){
   if(worst>2**(d-1))break;
   if(choose(a,d-1)!==null&&choose(b,d-1)!==null){found=j;break;}
  }
  memo.set(key,found);
  return found;
 }
 let limit=0;
 while(limit<=3*cells.length&&choose(start,limit)===null)limit++;
 if(limit>3*cells.length)throw Error('No strategy even at triplication');
 return {branches,codes,start,step,answer,choose,limit};
}
