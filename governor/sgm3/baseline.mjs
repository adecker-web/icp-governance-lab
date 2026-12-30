// Retrospective control only, run after all five reviewers. This does not enter the main comparison.
import {infer} from '../sgm2/replay.mjs';
import inputs from './cases.json' with {type:'json'};
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const result=infer(inputs),file='sgm3/previous.json';
if(existsSync(file))assert.deepEqual(result,JSON.parse(readFileSync(file)));
else writeFileSync(file,JSON.stringify(result)+'\n');
console.log(Object.keys(result).length,'offline v2 predictions');
