// Reference path independent of the deployed solver. Use exact integer computations.
export const domains=['Internet Computer','Blockchain','Computer science'];
export const names=['ICP → cycles','Uncast voting power','Stale write','Canister runway','UTXO fee','Gas cost','Quorum deficit','Gross issuance','Shortest path','Critical path','Maximum flow','LRU misses','Insufficient evidence','Deferred'];
export const units=['cycles','power','balance','days','sats','gwei','weight','tokens','distance','time','capacity','misses','',''];
function flow(edges){
 // Edmonds–Karp, compared to the four possible cuts in Wasm.
 const c=Array.from({length:4},()=>[0,0,0,0]);
 for(const [i,j,v] of edges)c[i][j]=v;
 let total=0;
 for(;;){
   const q=[0],p=[0,-1,-1,-1];
   for(const a of q)for(let b=0;b<4;b++)if(c[a][b]>0&&p[b]<0){p[b]=a;q.push(b)}
   if(p[3]===-1)return total;
   let cap=Infinity;
   for(let a=3;a;a=p[a])cap=Math.min(cap,c[p[a]][a]);
   for(let a=3;a;a=p[a]){c[p[a]][a]-=cap;c[a][p[a]]+=cap}
   total+=cap;
 }
}
export function solve(k,x){
 if(k===12||k===13)return 0;
 if(!Array.isArray(x)||x.length!==38||!x.every(Number.isSafeInteger))throw Error('Missing fields');
 const edges=[[0,1],[0,2],[1,2],[1,3],[2,3]].map(([a,b],j)=>[a,b,x[23+j]]);
 switch(k){
 case 0:return Number(1000000000000n*BigInt(x[0])*BigInt(x[1])/10000n);
 case 1:return x[2]-(x[3]+x[4]);
 case 2:{const snap=x[5];let balance=snap+x[7];balance=snap-x[6];return balance}
 case 3:return (x[8]-x[8]%x[9])/x[9];
 case 4:return (x[10]-x[12])+(x[11]-x[13]);
 case 5:return x[14]*(x[16]+Math.min(x[17],x[15]-x[16]));
 case 6:{let w=x[19];while(3*w<2*x[18])w++;return w-x[19]}
 case 7:return x[21]-x[20]+x[22];
 case 8:case 9:{
  const paths=[];
  function visit(i,n){if(i===3)paths.push(n);for(const [a,b,v] of edges)if(a===i)visit(b,n+v)}
  visit(0,0);return (k===8?Math.min:Math.max)(...paths);
 }
 case 10:return flow(edges);
 case 11:{
   const recent=new Set();let n=0;
   for(const a of x.slice(28)){
     if(!recent.delete(a))n++;
     recent.add(a);if(recent.size>3)recent.delete(recent.values().next().value);
   }
   return n;
 }
 default:throw Error('Unknown tool');
 }
}
export const fields=(k,x)=>[
 `${x[0]} ICP at ${(x[1]/10000).toFixed(4)} SDR per ICP, no fee. 1 SDR buys 10¹² cycles.`,
 `Eligible ${x[2]}, yes ${x[3]}, no ${x[4]}.`,
 `Opening ${x[5]}, withdrawal ${x[6]}, intervening credit ${x[7]}. The stale write uses the opening value.`,
 `Budget ${x[8]}, daily cost ${x[9]} in the same units. No top-ups.`,
 `Inputs ${x[10]} and ${x[11]}, recipient ${x[12]}, change ${x[13]} in satoshis.`,
 `Used ${x[14]} gas. Cap ${x[15]}, base ${x[16]}, maximum tip ${x[17]} in gwei per gas.`,
 `Total weight ${x[18]}, in favor ${x[19]}. At least two thirds required.`,
 `Opening ${x[20]}, closing ${x[21]}, burned ${x[22]}. No other flows.`,
 ...Array(3).fill(`Edges 0→1, 0→2, 1→2, 1→3, 2→3 have weights ${x.slice(23,28).join(', ')} respectively. Start 0, end 3.`),
 `Three empty slots. Read ${x.slice(28).join(', ')} in order.`,
 'No additional evidence.'
][k];
export const workings=(k,x)=>[
 'Multiply ICP by the SDR quote and one trillion.',
 'Subtract both sides of the tally from total power.',
 'Subtract the withdrawal from the opening balance. The stale write loses the credit.',
 'Divide the budget by daily spend and round down.',
 'Sum the inputs and subtract both outputs.',
 'Multiply gas used by the lower of the cap and the base plus the tip cap.',
 'Round two thirds of total weight up. Subtract approvals with a floor of zero.',
 'Add burned units back to the change in supply.',
 'Choose the shortest of the three paths.',
 'With unlimited workers, the longest path determines completion.',
 'The least capacity across any cut equals the maximum feasible flow.',
 'On every access refresh recency. On a miss evict the least recent entry when full.',
 'The supplied information cannot establish that answer.'
][k];
