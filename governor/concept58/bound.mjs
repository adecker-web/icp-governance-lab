// Second, offline checker for the lower bound. Use sets of candidate indices,
// independent of the C++ search and Python bit-mask verifier. Never choose
// a question for the planner. Check all informative questions at every state.
export function checkLower(plan,hex){
 if(!/^[0-9a-f]+$/.test(hex)||hex.length!==4*plan.lowerStates)throw Error('Invalid certificate');
 const all=plan.options,visited=new Set();
 let cursor=0,branches=0;
 function reject(fresh,spent,t){
  if(fresh.length+spent.length<2||t<0)throw Error('Already resolved');
  if(fresh.length*(t+1)+spent.length>2**t)return;
  const key=t+'|'+fresh.join()+'|'+spent.join();
  if(visited.has(key))return;
  if(t===0||cursor>=hex.length)throw Error('Incomplete certificate');
  visited.add(key);
  const replies=parseInt(hex.slice(cursor,cursor+4),16);
  cursor+=4;
  for(let j=0;j<16;j++){
   const matches=i=>((all[i]>>j)&1)===((replies>>j)&1);
   const a=fresh.filter(matches),b=spent.filter(matches);
   if(a.length+b.length===0||a.length+b.length===fresh.length+spent.length)continue;
   branches++;
   const newly=fresh.filter(i=>!matches(i));
   reject(a,b.concat(newly).sort((a,b)=>a-b),t-1);
  }
 }
 reject(all.map((_,i)=>i),[],plan.depth-1);
 if(cursor!==hex.length||branches!==plan.lowerBranches)throw Error('Unused data or missing branches');
 return {states:visited.size,branches};
}
