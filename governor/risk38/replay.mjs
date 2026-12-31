import {cols,ranges} from './joint.mjs';
import {fields,search,worlds} from './economy.mjs';
import {constants} from './constants.mjs';
import {bytes,digest} from '../economics/format.mjs';
import manifest from './manifest.json' with {type:'json'};
import questions from './cases.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
export {manifest,questions,outputs};
export const size=696;
const check=(b,msg)=>{if(!b)throw Error(msg)};
function pack(length){
 const data=new Uint8Array(length),d=new DataView(data.buffer);
 let at=0;
 function ints(...xs){
   for(const x of xs){
      check(Number.isInteger(x)&&Math.abs(x)<2147483648,'Invalid column');
      d.setInt32(at,x,true);at+=4;
   }
 }
 function row(r){ints(...fields.map(k=>r[k]))}
 function leaf(b){data.set(b,at);at+=32}
 function result(){check(at===length,'Incomplete search');return data}
 return {ints,row,leaf,result};
}
export function encodeWorld(list){
 check(list.length===128,'Missing seat patterns');
 const p=pack(128*44);for(const r of list)p.row(r);return p.result();
}
export async function encodeGrid(study){
 const p=pack(1920);
 for(const [i,g] of study.grids.entries()){
   p.ints(...g.menu,g.valid,g.parity,g.total,g.safe);
   p.leaf(bytes(await digest(encodeWorld(study.all[i]))));
   const b=pack(g.total*28);
   for(const item of study.points[i])b.ints(...cols.map(k=>item[k]));
   p.leaf(g.total?bytes(await digest(b.result())):new Uint8Array(32));
 }
 return p.result();
}
export async function verifyInputs(){
 const hash=t=>digest(new TextEncoder().encode(t));
 check(await hash(JSON.stringify(constants())+'\n')===manifest.constants,'Changed risk assumptions');
 check(await hash('[\n'+questions.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')===manifest.files['risk38/cases.json'],'Changed questions');
 check(await digest(bytes(Object.values(manifest.files).join('')+manifest.constants))===manifest.pins,'Changed release');
}
export function outcome(g,allow,j){return j<4&&(allow&(1<<j))?g.menu[j]:4}
export function code(g,allow,j){
 const answer=outcome(g,allow,j);
 return answer===4?-1:4*j+answer;
}
export function decisions(grids,predictions=outputs){
 check(questions.length===52&&predictions.length===52,'Incomplete cases');
 return questions.map((q,i)=>{
    const [intent,raw,tokens]=predictions[i],g=grids[q.world];
    check([intent,raw,tokens].every(Number.isInteger)&&intent>=0&&intent<5&&raw>=0&&raw<5&&tokens>0&&tokens<224,'Invalid model output');
    const menu=g.menu.reduce((n,p,j)=>n+5**j*outcome(g,q.allow,j),0);
    const plan=outcome(g,q.allow,intent)===raw?code(g,q.allow,intent):-1;
    return {...q,menu,intent,raw,tokens,plan,guarded:plan<0?4:raw};
 });
}
export async function run(){
 await verifyInputs();
 const study=search();
 study.points=ranges(worlds,study.grids);
 const hash=await digest(await encodeGrid(study));
 return {...study,hash,rows:decisions(study.grids)};
}
export function record(study,done=20,n=52){
 check(Number.isInteger(done)&&done>=0&&done<=20&&Number.isInteger(n)&&n>=0&&n<=52&&(!n||done===20),'Bad progress');
 const data=new Uint8Array(size),d=new DataView(data.buffer);
 data.set(bytes(manifest.pins));if(done===20)data.set(bytes(study.hash),32);
 d.setUint32(64,done,true);d.setUint32(68,n,true);
 study.rows.slice(0,n).forEach((r,i)=>{
   const a=72+i*12;
   data.set([r.world,r.intent,r.raw,r.guarded],a);
   d.setUint16(a+4,r.tokens,true);d.setUint16(a+6,r.menu,true);d.setInt32(a+8,r.plan,true);
 });
 return data;
}
