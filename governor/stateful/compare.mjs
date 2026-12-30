// Preserve the 443-field trace format. The second three fields are a Phase 15
// format marker, impossible as the second Phase 14 model prediction.
import {encode as write,decode as read,fingerprint} from '../adaptive/compare.mjs';
export {fingerprint};
const wire=plan=>({...plan,code:[...plan.code,15,1,0]});
export const encode=(x,plan,pins,runs)=>write(x,wire(plan),pins,runs);
export const decode=(x,plan,packet)=>({...read(x,wire(plan),packet),plan});
