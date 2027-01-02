import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {predict} from './reader.mjs';
import assert from 'node:assert/strict';
const base=JSON.parse(read('../benchmarks/v4/training.json'));
const filings=JSON.parse(read('build/123/filings.json'));
assert.deepEqual(filings.filter(r=>r.id<=139000),base);
assert.ok(filings.every((r,i)=>!i||r.id>filings[i-1].id));
write('build/123/predictions.json',JSON.stringify(predict(filings))+'\n');
