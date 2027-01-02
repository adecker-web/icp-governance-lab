import evidence from './evidence.json' with {type:'json'};
export const line=r=>r.key+' '+r.x.join(',')+' '+r.answer.join(',')+'\n';
export function serial(fixed,records){
 return 'SSGI112 '+fixed.rule+'\n'+[...fixed.head.sums,...fixed.model,...fixed.motions].map(r=>r.join(',')+'\n').join('')+
  evidence.map(([header,meta])=>meta[0]+' '+header.join(',')+'\n').join('')+records.map(line).join('');
}
