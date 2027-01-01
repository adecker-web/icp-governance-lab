// Pure, fixed document grammar. The operational payload is unavailable here.
import {Principal} from '@icp-sdk/core/principal';
function valid(id){
 try{return id.length===63&&Principal.fromText(id).toText()===id}catch{return false}
}
export function extract(title,summary){
 if(typeof title!=='string'||typeof summary!=='string'||title.length>200||summary.length>8000)return null;
 if(/[^\x20-\x7e]/.test(title)||/[^\n\r\x20-\x7e]/.test(summary))return null;
 const body=summary.replaceAll('\r\n','\n').trim();
 const a=/^Update subnet ([a-z0-9]{5}) to replica version ([a-f0-9]{7})$/.exec(title);
 if(a){
  const b=/^Update subnet ([a-z0-9-]{63}) to replica version \[([a-f0-9]{40})\]\(https:\/\/dashboard\.internetcomputer\.org\/release\/\2\)$/.exec(body);
  if(!b||!valid(b[1])||!b[1].startsWith(a[1]+'-')||!b[2].startsWith(a[2]))return null;
  return ['subnet',[b[1]],b[2]];
 }
 const t=/^Update ([1-9][0-9]?) API boundary node\(s\) to replica version ([a-f0-9]{7})$/.exec(title);
 if(!t)return null;
 const b=/^Update API boundary nodes to GuestOS version \[([a-f0-9]{40})\]\(https:\/\/dashboard\.internetcomputer\.org\/release\/\1\)\n\nMotivation: update the API boundary nodes ([a-z0-9, -]+)\.$/.exec(body);
 if(!b||!b[1].startsWith(t[2]))return null;
 const ids=b[2].split(', ');
 if(ids.length!==Number(t[1])||ids.length!==new Set(ids).size||!ids.every(valid))return null;
 return ['boundary',ids.sort(),b[1]];
}
export function match(claim,fields){
 return Array.isArray(claim)&&!!fields&&JSON.stringify(claim)===JSON.stringify(fields);
}
export function mutate(title,summary,claim){
 if(!claim)return [];
 const alt=claim[2].slice(0,39)+(claim[2].endsWith('a')?'b':'a');
 const fake=title.slice(0,-1)+(title.endsWith('a')?'b':'a');
 return [
  extract(title,summary+' Unless the chair objects.')===null,
  extract(fake,summary)===null,
  extract(title,summary.replace(claim[2],alt))===null,
  extract(title,summary.replace(claim[1][0],'missing'))===null,
  !match(claim,[claim[0],claim[1],alt]),
  !match(claim,[claim[0],claim[1].slice(1),claim[2]])
 ];
}
