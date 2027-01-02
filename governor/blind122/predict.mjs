// This process only opens the later titles. It never imports the examination key.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {infer,design} from './reader.mjs';
import {hash} from '../proof112/io.mjs';
const root='build/122/';
const titles=JSON.parse(read(root+'exam-titles.json'));
assert(titles.length>0&&titles.length<=1000);
assert(titles.every(([id,t],i)=>id>=137001&&id<=138000&&typeof t==='string'&&(i===0||id>titles[i-1][0])));
const result={titles:hash(JSON.stringify(titles)),design,predictions:infer(titles)};
const bytes=JSON.stringify(result)+'\n';
write(root+'predictions.json',bytes);
console.log('Predictions',titles.length,hash(bytes));
