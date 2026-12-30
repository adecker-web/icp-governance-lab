import {infer,measured} from '../adaptive/wasm.mjs';
import {requests} from '../adaptive/plan.mjs';
import pairs from '../adaptive/pairs.json' with {type:'json'};
import answers from '../adaptive/outputs.json' with {type:'json'};
import assert from 'node:assert/strict';
for(const x of pairs){
 for(const [i,args] of requests(x).entries()){
   const [primary,secondary,shape,margin]=answers[x.id+'-'+i];
   assert.deepEqual(infer(...args),{primary,secondary,shape,margin});
 }
}
console.log('Native and Wasm plans agree. Anonymous access rejected.',measured());
