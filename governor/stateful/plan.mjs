// The two learned ranks choose an ordered dependency and a stress pair.
// Every arm uses all six operations, two repeated writes and a single upgrade.
export const dependencies=[[5,0,2],[2,0,5],[5,2,0],[0,2,5],[2,5,0],[0,5,2]];
// Permutations follow the lexical order of the LAST TWO state operations.
export const stress=[[1,3,4],[1,4,3],[3,1,4],[3,4,1],[4,1,3],[4,3,1]];
export function inputs(x){
 return [x.prompt,x.context.split('.')[0]+'. Related: '+Array.from(x.second).slice(8,106).join('')];
}
export function generate(primary,secondary,shape){
 const code=[primary,secondary,shape];
 if(code.some((v,i)=>!Number.isInteger(v)||v<0||v>=(i===2?3:6)))throw Error('Invalid dependency plan');
 const ops=(pre,post)=>[...pre,post[0],6,post[1],post[2],5,2];
 return {code,adaptive:ops(dependencies[primary],stress[secondary]),
    control:ops([0,2,5],[1,3,4]),shape};
}
