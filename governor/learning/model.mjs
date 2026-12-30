// Probabilities are integer basis points. Group 2 has priority over group 1.
export const groups=['Routine','Existing warning','Repeatable difference'];
export const group=(f,j)=>j>f?2:j>=400?1:0;
const need=x=>{if(!x)throw Error('Invalid calibration input')};
export function adjust(j,g,n,y){
 need([j,g,n,y].every(Number.isSafeInteger)&&j>0&&j<10000&&g>=0&&g<3&&y>=0&&y<=n&&n<=512);
 const raw=Math.floor((2*(20*j+10000*y)+20+n)/(2*(20+n)));
 return Math.min(9999,j+100,Math.max(g===2?400:1,j-100,raw));
}
export function predict(prior,base,version,freeze,updates){
 need([prior,base,freeze].every(Number.isSafeInteger)&&freeze>0&&prior>0&&
   (base===prior||base===Math.min(9999,prior+400)));
 const band=group(prior,base),known=new Set(),ids=[];
 let hits=0;
 for(const x of updates){
   need(x.id&&x.version&&!known.has(x.version)&&x.at>0&&[0,1].includes(x.y)&&[0,1,2].includes(x.band));
   known.add(x.version);
   if(x.at>=freeze||x.version===version||x.band!==band)continue;
   ids.push(String(x.id));hits+=x.y;
 }
 return {band,freeze,ids,hits,chance:adjust(base,band,ids.length,hits)};
}
