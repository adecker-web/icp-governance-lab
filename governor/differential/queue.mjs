import {read,connect} from './api.mjs';
import {END} from '../trial/core.mjs';
import {appendFileSync,existsSync} from 'node:fs';
const current=Math.floor(Date.now()/1000);
let pending=0;
if(current<END){
 const {items,h}=await read(await connect());
 if(Math.abs(Number(h.clock)-current)>300||Number(h.finish)!==END)throw Error('Invalid observer clock');
 for(const x of items){
   if(x.example||!x.score.at||x.packet||Number(x.seen)+1209600<current)continue;
   if(![x.old,x.next].every(v=>/^[0-9a-f]{40}$/.test(v)))throw Error('Bad version');
   if(!existsSync('differential/results/'+x.id+'-'+x.old+'-'+x.next+'.csv'))pending++;
 }
}
console.log('Pending paired releases',pending);
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'pending='+pending+'\n');
