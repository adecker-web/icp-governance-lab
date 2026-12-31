import {scan,plans,worlds} from './economy.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import training from './training.json' with {type:'json'};
const test=process.argv.includes('--test');
const rows=(test?worlds:training).map(s=>{
 const {eligible,hits,dual,annual,picks}=scan(s);
 return {eligible,hits,dual,annual,picks,menu:picks.map(r=>!r?4:Number(plans[r.id].agent>0)+2*Number(plans[r.id].cloud>0))};
});
mkdirSync('build/36',{recursive:true});
writeFileSync('build/36/'+(test?'menus':'train-worlds')+'.json',JSON.stringify(rows,null,2)+'\n');
