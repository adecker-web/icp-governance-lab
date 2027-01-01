// Controlled examples use local identifiers, never real signing or execution calls.
export const synthetic=[
 {name:'Independent swaps',kind:'members',bundle:[[1,2,3],[2,1,1,4,1],[2,1,1,5,2]],labels:['Replace node 1 with 4','Replace node 2 with 5']},
 {name:'Competing removals',kind:'members',bundle:[[1,2,3],[2,1,1,4,1],[2,1,1,5,1]],labels:['Replace node 1 with 4','Replace node 1 with 5']},
 {name:'Dependent swaps',kind:'members',bundle:[[1,2],[2,1,1,3,1],[2,1,1,4,3]],labels:['Replace node 1 with 3','Replace node 3 with 4']},
 {name:'Competing revisions',kind:'guest',bundle:[[1],[1,2],[1,3]],labels:['Set revision 2','Set revision 3']},
 {name:'Rollout and rollback',kind:'engine',bundle:[[1,2,4000],[0,1,2,10000],[0,2,3,2000],[0,2,3,0]],labels:['Complete 1 to 2','Start 2 to 3 at 20%','Roll back 3 to 2']},
 {name:'Four changes',kind:'members',bundle:[[1,2,3],[2,1,1,4,1],[2,1,1,5,4],[2,1,1,6,2],[2,1,1,7,3]],labels:['Replace 1 with 4','Replace 4 with 5','Replace 2 with 6','Replace 3 with 7']}
];
export const bad=[[],[[1]],[[0],[1,1]],[[1],[1,2],[2,1,0,3]],[[1],[3,2]],[[1],[1,0]],[[1,1],[2,1,0,3]],
 [[1],[2,1,1,1,1]],[[1,2,0],[0,1,2,10001]],[[1],[1,2],[1,3],[1,4],[1,5],[1,6]]];
