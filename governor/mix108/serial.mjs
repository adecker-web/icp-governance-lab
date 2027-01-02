export const line=r=>r.key+' '+r.x.join(',')+' '+r.answer.join(',')+'\n';
export function serial(fixed,records){
 return 'SSGI108 '+fixed.rule+'\n'+fixed.model.map(r=>r.join(',')+'\n').join('')+records.map(line).join('');
}
