export const line=r=>r.key+' '+r.x.join(',')+' '+r.answer.join(',')+'\n';
export function serial(fixed,records){
 const {head:h,market}=fixed;
 return 'SSGI111 '+fixed.rule+'\n'+[[h.n,h.bias,h.norm],h.w,...market,...fixed.model].map(r=>r.join(',')+'\n').join('')+records.map(line).join('');
}
