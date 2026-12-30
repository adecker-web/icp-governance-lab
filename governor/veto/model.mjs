export const systems=['Stake-weighted NNS','Automated checks','Checks + AI','AI + stakeholder veto'];
export const ballots=['Pending','Adopted','Rejected'];
export const inputFor=x=>({control:x.rules,chance:x.simulation.chance,guard:x.input.guard,choice:x.simulation.choice,votes:x.simulation.votes});
export function decide(i){
 const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 if(!i||![i.control,i.chance].every(k=>valid(k,10000)&&k>0)||typeof i.guard!=='boolean'||
    !valid(i.choice,3)||!Array.isArray(i.votes)||i.votes.length!==3||!i.votes.every(k=>valid(k,3)))throw Error('Invalid governance evidence');
 const rules=i.control>=400?'Hold':'Proceed';
 const reason=rules==='Hold'?'Control risk':i.guard?'Repeat test':i.chance>=400?'Blended risk':
   i.choice===1?'Smaller stage':i.choice===2?'Simulator hold':i.votes.filter(v=>v===0).length<2?'Split review':'Cleared';
 const ai=reason==='Cleared'?'Proceed':'Hold';
 return {rules,ai,pending:ai==='Proceed'?'Waiting':ai,adopt:ai,reject:ai==='Proceed'?'Veto':ai,reason};
}
export function compare(i,ballot){
 if(!ballots.includes(ballot))throw Error('Unknown stake decision');
 if(!i)return [ballot,'Insufficient','Insufficient','Insufficient'];
 const p=decide(i);
 return [ballot,p.rules,p.ai,ballot==='Pending'?p.pending:ballot==='Rejected'?p.reject:p.adopt];
}
