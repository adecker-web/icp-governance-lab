// A local review of a single range. The caller supplies a numerical assertion
// and a goal in English. Never transmit those inputs to the public canister.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {recent} from '../ledger32/recent.mjs';
import {totals} from '../ledger32/replay.mjs';
import {proof,sample,verifyLedger} from './ledger.mjs';
import {actions,metrics,guard,findings,manifest,verifyInputs} from './replay.mjs';
import {search,names,policy} from './economy.mjs';
import {digest} from '../economics/format.mjs';
const args=process.argv.slice(2),fresh=args[0]==='--recent';
if(fresh)args.shift();
const [kind,amount,a,b,text,brief]=args,metric=['burn','mint','send','fee','net'].indexOf(kind);
if(args.length!==6||metric<0||!/^(?:0|-?[1-9][0-9]{0,18})$/.test(amount)||
   ![a,b].every(v=>/^[1-9][0-9]{0,14}$/.test(v))||Number(a)>Number(b)||
   ![text,brief].every(v=>/^[a-zA-Z][a-zA-Z ,.?'()-]{1,78}$/.test(v)))
 throw Error('Use [--recent] burn|mint|send|fee|net INTEGER_E8S FIRST LAST "Claim stem" "Policy goal"');
await verifyInputs();
for(const [path,pin] of Object.entries(manifest.files))if(await digest(readFileSync(path))!==pin)throw Error('Input mismatch '+path);
const context=fresh?await recent():await verifyLedger().then(()=>({proof,entries:sample}));
const {start,end,tip}=context.proof;
const base={source:fresh?'recent':'study',start,end,tip,first:Number(a),last:Number(b),text,brief,declared:metrics[metric],claimE8s:amount};
if(Number(a)<start||Number(b)>end){
 console.log(JSON.stringify({...base,finding:findings[2],proposal:actions[1],reason:'Range outside the verified interval.'},null,2));
}else{
 const group=context.entries.slice(Number(a)-start,Number(b)-start+1);
 const value=totals(group)[metric].toString(),state=Number(amount!==value);
 const input=text+'\t'+metric+state+brief+'\n';
 const out=execFileSync('build/23/model/native33',[],{input,encoding:'utf8',timeout:120000});
 if(!/^[0-5] [0-5] [0-4] [1-9][0-9]{0,2}\n$/.test(out))throw Error('Invalid model output');
 const [,route,action]=out.trim().split(' ').map(Number);
 const finding=route===metric?state:2,guarded=guard(finding,action);
 let example=null;
 if(guarded>=2){
   const {grid}=await search(),p=grid[0].picks[guarded-2];
   if(p){
     const {margin}=policy(0,p);
     example={scenario:'49,000 agents at $100 per month',service:names[p.product],monthlyFeeCents:p.cents,
        sellerMarginUSD:margin,liquidPPM:p.liquid,formerStakerPPM:p.former};
   }
 }
 console.log(JSON.stringify({...base,advisory:true,route:metrics[route],observedE8s:value,
   finding:findings[finding],model:actions[action],proposal:actions[guarded],example,
   notice:'Verify the intended objective independently. A correct amount establishes no market demand or authority.'},null,2));
}
