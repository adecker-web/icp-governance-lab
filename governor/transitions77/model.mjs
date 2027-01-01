// Model inputs are integers. All probabilities use basis points.
export const methods=['lab','noGen2','family','pooled','requested','unchanged'];
const integer=n=>Number.isSafeInteger(n)&&n>=0;
export function simulate(v){
 if(!Array.isArray(v)||!v.length||!v.every(integer))return [0];
 const [k,a,b,c,d,e,f]=v;
 if(k===3&&v.length===1)return [2];
 if(k===1&&v.length===3&&a&&b)return [1,b];
 if(k===0&&v.length===7&&a&&b&&d&&e&&c<=10000&&f<=10000&&
   ((a===d&&b===e)||(c===0&&d===a)||(c===10000&&d===b)))return [1,d,e,f];
 if(k!==2||!a||b+c===0||v.length!==4+a+b+c||v.length>260)return [0];
 const before=v.slice(4,4+a),add=v.slice(4+a,4+a+b),remove=v.slice(4+a+b);
 if(![before,add,remove].every(arr=>arr.every((x,j)=>x>0&&(!j||arr[j-1]<x))))return [0];
 if(remove.some(x=>!before.includes(x))||add.some(x=>before.includes(x)))return [0];
 const result=[...before,...add].filter(x=>!remove.includes(x)).sort((x,y)=>x-y);
 return result.length?[1,...result]:[0];
}
const valid=x=>x.length===3&&x.every(integer)&&x[0]<3&&x[1]<6&&x[2]<16;
function levels([k,c,g]){const j=k*6+c;return [0,1+k,4+j,22+j*16+g]}
export function fit(rows){
 const model=Array(620).fill(0);
 for(const [a,b,c,y] of rows){
  if(!valid([a,b,c])||(y!==1&&y!==0))throw Error('Invalid training row');
  for(const j of levels([a,b,c])){model[2*j]++;model[2*j+1]+=y}
 }
 return model;
}
export function forecast(model,x){
 if(!valid(x))return [];
 const [i,k,c,g]=levels(x);
 const shrink=(j,p,n)=>Math.floor((model[2*j+1]*10000+n*p)/(model[2*j]+n));
 const pooled=shrink(i,5000,2),family=shrink(k,5000,2),context=shrink(c,family,8);
 // Do not credit the encoder for a constant partition.
 const lab=model[2*g]===model[2*c]?context:shrink(g,context,8);
 return [lab,context,family,pooled];
}
export const serialize=(tag,m)=>'SSGI77 '+tag+'\n'+m.join(',')+'\n';
