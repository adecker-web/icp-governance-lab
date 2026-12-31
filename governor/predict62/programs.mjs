// Same program generator as Phase 61 with a separate, fixed test seed.
export function generate(){
 let seed=6202389;
 function draw(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed*n/4294967296);
 }
 const choice=()=>[draw(4),draw(16)];
 const gate=()=>[4+draw(2),draw(16),draw(8)];
 function edit(target,op=6+draw(4),test=gate()){
  return {target,op,word:draw(8),proposal:choice(),test};
 }
 const all=[];
 for(let block=0;block<4;block++)for(let i=0;i<(block===2?128:256);i++){
  const start=[choice(),choice()],a=draw(2),b=1-a;
  let steps;
  if(block===0){
   const cond=gate(),ops=[[7,8,9],[8,9,7],[9,7,8],[7,9,8]][i%4];
   steps=ops.map((op,k)=>edit(a,op,k===2?gate():cond));
  }else if(block===1){
   steps=[edit(a),edit(b),edit(a),edit(b)];
  }else if(block===2){
   const test=gate();
   steps=[edit(a,7,test),edit(b),edit(a,9,test)];
  }else steps=Array.from({length:8},()=>edit(draw(2)));
  all.push({block,start,steps});
  if(block===2)all.push({block,start,steps:steps.slice().reverse()});
 }
 return all;
}
