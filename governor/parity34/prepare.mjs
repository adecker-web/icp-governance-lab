import {cases,search,solve} from './economy.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('build/34',{recursive:true});
if(process.argv.includes('--test')){
 writeFileSync('build/34/worlds.json',JSON.stringify(solve()));
}else{
 // Separate training inputs. Mandates can independently exclude a proposal family.
 const train=[42500,46300,48200,49150,49500,49900,51400,52000].map((n,i)=>{
   const s=['Training '+i,...cases[0].slice(1)];s[1]=n;s[2]=i%2?.99:1.015;
   const {mask,picks}=search(s);
   return {s,mask,picks:picks.slice(0,4)};
 });
 writeFileSync('build/34/train-worlds.json',JSON.stringify(train,null,2)+'\n');
 console.log('Training menus',train.map(x=>x.mask));
}
