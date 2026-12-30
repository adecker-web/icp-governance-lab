// A deterministic control. Never used by either governor.
export const seed={id:'145764',old:'d3a3e2bbf45554f2bd8164b877df31f9ff758740',next:'9d7a33f0c51d4e5a6d2cc6832e20944fd85abc24',progress:1,executed:1797589464};
export const valid=u=>Boolean(u&&[u.old,u.next].every(s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s))
 &&Number.isFinite(u.progress)&&u.progress>=0&&u.progress<=1);
export const signal=s=>s==='Split changed'||s==='Start mismatch';
export function transition(prev,current){
 if(!valid(prev)||!valid(current))return 'Unknown';
 if(prev.progress>0&&prev.progress<1){
    return prev.old!==current.old||prev.next!==current.next?'Split changed':'No flag';
 }
 const active=prev.progress===0?prev.old:prev.next;
 return active!==current.old?'Start mismatch':'No flag';
}
