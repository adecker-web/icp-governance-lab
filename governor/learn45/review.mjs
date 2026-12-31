// Replay the frozen study without the Python trainer, a network call or any ledger writes.
import frozen from './frozen.json' with {type:'json'};
import weights from './weights.json' with {type:'json'};
import lab from './lab.json' with {type:'json'};
import teaching from './teaching.json' with {type:'json'};
import result from './result.json' with {type:'json'};
import grid from './grid.json' with {type:'json'};
import collapsed from './collapsed.json' with {type:'json'};
import {bytes,digest} from '../economics/format.mjs';

export const archive={frozen,weights,lab,teaching,result,grid,collapsed};
export const methods={recursive:'Proofs + corrections',proof:'Proofs only',structured:'Corrections without text'};
export const labels=['Pay','ID used','Reserved','Low funds','Over budget'];
export const rounds=['Seed','Round 1','Round 2','Round 3'];
const serial=x=>JSON.stringify(x);
const hash=x=>digest(new TextEncoder().encode(serial(x)+'\n'));
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=(x,y)=>require(serial(x)===serial(y),'Replay mismatch');
const freeze='e3e17778b90715fa9cbfd45086723fa7f3e43b334344492a0808684cd81abbca';
const pins={frozen:freeze,result:'ab90e8cd759daaebba9683b5730b6acf471bb65a086015e71ab8c7e5aaafc75d',
 grid:'b0d69095021773333f1bd29a6b6bbb752223d0f7eba5b53514d2100c29315a0d',
 collapsed:'b98650feb0653d27ee8d08189ce5fff94ea1ca2bdebed07d1fcf4b15eaa22e35'};
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const bit=(x,i)=>(x>>i)&1;

// Collect constant terms by wording and linear terms by sign. All sums fit exactly in JS integers.
export function coefficients(packed,votes,useText){
 const raw=Uint8Array.from(atob(packed),x=>x.charCodeAt(0));
 require(raw.length===584*5*4,'Invalid model');
 const view=new DataView(raw.buffer);
 const w=series(5,k=>series(584,i=>view.getInt32((584*k+i)*4,true)));
 return series(8,op=>{
  const rows=w.map(row=>series(8,j=>row[j]*(j===1?64:16)+row[8+8*op+j]*(j===0?128:64)));
  const constants=series(6,v=>{
   const b=bytes(votes[6*op+v]);
   return w.map((row,k)=>{
    let score=rows[k][0];
    if(useText)for(let j=0;j<512;j++)score+=row[72+j]*(bit(b[j>>3],j%8)?3:-3);
    return score;
   });
  });
  return {constants,slopes:rows.map(r=>r.slice(1))};
 });
}

function winner(table,phrase,mask,strict=false){
 const {constants,slopes}=table[Math.floor(phrase/6)];
 const bias=constants[phrase%6];
 let max=-Infinity,choice=-1,tie=false;
 for(let k=0;k<5;k++){
  let score=bias[k];
  for(let j=0;j<7;j++)score+=slopes[k][j]*(bit(mask,j)?1:-1);
  if(score>max){max=score;choice=k;tie=false}
  else if(score===max)tie=true;
 }
 require(!strict||!tie,'Expected a unique winner');
 return choice;
}

function reason(op,mask){
 if(bit(mask,0))return 1;
 if(op>=5)return 2;
 if(!bit(mask,op+1))return 3;
 return op===4&&!bit(mask,6)?4:0;
}

// With a model, only its own predictions can change the simulation, including invalid payments.
export function replay(h,model){
 const funds=[...h.book,h.limit-h.spent],used=new Set(h.used);
 return h.tickets.map(([op,id,x,phrase])=>{
  require(op===Math.floor(phrase/6)&&x>0,'Invalid ticket');
  const mask=funds.reduce((m,n,i)=>n>=x?m|(2<<i):m,Number(used.has(id)));
  const answer=model?winner(model,phrase,mask):reason(op,mask);
  if(answer===0){
   used.add(id);
   if(op<5)funds[op]-=x;
   if(op===4)funds[5]-=x;
  }
  return answer;
 });
}

function metrics(pred,answers){
 const m={exact:0,right:0,falsePay:0,falseHold:0,wrongReason:0};
 for(const [i,a] of answers.entries()){
  if(serial(a)===serial(pred[i]))m.exact++;
  for(const [j,y] of a.entries()){
   const z=pred[i][j];
   m[y===z?'right':z===0?'falsePay':y===0?'falseHold':'wrongReason']++;
  }
 }
 return m;
}

async function checkGrid(table,summary,strict){
 const bad=[];
 for(let p=0;p<48;p++)for(let mask=0;mask<128;mask++){
  const y=reason(Math.floor(p/6),mask),z=winner(table,p,mask,strict);
  if(z!==y)bad.push([p,mask,y,z]);
 }
 same({wrong:bad.length,falsePay:bad.filter(t=>!t[3]).length,falseHold:bad.filter(t=>!t[2]).length,
       fingerprint:await hash(bad)},summary);
}

export async function review(data=archive){
 const {frozen:f,weights:w,lab:l,teaching:t,result:r,grid:g,collapsed:c}=data;
 await Promise.all(Object.entries({...pins,weights:f.weights,lab:f.lab,teaching:f.teaching}).map(
  async([name,pin])=>require(await hash(data[name])===pin,'Changed '+name)));
 same([r.frozen,g.frozen],[freeze,freeze]);
 same([w.shape,w.format,f.histories.length,t.length,w.checkpoints.length],[[5,584],'int32-le',96,4,4]);
 same(f.histories.map(h=>replay(h)),r.answers);
 const seen=new Set();
 for(const [index,batch] of [...t.map(s=>s.rows),f.histories].entries()){
  for(const h of batch){
   const key=serial([h.book,h.spent,h.limit,h.used,h.tickets.map(a=>a.slice(0,3))]);
   require(!seen.has(key)&&h.tickets.every(a=>(a[3]%6>=3)===(index===4)),'Invalid split');
   seen.add(key);
  }
  if(index<4)same(batch.map(h=>replay(h)),t[index].answers);
 }
 const corrections=[];
 for(const arm of Object.keys(methods)){
  let previous,retained=0,examples=0;
  for(const [i,stage] of t.entries()){
   const errors=[];
   if(previous){
    const guesses=stage.rows.map(h=>replay(h,previous));
    same(guesses,stage.before[arm]);
    if(arm!=='proof')for(const [j,a] of stage.answers.entries()){
     const k=a.findIndex((y,k)=>y!==guesses[j][k]);
     if(k<0)continue;
     const h=stage.rows[j],z=guesses[j][k],y=a[k];
     errors.push([h.id,k,z,y]);
     if(arm==='recursive')corrections.push({h,i,k,z,y,line:stage.audit.links[h.id]});
    }
   }
   retained+=errors.length;
   examples+=stage.answers.flat().length;
   const info=stage.details[arm];
   same([errors,retained,6*retained,examples,6*examples],[info.newErrors,info.retained,info.extra,info.examples,info.visits]);
   const table=coefficients(w.checkpoints[i][arm],l.votes,arm!=='structured');
   const certified=i===3&&arm==='recursive';
   if(certified)same(table,c);
   const guesses=f.histories.map(h=>replay(h,table));
   same(guesses,f.predictions[i][arm]);
   same(metrics(guesses,r.answers),r.metrics[i][arm]);
   await checkGrid(table,g.scores[i][arm],certified);
   previous=table;
  }
 }
 return {...data,corrections};
}
