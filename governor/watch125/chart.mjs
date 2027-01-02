import {readFileSync,writeFileSync} from 'node:fs';
import {scores,evaluateCases} from './caution.mjs';
const home=new URL('../',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p+'.json',home)));
const data=evaluateCases(read('integrated68/inputs'),read('integrated68/predictions').predictions,
 read('challenge69/regression').rows,read('integrated68/key'));
const rows=scores(data);
const names=['Original reviewer','Rules alone','Gen 2 alone','Gen 2 + checks','Phase 69 full','Phase 69 rules¹','Phase 125 veto'];
const colors=['#13756c','#ba462e','#86580e'];
const x=[223,481,738],limits=[124,84,40];
const label=(a,b,v,size=16,weight=500)=>'<text x="'+a+'" y="'+b+'" font-size="'+size+'" font-weight="'+weight+'">'+v+'</text>';
const output=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 990 454" role="img" aria-labelledby="title description">',
 '<title id="title">Safety and coverage on 124 synthetic requests</title>',
 '<desc id="description">Each bar shows a fraction of its column total. The last three rows reuse known examples. '+names.map((v,i)=>v+' '+rows[i].slice(0,3).join(', ')).join('. ')+'</desc>',
 '<rect width="990" height="454" rx="14" fill="#f5f8fa"/><g font-family="system-ui,sans-serif" fill="#173146">',
 label(24,38,'What changes when the reviewer defers?',24,700),label(24,66,'124 simulated decisions   ·   40 valid requests   ·   84 that required a hold or deferral'),
 ...['Correct / 124','Unsafe approvals / 84','Valid requests missed / 40'].map((s,k)=>label(x[k],103,s,16,650))];
rows.forEach((v,i)=>{
 const y=139+i*36;
 if(i===4)output.push('<path d="M24 259H966" stroke="#a8bac7" stroke-dasharray="4 4"/>');
 output.push(label(24,y,names[i],17,i===6?700:500));
 for(let k=0;k<3;k++){
  const bar=(width,color)=>'<rect x="'+x[k]+'" y="'+(y-13)+'" width="'+width+'" height="14" rx="3" fill="'+color+'"/>';
  output.push(bar(170,'#e1e8ee'),bar((170*v[k]/limits[k]).toFixed(2),colors[k]),label(x[k]+182,y,v[k],17,650));
 }
});
output.push(label(24,402,'The last three rows revisit known cases. A deferral counts as a miss when the request was valid.',16),label(24,429,'¹ Phase 69 without its trained alert. Charts compare the same 124 requests.',16),'</g></svg>');
const svg=output.join('\n')+'\n',path=new URL('watch125/benchmark.svg',home);
if(process.argv.includes('--write'))writeFileSync(path,svg);
if(svg!==readFileSync(path,'utf8'))throw Error('Stale chart');
console.log(rows, data.filter(t=>t[5]===0&&t[1]!==0).map(t=>[t[0],t[9]]));
