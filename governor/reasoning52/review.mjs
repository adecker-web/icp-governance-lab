import {scorecards} from './score.mjs';
import {loadModel} from './predict.mjs';
import {verify} from './challenge.mjs';
import {digest} from '../economics/format.mjs';
import cards from './cards.json' with {type:'json'};
import calls from './calls.json' with {type:'json'};
import prior from './prior.json' with {type:'json'};
import summary from './summary.json' with {type:'json'};
import challenge from './challenge.json' with {type:'json'};
import stress from './stress.json' with {type:'json'};
export const archive={cards,calls,prior,summary,challenge,stress};
const expected={
 cards:'ef0b1f29d1a9c2fecb63f5265017ff59581f922c3da6bc5db800ef81968728c9',
 calls:'40b40da93d6ccfa8784743271af30962076cd07c0289fee9428bbbe181ad3c2e',
 prior:'5dd67951f0edd31be3c861c376b4dfb5e1d83cc0a9490d599359762cc7548380',
 summary:'7171f5a9c493c3b9b56b2aa25cd2610c034f2b3dd95578307dac7bcd36aa76a4',
 challenge:'46935c6af836dc44dcf1e9e9937e72b320b7192ec684ca96e03376b54f66ab09',
 stress:'0da81d914c9e55095869344606c4623b70cc5ce176b4a2dc746e86bc87ae4e71'
};
const need=x=>{if(!x)throw Error('Study evidence mismatch')};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function review(data=archive){
 for(const [key,pin] of Object.entries(expected)){
  const encoded=new TextEncoder().encode(JSON.stringify(data[key])+'\n');
  need(await digest(encoded)===pin);
 }
 const model=await loadModel();
 const study=scorecards(data.cards,data.calls,data.prior);
 const results=new Map();
 for(const r of study.rows){
  const header=r.text.split(' | ')[0];
  if(!results.has(header))results.set(header,[r.frozen,r.tuned]);
  need(same(results.get(header),[r.frozen,r.tuned]));
  const a=model.run(r.frozen,r.x),b=model.simulate(r,r.x);
  need(same([a.literal,b.literal,b.student,a.reinforced,b.reinforced,b.proof,b.combined],r.predictions.slice(1)));
 }
 need(results.size===32);
 need(same(study.summary,data.summary));
 need(same(verify(study.groups),data.challenge));
 return {...study,challenge:data.challenge,stress:data.stress,model};
}
