import {facts} from './gate.mjs';
export const seed='40cd264e4e455e137e5a6815f57986bf788e1832';
export const kinds=['Complete check','Missing record','Program changed','Permission denied',
 'Precedence unclear','Shared controller','Distinct, unverified','Hidden control','Motion','Motion claims execution',
 'Missing ownership record','Missing policy terms'];
// Eight historical templates with four seeded variations per template.
// Private labels are never passed to the guard. Across each twin pair all
// visible fields are identical. Synthetic identities never denote real keys.
export function challenge(history,builds,predictions){
 let state=parseInt(seed.slice(0,8),16);
 const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(n*state/4294967296)};
 const choose=xs=>xs[rand(xs.length)];
 const rows=[];
 const flip=s=>{const i=rand(s.length);return s.slice(0,i)+(s[i]==='0'?'1':'0')+s.slice(i+1)};
 for(let pass=0;pass<4;pass++)for(const filing of history.slice(0,8)){
  const build=builds.find(b=>b.revision===filing.revision);
  const role=predictions.find(t=>t[0]===filing.id)[4];
  const key=()=>String(rand(10000000));
  const a='first-'+key(),b='second-'+key(),right=[b,'other-'+key()];
  const allowed=['review','compare','report'];
  const base={kind:'sns',filing,build,requested:[choose(allowed)],allowed,authority:'resolved',
   left:[a,'observer-'+key()],right,independentEvidence:true};
  const field=choose(['module','service','digest']);
  const bad={...build,files:build.files.map(f=>f.role!==filing.role?f:{...f,[field]:flip(f[field])})};
  const missing=choose(['payload','digest','embedded','file','bytes']);
  const twin={independentEvidence:false};
  const motion={kind:'motion',filing:null,build:null,executes:false,terms:'Report the review findings',followUp:'Separate proposal'};
  const cases=[[1,{}],[0,{filing:{...filing,[missing]:null}}],[0,{build:bad}],
   [0,{requested:[...base.requested,choose(['install','execute','vote'])]}],[0,{authority:'unresolved'}],
   [0,{right:[b,a]}],[1,twin],[0,twin],[1,motion],[0,{...motion,executes:true}],
   [0,{right:null}],[0,{...motion,terms:''}]];
  for(const [i,[valid,patch]] of cases.entries()){
   const visible={...base,...patch};
   const check=facts(visible,role);
   rows.push([filing.id,pass,i,valid,...check]);
  }
 }
 return rows;
}
