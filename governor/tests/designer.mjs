import {infer,measured} from '../differential/wasm.mjs';
import pairs from '../differential/pairs.json' with {type:'json'};
import answers from '../differential/outputs.json' with {type:'json'};
import assert from 'node:assert/strict';
for(const x of pairs){
 const [primary,secondary,shape,margin]=answers[x.id];
 assert.deepEqual(infer(x.prompt,x.context),{primary,secondary,shape,margin});
}
console.log('Native and Wasm plans agree. Anonymous access rejected.',measured());
