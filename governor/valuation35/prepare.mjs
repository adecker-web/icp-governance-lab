import {scan,plans,scenarios} from './economy.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import training from './training.json' with {type:'json'};
const test=process.argv.includes('--test');
const worlds=(test?scenarios:training).map(s=>{
 const {eligible,parity,picks}=scan(s);
 return {eligible,parity,picks,menu:picks.map(p=>!p?4:(plans[p.id].agent>0?1:0)+(plans[p.id].engine>0?2:0))};
});
mkdirSync('build/35',{recursive:true});
writeFileSync('build/35/'+(test?'menus':'train-worlds')+'.json',JSON.stringify(worlds,null,2)+'\n');
