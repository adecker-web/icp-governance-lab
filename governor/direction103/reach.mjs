// Post-scoring diagnostic. Do not import in the deployed rule or the ledger.
import assert from 'node:assert/strict';
import report from './report.json' with {type:'json'};
import {save} from './io.mjs';
const errors=[];
let forced=0,checks=0;
for(const {id,y,tests} of report.rows)for(const {j,by,next} of tests){
 const p=by[1],actual=by[5],low=Math.max(next,p-1000),high=Math.min(10000,p+1000);
 const wrong=v=>Number(v>=5000)!==y;
 assert.ok(next<=p&&low<=actual&&actual<=high);
 const unavoidable=wrong(y?high:low);
 // Enumerate every integer output in the admissible interval independently.
 let reachable=false;
 for(let z=low;z<=high;z++)if(!wrong(z))reachable=true;
 assert.equal(reachable,!unavoidable);
 checks++;forced+=Number(unavoidable);
 if(wrong(actual)){
  const minDeadlineMove=y?Math.max(0,5000-p):Math.max(0,p-4999);
  const minNextReduction=y?0:Math.max(0,next-4999);
  assert.equal(unavoidable,minDeadlineMove>1000||minNextReduction>0);
  errors.push({id,j,y,baseline:p,actual,next,low,high,unavoidable,minDeadlineMove,minNextReduction});
 }
}
const result={postHoc:true,checks,errors,forced,avoidable:errors.length-forced};
save('reach',result);console.log(result);
