// Post-test description only. Use the frozen readings and inspect overlaps.
// The counts measure co-occurrence. No changes to predictions or test rules.
import {accepts} from '../critic59/study.mjs';
export const phrases=[
 'repeal a binding order to initiate',
 'failing proof of the fact that',
 'failing verification by the trustees that'
];
export function patterns(rows,errors){
 const wrong=new Set(errors.map(([s])=>s));
 const bins=phrases.map(s=>({s,seen:0,wrong:0,alone:0,first:null}));
 let total=0,any=0,single=0;
 for(const [i,r] of rows.entries()){
  const bad=new Set(r.ref.clauses.flatMap(c=>[c.v,c.link]).filter(x=>wrong.has(x)));
  const matches=bins.filter(b=>bad.has(b.s));
  for(let w=0;w<4;w++){
   if(accepts(r.ref,w))continue;
   for(const b of matches)b.seen++;
   if(!accepts(r.models.native,w))continue;
   total++;
   if(!matches.length)continue;
   any++;single+=+(bad.size===1);
   for(const b of matches){
    b.wrong++;b.alone+=+(bad.size===1);
    if(bad.size===1&&(!b.first||r.text.length<rows[b.first[0]].text.length))b.first=[i,w];
   }
  }
 }
 return {total,any,single,bins};
}
