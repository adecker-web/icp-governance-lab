// Inputs are economic assumptions, separate from the policy decision.
export function breakEven(x){
 if(x.length!==5||x.some(z=>!Number.isSafeInteger(z)||z<0||z>1e9)||!x[0]||x[0]>20||x[1]>10000)return [];
 const [n,r,upfront,annual,foregone]=x.map(BigInt);
 let pow=1n,base=1n,annuity=0n;
 for(let i=0n;i<n;i++){
  base*=10000n;pow*=10000n+r;annuity=annuity*(10000n+r)+base;
 }
 return [Number(annual+foregone+(upfront*pow+annuity-1n)/annuity)];
}
