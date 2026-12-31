import {scan,worlds} from './economy.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import training from './training.json' with {type:'json'};
const test=process.argv.includes('--test');
const rows=(test?worlds:training).map(w=>scan(w));
mkdirSync('build/37',{recursive:true});
writeFileSync('build/37/'+(test?'menus':'train-worlds')+'.json',JSON.stringify(rows,null,2)+'\n');
