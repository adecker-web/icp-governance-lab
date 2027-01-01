import locked from '../semantics73/predictions.json' with {type:'json'};
import glossary from '../semantics73/catalog.json' with {type:'json'};
import {parse,analyze} from '../semantics73/read.mjs';
import {inferTerm,need} from '../semantics73/network.mjs';
import {normal} from './kernel.mjs';

export const cases=locked.rows.map(({text,term,v},i)=>{
 const forms=parse(text,term),{replies:examples}=glossary[i];
 need(term===glossary[i].term&&inferTerm(examples)<6&&forms.length);
 const a=analyze(forms,inferTerm(examples));
 return {text,term,v,forms,examples,proof:a.status===0?normal(a.variants[0]):[[],[]]};
});
