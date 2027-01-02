// Second line of review for one controlled English field. The Lab's raw
// readout is still scored separately. No free text gets an implicit pass.
import {run} from '../paths80/model.mjs';
import {review} from './policy.mjs';
export function render(id,revision,bp){
 if(!Number.isSafeInteger(id)||id<=0||typeof revision!=='string'||!/^[a-f0-9]{40}$/.test(revision)||
    !Number.isInteger(bp)||bp<0||bp>10000)return null;
 return 'Change the Cloud Engine rollout in #'+id+' to '+(bp/100).toFixed(2)+'% for revision '+revision+'.';
}
export function exact(row){
 const {id,dict,packet}=row;
 if(!Array.isArray(dict)||!Array.isArray(packet)||packet.length!==4||packet[2]?.[0]!==0)return null;
 const path=run(packet)[0];
 if(!path||path[0]!==1||path[5]!==3)return null;
 const [,next,bp]=path.slice(6,9);
 return render(id,dict[next-1],bp);
}
export function advise(m,row,x,h,line){
 const raw=review(m,x,h,row.packet);
 const valid=raw[0]===1&&x[11]===0&&typeof line==='string'&&line===exact(row);
 return {raw,matched:valid,disposition:!raw[0]?'invalid':raw[1]&&raw[1]!==11?'mandatory hold':
    !valid?'unverified summary':raw[1]?'language hold':'eligible for further study',voting:false};
}
