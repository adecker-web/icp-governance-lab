import novel from './repository.json' with {type:'json'};
import {prompt,domains as old} from '../reader129/inputs.mjs';
export const domains=[novel.cases,...old];
export const sets=domains.map(all=>({fit:all.filter(p=>p.split==='fit'),test:all.filter(p=>p.split==='test')}));
export const makePrompts=rows=>[...new Set(rows.flatMap(t=>[prompt(t.note),prompt(t.words.join(' '))]))];
export const prompts=d=>makePrompts(d?sets[0].test:sets[0].fit);
export {novel};
