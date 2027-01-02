// Recover the already published Phase 127 head from its original training set.
// No historical challenge row participates in fitting.
import {inputs as past} from '../risk127/inputs.mjs';
import base from '../risk127/predictions.json' with {type:'json'};
import prior from '../risk127/interfaces.json' with {type:'json'};
import {rank} from '../risk127/rank.mjs';
import {inputs} from './inputs.mjs';
import pred from './predictions.json' with {type:'json'};
export function transfer(){
 const fit=past.filter(p=>p.split==='fit');
 const r=rank([...fit,...inputs],[...prior,...inputs.map(({id})=>({id,delta:null}))],[...base,...pred]);
 const expected=[0.67090674,-0.4068821,-0.35488184,-0.27469694];
 if(r.fitCount!==86||JSON.stringify(r.heads[0])!==JSON.stringify(expected))throw Error('Scoring head moved');
 const select=rows=>rows.map(t=>[...t.slice(0,7),...t.slice(9,13)]);
 return {main:select(r.evidenceRows),hard:select(r.extra)};
}
export {inputs,pred};
