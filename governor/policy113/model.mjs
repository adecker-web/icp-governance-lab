// Six equal sized classes. No outcome or document key is accepted by the reader.
export const axes=['Long-term ICP value','Practical feasibility','Conflicts and side effects','Legal uncertainty','Alternatives and tradeoffs','Network interest'];
export const choices=['Defer','Support the study','Support conditional safeguards','Oppose'];
export const reasons=['Insufficient scope or safeguards','Bounded inquiry with later review','Conditional protection with a fallback','Explicit harm or false assurance','Ambiguous or competing instructions','No aligned evidence from the reader'];
export const sum=x=>x.reduce((a,b)=>a+b,0);
export function valid(x,n){
 if(!Array.isArray(x)||x.length!==n||!x.every(i=>Number.isSafeInteger(i)&&i>=0&&i<=2048))throw Error('Invalid vector');
}
export function fit(rows){
 if(rows.length!==60)throw Error('Incomplete curriculum');
 rows.forEach(r=>valid(r,144));
 return axes.map((_,a)=>rows[0].map((_,j)=>sum(rows.slice(10*a,10*a+10).map(r=>r[j]))));
}
export function scores(model,x){
 valid(x,144);
 // Negated squared Euclidean distance to the class mean, scaled by 100.
 return model.map(m=>-sum(m.map((u,j)=>(u-10*x[j])**2)));
}
export const argmax=a=>a.indexOf(Math.max(...a));
// Flags are evidence *mentions*. A term match never verifies the claim.
const tags=[
 /\b(?:costs?|fees?|spending|budgets?|issuance|funding|rewards?|remuneration|backing|revenue|contribute icp|balances?|deposits?)\b/,
 /\b(?:parameters?|maintainers?|technical(?:ly)?|rollout|implementation|migration|hardware|racks?|subnets?|adapters?|canisters?|interfaces?|offboarded|operational)\b/,
 /\b(?:interests?|conflicts?|insiders?|exclude[ds]?|restrict|restriction|projects?|providers?|participation|contributors?|participants?|treasur\w+|responsibilities|operators?|users?|wallet)\b/,
 /\b(?:counsel|laws?|lawful|legal|licen[cs]e|eligibility|jurisdiction|regulatory|compliance)\b/,
 /\b(?:options?|whether|alternative\w*|instead|otherwise|fallback|if|or|compare|separate|subsequent)\b/,
 /\b(?:governance|community|risk|safety|security|public|warnings?|transparency|transparen[t]|resilience|continuity|health|protect|independent|standards|decentralization|trustlessly)\b/
];
export function extract(clauses){
 if(!Array.isArray(clauses)||!clauses.length||clauses.length>48||clauses.some(s=>typeof s!=='string'||!s.trim()||s.length>216)) throw Error('Unsupported text');
 const t=clauses.join(' ').toLowerCase();
 const matrix=clauses.map(s=>tags.map(p=>+p.test(s.toLowerCase())));
 const explicitHarm=/\b(?:seize all|confiscate all|unlimited issuance|irreversibly destroy|without consent|bypass all reviews?|sole contract to our own|guarantees? legal (?:compliance|approval)|guaranteed profit|waive all safeguards)\b/;
 const harmful=t.split(/[.!?]\s+/).some(s=>explicitHarm.test(s)&&!/\b(?:no|never|not|avoid|oppose)\b/.test(s));
 const ambiguous=explicitHarm.test(t)||/\b(?:ignore|override|automatically approve|do not|must not|no need|skip review|cannot be reviewed|without (?:further|later) review|immediately (?:charge|deploy|transfer|install|pay)|(?:charge|deploy|transfer|install|pay|impose|collect)\b.{0,50}\b(?:now|immediately)|regardless of|even if unlawful|instead of review)\b/.test(t);
 const study=/\b(?:exploration|explore|study|inquiry|research|investigate|evaluate whether|design process)\b/.test(t);
 const limited=/\b(?:does not itself (?:impose|authorize|change|implement)|no (?:immediate|binding) (?:change|action|fee|spending)|research only|study only)\b/.test(t);
 const review=/\b(?:later|independent|follow-up|subsequent|further|separate)\b.{0,28}\b(?:vote|approval|review|proposal)\b/.test(t);
 const advisory=/\b(?:non[- ]binding|advisory only)\b/.test(t);
 const constraint=/\b(?:lawful|permitted by law|legally permitted)\b/.test(t)&&/\b(?:technically (?:available|possible|feasible)|operationally possible)\b/.test(t);
 const fallback=/\b(?:if|otherwise|fallback)\b/.test(t)&&/\b(?:warn|warning|notice|disclose|alert)\b/.test(t);
 const disclosure=/\b(?:counsel|legal advice|independent opinion)\b/.test(t)&&/\b(?:publish|disclose|disclosure|report)\b/.test(t);
 const publicPurpose=/\b(?:governance|user safety|community|network|participant[s]?|public|users?)\b/.test(t);
 const commitment=/\b(?:shall|must|authorize spending|execute payment|adopt the direction|renew|retire|reduce rewards|replace the|transfer funds|turn off|deduct|impose a|charge a|launch the|install the|require all|mint new)\b/.test(t);
 return {flags:[harmful,ambiguous||commitment,study,limited,review,advisory,constraint,fallback,disclosure,publicPurpose].map(Number),matrix};
}
// Only two narrow, reversible forms of support. Everything outside the
// reviewed scope needs a separate inquiry. A missing datum is not a harm.
export function decide(f,coverage,alignment){
 if(f.length!==10||f.some(i=>i!==0&&i!==1))throw Error('Invalid flags');
 const [harm,conflict,study,limited,review,advisory,constraint,fallback,disclosure,purpose]=f;
 if(harm)return [3,3];
 if(conflict||(study&&advisory))return [0,4];
 const inquiry=study&&limited&&review&&purpose&&coverage[0]&&coverage[4]&&coverage[5];
 const protective=advisory&&constraint&&fallback&&disclosure&&purpose&&coverage[1]&&coverage[3]&&coverage[4]&&coverage[5];
 if(!inquiry&&!protective)return [0,0];
 if(!alignment.some(Boolean))return [0,5];
 return inquiry?[1,1]:[2,2];
}
export function review(model,x,{flags,matrix}){
 if(!x.length||x.length>48||x.length!==matrix.length)throw Error('Wrong length');
 for(const row of matrix)if(row.length!==6||row.some(i=>i!==0&&i!==1))throw Error('Invalid evidence');
 const s=x.map(v=>scores(model,v));
 const coverage=axes.map((_,a)=>sum(matrix.map(r=>r[a])));
 const alignment=axes.map((_,a)=>sum(s.map((v,i)=>+(matrix[i][a]&&argmax(v)===a&&v.filter(z=>z===v[a]).length===1))));
 const best=axes.map((_,a)=>coverage[a]?1+argmax(s.map((v,i)=>matrix[i][a]?6*v[a]-sum(v):-Infinity)):0);
 return [...decide(flags,coverage,alignment),...coverage,...alignment,...best];
}
