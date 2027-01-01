import {hash} from './features.mjs';
import {extract,mutate} from './extract.mjs';
export function readDocument({title,summary,id}){
 const claim=extract(title,summary);
 return {id,digest:hash(JSON.stringify([title,summary])),claim,checks:mutate(title,summary,claim)};
}
