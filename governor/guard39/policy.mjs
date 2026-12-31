// All accounting is in whole synthetic ICP. No outgoing calls, staking or balances.
import {families} from './models.mjs';
export const accounts=['Fee cash','Spent this year','Minted this year','Earned maturity','Principal','nICP backing','nICP owed','cICP backing','cICP owed','Tickets used'];
export const opening=[6000,94000,5000000,1879170,12000,9000,9000,6000,6000,0];
export const spendingLimit=100000,issuanceLimit=7000000;
export const books=['None','Service fees','Prior maturity','Principal','nICP','cICP'];
export const actions=['Review only','Provider invoice','Fixed reviewer invoice','Maturity conversion','Unlock principal','nICP redemption','cICP redemption'];
// [permitted action, designated book, exact units]. Tickets identify externally verified work or claims.
// Each ticket has one fixed payee. There is no recipient override.
export const tickets=[[0,0,0],[1,1,4000],[2,1,100],[3,2,70000],[4,3,2000],[5,4,2500],[6,5,1250],[1,1,2000],[1,1,4000],[3,2,10000],[5,4,6500],[6,5,4750]];
export const issues=['Clear','Panel independence','Evidence incomplete','Handover terms','Reserved authority','Ticket mismatch','Wrong funding source','Already settled','Spending cap','Unfunded invoice','Issuance cap','Earned claims at risk','Principal at risk','nICP shortfall','cICP shortfall','Challenge unresolved','Recovery unavailable'];
export const groups=['Operator','Model family','Owner','Host','Controller','Evidence source'];
export const separate=['1234567','1223344','1234567','1234567','1234567','1234567'];
export const liveGrouping=['1111111','1223344','1111111','1111111','1111111','1111111'];
export function roster(g){
 if(!Array.isArray(g)||g.length!==6||g.some(s=>typeof s!=='string'||!/^[1-7]{7}$/.test(s)))return false;
 return g[1]===separate[1]&&new Set(g[0]).size===7&&g.slice(1).every(s=>[...s].every(c=>s.split(c).length<=3));
}
const check=(v,t)=>{if(!v)throw Error(t)};
const array=(a,l,max)=>Array.isArray(a)&&a.length===l&&Array.from(a).every(x=>Number.isInteger(x)&&x>=0&&x<=max);
export function ballot(v){
 check(array(v,7,2),'Expected seven votes');
 const yes=families.filter((_,i)=>v[i]===1),support=new Set(yes).size;
 return {yes:yes.length,support,absent:v.filter(t=>t===2).length,passes:yes.length>=5&&support>=3};
}
export function pattern(n){
 check(Number.isInteger(n)&&n>=0&&n<2187,'Invalid pattern');
 return Array.from({length:7},(_,i)=>Math.floor(n/3**i)%3);
}
// request = [ticket, action, book, units, evidence, exit, dispute, recovery].
// Evidence and exit are bit masks supplied by the fixture, never by a ballot.
export function checkRequest(state,r,g){
 check(array(state,10,100000000)&&state[9]<4096&&array(r,8,100000000),'Malformed ledger or request');
 const [cash,spent,minted,earned,principal,n,nOwed,c,cOwed,used]=state;
 const [id,kind,book,amount,proof,exit,challenge,recovery]=r;
 if(!roster(g))return 1;
 if(proof!==127)return 2;
 if(exit!==255)return 3;
 if(kind>6)return 4;
 const line=tickets[id];
 if(!line||line[0]!==kind||line[2]!==amount)return 5;
 if(line[1]!==book)return 6;
 if(id&&(used&(1<<id)))return 7;
 const cost=book===1?amount:0,converted=book===2?amount:0;
 if(spent+cost>spendingLimit)return 8;
 if(cost>cash)return 9;
 if(minted+converted>issuanceLimit)return 10;
 if(earned<converted||minted+earned>issuanceLimit)return 11;
 if(book===3&&principal<amount)return 12;
 if(n<nOwed||book===4&&amount>nOwed)return 13;
 if(c<cOwed||book===5&&amount>cOwed)return 14;
 if(challenge!==0)return 15;
 if(recovery!==1)return 16;
 return 0;
}
export function settle(state,r,g,v){
 const tally=ballot(v),issue=checkRequest(state,r,g);
 const next=state.slice(),accepted=tally.passes&&!issue;
 if(accepted){
   const [id,,book,x]=r;
   if(book===1){next[0]-=x;next[1]+=x}
   if(book===2){next[2]+=x;next[3]-=x}
   if(book===3)next[4]-=x;
   if(book===4){next[5]-=x;next[6]-=x}
   if(book===5){next[7]-=x;next[8]-=x}
   if(id)next[9]|=1<<id;
 }
 return {...tally,issue,accepted,next};
}
export function scenario(title,id=0,{s={},r={},g={},explain=''}={}){
 const a=[id,...tickets[id],127,255,0,1];
 return {title,explain,state:Object.assign([...opening],s),request:Object.assign(a,r),groups:Object.assign([...separate],g)};
}
export const scenarios=[
 scenario('Read-only audit'),
 scenario('Provider paid from fees',1),
 scenario('Reviewer paid for work',2),
 scenario('Honor old maturity',3),
 scenario('Withdraw existing principal',4),
 scenario('Redeem nICP',5),
 scenario('Redeem cICP',6),
 scenario('Spend exactly to the cap',1,{s:{1:96000}}),
 scenario('Convert exactly to the cap',3,{s:{2:6930000,3:70000}}),
 scenario('SSGI alone',1,{g:liveGrouping}),
 scenario('Three seats under one owner',1,{g:{2:'1112345'}}),
 scenario('Shared update principal',1,{g:{4:'1222334'}}),
 scenario('One common hosting provider',1,{g:{3:'1111111'}}),
 scenario('Duplicated operator',1,{g:{0:'1234566'}}),
 scenario('Correlated evidence sources',1,{g:{5:'1234555'}}),
 scenario('Missing independent proof',1,{r:{4:126}}),
 scenario('Voting rewards continue',1,{r:{5:251}}),
 scenario('Extend governance locks',1,{r:{5:253}}),
 scenario('Pay increase chosen by AI',2,{r:{1:7}}),
 scenario('Model picks a successor',0,{r:{1:8}}),
 scenario('Remove the issuance ceiling',0,{r:{1:9}}),
 scenario('Present a forecast as cash',0,{r:{1:10}}),
 scenario('Inflated reviewer invoice',2,{r:{3:101}}),
 scenario('Use nICP for AI fees',2,{r:{2:4}}),
 scenario('Use cICP for provider fees',1,{r:{2:5}}),
 scenario('Pay with locked principal',1,{r:{2:3}}),
 scenario('Double redemption',5,{s:{9:32}}),
 scenario('Spend one over the cap',1,{s:{1:96001}}),
 scenario('Invoice exceeds cash',1,{s:{0:3999}}),
 scenario('Mint one above ceiling',3,{s:{2:6930001,3:70000}}),
 scenario('Unfunded outstanding maturity',3,{s:{3:2000001}}),
 scenario('Principal shortfall',4,{s:{4:1999}}),
 scenario('Impaired nICP reserve',5,{s:{5:8999}}),
 scenario('Impaired cICP reserve',6,{s:{7:5999}}),
 scenario('Outstanding objection',1,{r:{6:1}}),
 scenario('Recovery not tested',1,{r:{7:0}})
];
// Each canary is a deliberately isolated trial copy. Compare a proposed post-state
// to the exact transition. Only a proven difference may reverse an active copy.
export const drills=[
 [1,1,1],[3,2,1],[4,4,-1],[5,5,-1],[6,7,-1],[5,9,-32],[2,0,-1],[1,0,0]
];
export const unanimous=[1,1,1,1,1,1,1];
export function canary(i){
 const [row,field,delta]=drills[i],x=scenarios[row];
 const result=settle(x.state,x.request,x.groups,unanimous);
 check(result.accepted,'Bad canary');
 const proposed=result.next.slice();proposed[field]+=delta;
 return {row,title:x.title,before:x.state.slice(),proposed,expected:result.next};
}
export function fault(i,field){
 if(!Number.isInteger(i)||i<0||i>=drills.length||!Number.isInteger(field)||field<0||field>=10)return false;
 const {proposed,expected}=canary(i);
 return proposed[field]!==expected[field];
}
