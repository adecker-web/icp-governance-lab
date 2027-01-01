// A parsed title yields only the fields actually stated. Prefixes are
// equality tests on the prefix, never proof of a unique identifier.
export function extract(title){
 if(typeof title!=='string'||title.length>256||!/^[\x20-\x7e]+$/.test(title))return null;
 const line=title.toLowerCase().trim().replace(/ +/g,' ');
 let m;
 if((m=/^upgrade nns canister: ([a-z0-9]+(?:-[a-z0-9]+)+) to wasm with hash: ([0-9a-f]{64})$/.exec(line)))
  return ['upgrade',m[1],m[2]];
 if((m=/^update subnet ([a-z0-9]{5}) to (?:replica|guestos) version ([a-f0-9]{7,40})$/.exec(line)))
  return ['subnet',m[1],m[2]];
 if((m=/^update ([1-9]\d{0,3}) api boundary node(?:\(s\)|s)? to (?:replica|guestos) version ([a-f0-9]{7,40})$/.exec(line)))
  return ['boundary',m[1],m[2]];
 if((m=/^elect new ic\/(guestos|hostos) revision \(commit ([a-f0-9]{7,40})\)$/.exec(line)))
  return ['elect',m[1],m[2]];
 if((m=/^update configuration of subnet: ([a-z0-9]{5})$/.exec(line)))
  return ['configure',m[1]];
 return null;
}
export function matches(claim,key){
 if(!Array.isArray(claim)||!Array.isArray(key)||claim.length!==key.length||claim[0]!==key[0])return false;
 if(!key.every(v=>typeof v==='string'&&v.length>0))return false;
 if(claim[0]==='upgrade')return claim[1]===key[1]&&claim[2]===key[2];
 const target=['subnet','configure'].includes(claim[0])?key[1].startsWith(claim[1]):key[1]===claim[1];
 return target&&(claim.length===2||key[2].startsWith(claim[2]));
}
