// Anonymous NNS queries. Retain only monthly totals and the named provider's amount.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const id='rrkah-fqaaa-aaaaa-aaaaq-cai';
const foundation='bvcsg-3od6r-jnydw-eysln-aql7w-td5zn-ay5m6-sibd2-jzojt-anwag-mqe';
const n=I.Nat64,o=I.Opt(n),q=(args,t)=>I.Func(args,[I.Record(t)],['query']);
const request=I.Record({date_filter:I.Opt(I.Record({start_timestamp_seconds:o,end_timestamp_seconds:o}))});
const paid=I.Record({node_provider:I.Opt(I.Record({id:I.Opt(I.Principal)})),amount_e8s:n});
const record=I.Record({minimum_xdr_permyriad_per_icp:o,timestamp:n,rewards:I.Vec(paid),
  xdr_conversion_rate:I.Opt(I.Record({xdr_permyriad_per_icp:o,timestamp_seconds:o}))});
const api=I.Service({
 list_node_provider_rewards:q([request],{rewards:I.Vec(record)}),
 get_network_economics_parameters:q([],{minimum_icp_xdr_rate:n}),
 get_latest_reward_event:q([],{day_after_genesis:n,actual_timestamp_seconds:n,total_available_e8s_equivalent:n,
 latest_round_available_e8s_equivalent:o,distributed_e8s_equivalent:n,rounds_since_last_distribution:o})
});
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const gov=Actor.createActor(()=>api,{canisterId:id,agent});
const params={date_filter:[{start_timestamp_seconds:[1767225600n],end_timestamp_seconds:[1798675199n]}]};
const [list,cfg,r]=await Promise.all([gov.list_node_provider_rewards(params),gov.get_network_economics_parameters(),gov.get_latest_reward_event()]);
const monthly=list.rewards.map(e=>{
 const own=e.rewards.filter(x=>x.node_provider[0]?.id[0]?.toText()===foundation);
 const sum=a=>String(a.reduce((s,v)=>s+v.amount_e8s,0n));
 const rate=e.xdr_conversion_rate[0];
 return {timestamp:Number(e.timestamp),recipients:e.rewards.length,amountE8s:sum(e.rewards),dfinityE8s:sum(own),
   rateDay:Number(rate.timestamp_seconds[0]),average:Number(rate.xdr_permyriad_per_icp[0]),floor:Number(e.minimum_xdr_permyriad_per_icp[0])};
}).sort((a,b)=>a.timestamp-b.timestamp);
const result={id,foundation,minimumIcpXdrRate:Number(cfg.minimum_icp_xdr_rate),monthly,event:JSON.parse(JSON.stringify(r,(_,x)=>typeof x==='bigint'?String(x):x))};
assert.equal(monthly.length,12);
if(process.argv.includes('--verify')){
 const archived=JSON.parse(readFileSync('cashflow/nns.json'));
 assert.deepEqual(archived.monthly,monthly);
 assert.equal(archived.minimumIcpXdrRate,result.minimumIcpXdrRate);
 console.log('12 NNS provider rounds match. Latest voting event is separate and can advance.');
}else{
 mkdirSync('build/ce',{recursive:true});
 writeFileSync('build/ce/nns.json',JSON.stringify(result,null,2)+'\n');
 console.log(result.monthly.at(-1),result.minimumIcpXdrRate,result.event);
}
