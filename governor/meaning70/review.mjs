import {canonical,readLine} from './language.mjs';
import {decide,request} from './kernel.mjs';
import {decide as baseline} from '../challenge69/kernel.mjs';
import {ensure} from '../integrated68/kernel.mjs';
export function validate(p){
 ensure(p&&/^[a-zA-Z0-9_-]{1,48}$/.test(p.id)&&typeof p.id==='string'&&['source','language'].includes(p.mode));
 ensure(Object.keys(p).every(k=>['id','mode','line','record'].includes(k)));
 ensure(p.mode==='source'||p.record===undefined);
 canonical(p.line);
}
export function input(p,v){
 validate(p);
 return {events:readLine(canonical(p.line)),v,query:p.mode==='source'?request(p.record??null):[]};
}
export function previous(line,{v,features}){
 return {line,features,v,mode:3,rows:[]};
}
export function check(p,r){
 validate(p);
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ensure(r.id===p.id&&eq(r.input,input(p,r.clean.v)));
 ensure(eq(r.result,decide(r.input)));
 ensure(baseline(previous(p.line,r.raw)).call===r.original);
 ensure(baseline(previous(canonical(p.line),r.clean)).call===r.normalized);
 if(p.line===canonical(p.line))ensure(eq(r.raw,r.clean));
}
