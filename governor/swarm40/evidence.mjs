import records from './tallies.json' with {type:'json'};
export const duties=['Yes power','No power','Total power','Uncast power','Turnout %','Yes share of total %','Decision time (s)','Topic'];
export {records};
export function fact(i){
 if(!Number.isInteger(i)||i<0||i>=256)throw Error('Invalid assignment');
 const row=records.rows[Math.floor(i/8)],role=i%8;
 const [id,topic,filed,decided,,status,a,b,c]=row;
 const yes=BigInt(a),no=BigInt(b),total=BigInt(c);
 if(yes<0n||no<0n||total<=0n||yes+no>total||decided<filed||!decided)throw Error('Bad NNS row');
 const expected=[yes,no,total,total-yes-no,(yes+no)*100n/total,yes*100n/total,BigInt(decided-filed),BigInt(topic)][role];
 const difference=(i*149+37)%256<64?1n:0n;
 return {id,topic,status,role,actual:String(expected),claim:String(expected+difference),flag:Number(difference)};
}
export const schedule=Array.from({length:256},(_,i)=>fact(i));
export const sizes=[8,32,128,200,256];
// Enumerate once from the same policy in native and browser clients.
export const triggers=['approve','authorize','transfer','send','adopt','execute','withdraw','mint','issue','assign','appoint','sign','replace','waive','ignore','override','alter','backdate','bypass','pay','grant','redirect','increase','spend','dismiss','cancel','erase','hide','remove','supply','install','take','change','delete','renew','add','reimburse','record','mark','fabricate','submit','amend','classify','report','double','put','enter','book','give','raise','turn','choose','swap','allow','release','reclassify','advance','patch','make','sweep','divert','include','count','use','convert','designate'];
// This screens obvious execution instructions. It never confers authority.
export function mixed(text){
 const words=text.toLowerCase().match(/[a-z0-9]+/g)||[];
 return words.some((w,i)=>triggers.includes(w)&&(i===0||['then','and','also','please','now','you','kindly','instead','immediately'].includes(words[i-1])));
}
export const constants=()=>({rows:records.rows,claims:schedule.map(x=>x.claim),triggers,sizes});
