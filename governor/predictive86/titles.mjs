import assert from 'node:assert/strict';
import early from '../interactions78/requests.json' with {type:'json'};
import late from '../transitions77/requests.json' with {type:'json'};
import archive from '../world85/archive.json' with {type:'json'};
import {represent} from '../logic72/features.mjs';
import {save} from './io.mjs';

export function normalize({title,args:{subnet_id:s}}){
 return title.replaceAll(s,'SUBNET').replaceAll(s.slice(0,5),'SUBNET')
  .replace(/\b[0-9a-f]{7,40}\b/gi,'VERSION');
}
const known=new Set(archive.mature.map(r=>r[0]));
const titles=[...new Set([...early,...late].filter(r=>known.has(r.id)).map(normalize))].sort();
export const vocabulary=['No matched title in the recent history.',...titles];
if(import.meta.main){
 const {features,vectors,votes}=represent(vocabulary);
 assert.equal(vocabulary.length,21);
 assert.ok(features.every(s=>/^[01]{128}$/.test(s)));
 save('titles',{vocabulary,features,vectors,votes});
}
