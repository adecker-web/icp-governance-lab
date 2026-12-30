import {history7} from './rapid/history.mjs';
import {history} from './impact/history.mjs';
import {build} from 'esbuild';
import fs from 'node:fs';
import {Principal} from '@icp-sdk/core/principal';
const target='deploy/dashboard/site';
const id=process.env.OBSERVER_ID||JSON.parse(fs.readFileSync('deploy/observer/.icp/data/mappings/ic.ids.json'))['governance-observer'];
if(Principal.fromText(id).toText()!==id)throw Error('Invalid observer ID');
fs.mkdirSync(target,{recursive:true});
for(const name of ['index.html','style.css','mark.svg','_headers'])fs.copyFileSync('ui/'+name,target+'/'+name);
await build({entryPoints:['ui/app.mjs'],bundle:true,minify:true,format:'iife',platform:'browser',target:'es2022',
  define:{REPLAY7:JSON.stringify(history7(fs.readFileSync('rapid/replay.csv','utf8'))),REPLAY6:JSON.stringify(history(fs.readFileSync('impact/replay.csv','utf8'))),OBSERVER_ID:JSON.stringify(id)},outfile:target+'/app.js',legalComments:'eof'});
