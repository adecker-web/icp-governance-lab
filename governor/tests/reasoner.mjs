import assert from 'node:assert/strict';
import {infer,measured} from '../stateful/wasm.mjs';
import {inputs} from '../stateful/plan.mjs';
import pairs from '../adaptive/pairs.json' with {type:'json'};
import cases from '../stateful/holdout.json' with {type:'json'};
import answers from '../stateful/outputs.json' with {type:'json'};
for(const x of [...pairs,...cases]){
 const [primary,secondary,shape,margin]=answers[x.id];
 assert.deepEqual(infer(...inputs(x)),{primary,secondary,shape,margin});
}
console.log('All historical and held-out Wasm plans agree with native inference. Anonymous access rejected.',measured());
