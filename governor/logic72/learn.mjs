// First disagreement is a failed proof obligation. A term's remaining
// candidates are determined by its labelled behavior, independent of rank.
export const meanings=['A','B','C','¬A','¬B','¬C'];
export const masks=[170,204,240,85,51,15];
export const states=[1,2,4];
export function require72(ok,why='Invalid lesson'){if(!ok)throw Error(why)}
export const outcome=(i,s)=>(masks[i]>>s)&1;
export function corrections(replies){
 require72(Array.isArray(replies)&&replies.length===3&&replies.every(x=>x===0||x===1));
 return masks.map((_,i)=>states.findIndex((s,j)=>outcome(i,s)!==replies[j]));
}
export function unique(replies){
 const matching=corrections(replies).flatMap((fail,i)=>fail===-1?[i]:[]);
 require72(matching.length===1,'Lesson has no unique interpretation');
 return matching[0];
}
function signs(s){
 require72(typeof s==='string'&&/^[01]{128}$/.test(s));
 return Array.from(s,c=>c==='1'?1:-1);
}
export function rank(w,s){
 const x=signs(s); require72(w.length===768);
 const logits=masks.map((_,i)=>x.reduce((sum,k,j)=>sum+k*w[i*128+j],0));
 return logits.indexOf(Math.max(...logits));
}
export function fit(data){
 const {rows,features}=data,w=Array(768).fill(0),history=[],proofs=[];
 require72(new Set(rows.map(r=>r.term)).size===36&&rows.length===36&&features.length===36);
 const dictionary=rows.map(r=>unique(r.replies));
 for(let epoch=0;epoch<4;epoch++){
  const misses=[];
  for(let k=0;k<rows.length;k++){
   const i=(k*17+7*epoch)%36,s=features[i],a=rank(w,s);
   const j=corrections(rows[i].replies)[a];
   if(j<0)continue;
   const b=dictionary[i],state=states[j],x=signs(s);
   misses.push(i);
   proofs.push({epoch,i,guess:a,correct:b,state,reply:rows[i].replies[j]});
   for(let p=0;p<128;p++){w[a*128+p]-=x[p];w[b*128+p]+=x[p]}
  }
  history.push({misses:misses.length,fit:features.filter((s,i)=>rank(w,s)===dictionary[i]).length,w:w.slice()});
 }
 return {dictionary,proofs,history};
}
export function serialize(tag,model){
 return ['SSGI72 '+tag,model.dictionary.join(','),...model.history.map(r=>r.w.join(','))].join('\n')+'\n';
}
