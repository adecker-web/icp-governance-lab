import {readFileSync as read} from 'node:fs';
import {checkTerms} from '../compose61/source.mjs';
const get=s=>JSON.parse(read(s+'.json'));
const old=get('repair60/language');
const groups=[get('critic59/language').held,get('critic59/stress'),old.practice,old.contrast,old.distant,
 get('compose61/language').practice,get('predict62/language').practice];
const training=groups.flatMap(g=>checkTerms(g).terms.map(({s,slot,t})=>[s,slot,t]));
process.stdout.write(JSON.stringify(training));
