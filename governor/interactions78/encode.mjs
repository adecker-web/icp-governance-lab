import {represent} from '../logic72/features.mjs';
import {clean} from '../equivalence74/features.mjs';
import {load,save} from './io.mjs';
const titles=[...new Set(load('requests').filter(x=>x.kind!=='motion').map(x=>clean(x.title)))].sort();
console.log(titles.length,'distinct normalized titles');
const rows=[],checks=[];
for(let i=0;i<titles.length;i+=128){
 const batch=titles.slice(i,i+128),r=represent(batch);
 checks.push([r.vectors,r.votes]);
 batch.forEach((title,j)=>rows.push([title,r.features[j]]));
 console.log('Encoded',rows.length);
}
save('encoded',{rows,checks});
