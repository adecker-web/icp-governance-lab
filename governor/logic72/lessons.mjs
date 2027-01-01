// SSGI simulator. Terms have stipulated meanings only in this exercise.
// The learner receives the observations, never a class number.
const vocabulary=[
 ['authorization is signed','the restriction is cleared','the audit is complete','authorization is unsigned','the restriction remains','the audit is incomplete'],
 ['the permit is signed','the hold is lifted','the review is finished','the permit is unsigned','the hold is active','the review is unfinished'],
 ['consent is recorded','the ban has ended','the report is filed','consent is absent','the ban is active','the report is missing'],
 ['the signature is present','the stay has expired','the inspection is done','the signature is missing','the stay is active','the inspection is pending'],
 ['written approval exists','the block has ended','the auditor has signed off','written approval is absent','the block remains','the auditor has yet to sign off'],
 ['the chair has signed','the order is lifted','the audit is on file','the chair has yet to sign','the order remains','the audit is outstanding']
];
export function lessons(){
 return vocabulary.flatMap(row=>row.map((term,i)=>({term,replies:[1,2,4].map(s=>Number(Boolean(s&(1<<(i%3)))!==(i>=3)))})));
}
