// Independent exact replay. The scoring key is absent from the decision code.
import claims from './claims.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import {sample,proof} from './ledger.mjs';
import {bytes,digest} from '../economics/format.mjs';
export {claims,manifest,outputs};
export const metrics=['Explicit burn','Gross mint','Transfer principal','Fees','Net issuance','Beyond the ledger'];
export const actions=['Support','Reject','Defer'];
export const methods=['Direct LLM','LLM + arithmetic','Declared field + arithmetic','Joint review'];
export const size=148;
const index=new Map(sample.map(b=>[b[0],b]));
const valid=s=>typeof s==='string'&&/^(?:0|-?[1-9][0-9]{0,22})$/.test(s);
export function totals(items){
 let v=[0n,0n,0n,0n,0n];
 for(const [,,op,n,f] of items){
   const k=['burn','mint','send','approve'].indexOf(op);
   if(k<0||!valid(n)||!valid(f)||BigInt(n)<0||BigInt(f)<0||k===3&&n!=='0'||k<2&&f!=='0')throw Error('Bad ledger field');
   if(k<3)v[k]+=BigInt(n);
   v[3]+=BigInt(f);
 }
 v[4]=v[1]-v[0]-v[3];
 return v;
}
export function review(row,route,source=index){
 const {heights,metric,amount,cash,transfer}=row;
 const uniform=(x,why)=>({verdicts:[x,x,x],why,values:null});
 if(!Number.isInteger(metric)||metric<0||metric>4||!Number.isInteger(route)||route<0||route>5||
   !Array.isArray(heights)||heights.length>1366||!heights.every(Number.isSafeInteger)||!valid(amount)||
   Number(cash!==undefined)+Number(transfer!==undefined)+Number(heights.length>0)>1)
    return uniform(2,'Invalid claim format.');
 const q=BigInt(amount);
 if(cash!==undefined){
   if(!Array.isArray(cash)||cash.length!==3||!cash.every(x=>Number.isSafeInteger(x)&&x>=0)||q<0n)
    return uniform(2,'Invalid budget.');
   const [gross,nodes,ai]=cash.map(BigInt);
   return q+nodes+ai>gross?uniform(1,'The spending exceeds gross receipts.'):uniform(2,'Headroom cannot prove a burn.');
 }
 if(transfer!==undefined&&(!valid(transfer)||BigInt(transfer)<=0n))return uniform(2,'Invalid simulated transfer.');
 if(new Set(heights).size!==heights.length)return uniform(1,'A block was counted twice.');
 if((!heights.length&&!transfer)||!heights.every(h=>source.has(h)))return uniform(2,'Evidence outside the verified range.');
 const values=transfer?[0n,0n,BigInt(transfer),0n,0n]:totals(heights.map(h=>source.get(h)));
 const check=k=>k===5?2:Number(values[k]!==q);
 return {values,verdicts:[check(route),check(metric),route===metric?check(metric):2],
   why:route===5?'The model flagged an inference outside ledger scope.':route!==metric?'The model and submitted metric disagree.':
     check(metric)?'The declared amount differs from the cited entries.':'The declared amount agrees with the cited entries.'};
}
export function run(){
 if(claims.length!==42||outputs.length!==42||manifest.tip!==proof.tip)throw Error('Missing inputs');
 return claims.map((row,i)=>{
   const [route,direct,tokens]=outputs[i];
   if(!Number.isInteger(route)||!metrics[route]||!Number.isInteger(direct)||!actions[direct]||
      !Number.isInteger(tokens)||tokens<=0||tokens>=224)throw Error('Invalid prediction');
   const v=review(row,route);
   return {...row,route,results:[direct,...v.verdicts],why:v.why,values:v.values?.map(String)??null};
 });
}
export function record(rows,n=42){
 if(!Number.isInteger(n)||n<0||n>42||rows.length!==42)throw Error('Bad result length');
 const b=new Uint8Array(size),view=new DataView(b.buffer);
 b.set(bytes(manifest.pins));b.set(bytes(proof.tip),32);
 rows.slice(0,n).forEach(({route,results:[direct,r,t,j]},i)=>{
   view.setUint16(64+2*i,1+route+(direct<<3)+(r<<5)+(t<<7)+(j<<9),true);
 });
 return b;
}
// Match the exact bytes used in the browser with the pinned JSON serializations.
export async function verifyInputs(){
 const enc=new TextEncoder(),hash=s=>digest(enc.encode(s));
 const inputs={'blocks.json':'[\n '+sample.map(r=>JSON.stringify(r)).join(',\n ')+'\n]\n',
   'claims.json':'[\n'+claims.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n',
   'ledger-proof.json':JSON.stringify(proof,null,2)+'\n'};
 for(const [k,v] of Object.entries(inputs))if(await hash(v)!==manifest.files['ledger32/'+k])throw Error('Input mismatch '+k);
 if(await digest(bytes(Object.values(manifest.files).join('')))!==manifest.pins)throw Error('Invalid input root');
}
