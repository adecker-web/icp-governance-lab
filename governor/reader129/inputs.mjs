// Keep the two domains and their training examples completely separate.
import repo from './repository.json' with {type:'json'};
import {inputs as previous} from '../risk127/inputs.mjs';
import {inputs as earlier} from '../impact128/inputs.mjs';
import {pairs} from '../risk127/rank.mjs';
import old from '../impact128/results.json' with {type:'json'};
export const domains=[repo.cases,[...previous.filter(p=>p.split==='fit'),...earlier]];
export const roles=repo.areas;
export const sets=domains.map(d=>({fit:d.filter(t=>t.split==='fit'),test:d.filter(t=>t.split==='test')}));
export const pairsets=[pairs(sets[0].test,true),pairs(sets[1].test),pairs(sets[1].test,true)];
export const reference=[null,old.files,old.extra];
export const prompt=s=>'Topic of this change: '+s.slice(0,184)+' Topic:';
export const inputs=d=>domains[d].map(t=>[prompt(t.note),prompt(t.words.join(' '))]);
export const prompts=d=>[...new Set(inputs(d).flat())];
export {repo};
