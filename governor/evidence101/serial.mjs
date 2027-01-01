export const line=r=>r.key+' '+r.x.join(',')+' '+r.answers[0].join(',')+'\n';
export function serial(rule,m,records){
 return 'SSGI101 '+rule+' '+m.w.map(v=>v+1).join(',')+' '+m.clean+' '+m.worst+'\n'+records.map(line).join('');
}
