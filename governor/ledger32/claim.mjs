// Local inference only. A fresh ledger fetch never includes the input text.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {review,metrics,actions,verifyInputs,manifest} from './replay.mjs';
import {sample,proof,verifyLedger} from './ledger.mjs';
import {recent} from './recent.mjs';
import {digest} from '../economics/format.mjs';
const args=process.argv.slice(2),fresh=args[0]==='--recent';
if(fresh)args.shift();
const [kind,amount,ref,text]=args,metric=['burn','mint','send','fee','net'].indexOf(kind);
if(args.length!==4||metric<0||!/^(?:0|-?[1-9][0-9]{0,19})$/.test(amount)||
   !/^[1-9][0-9]{0,14}$/.test(ref)||!/^[a-zA-Z][a-zA-Z ,.?'()-]{1,64}$/.test(text))
 throw Error('Use [--recent] burn|mint|send|fee|net INTEGER_E8S HEIGHT "Short claim stem without numbers"');
const height=Number(ref);
await verifyInputs();
for(const [path,pin] of Object.entries(manifest.files))if(await digest(readFileSync(path))!==pin)throw Error('Input mismatch '+path);
const context=fresh?await recent():await verifyLedger().then(()=>({proof,entries:sample}));
const source=new Map(context.entries.map(b=>[b[0],b])),block=source.get(height);
const {start,end,tip}=context.proof;
const base={source:fresh?'recent':'study',start,end,tip,height,text,declared:metrics[metric],amountE8s:amount};
if(!block){
 console.log(JSON.stringify({...base,joint:'Defer',reason:'Height outside verified interval'},null,2));
}else{
 const [,,op,n,f]=block;
 const input=text+'\tClaim e8s '+amount+'. '+op+' '+n+' fee '+f+'.\n';
 const out=execFileSync('build/23/model/native32',[],{input,encoding:'utf8',timeout:120000});
 if(!/^[0-5] [0-2] [1-9][0-9]{0,2}\n$/.test(out))throw Error('Invalid model output');
 const [route,direct]=out.trim().split(' ').map(Number);
 const result=review({metric,heights:[height],amount},route,source);
 console.log(JSON.stringify({...base,advisory:true,op,principalE8s:n,feeE8s:f,route:metrics[route],
   direct:actions[direct],declaredAmountInLedgerE8s:String(result.values[metric]),
   arithmetic:actions[result.verdicts[1]],joint:actions[result.verdicts[2]],reason:result.why},null,2));
}
