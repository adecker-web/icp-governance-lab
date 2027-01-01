export const range=n=>Array.from({length:n},(_,i)=>i+1);
export const packet=(s,f,t=s,policy=0)=>[[1,s===t?1:2,0,Number(t!==s),0,0],s,f,t,[policy]];
export const demo=packet([1,2,0],[0,1,2,8000]);
export const repair=packet([1,2],[2,2,1,3,4,1],[1,2,3,5]);
export const oversize=packet([1],[2,33,0,...range(33).map(n=>n+1)]);
export const flags=meta=>[meta,...demo.slice(1)];
export const probes=[
 [],[[]],[[1,2,0,0,0,1]],demo,repair,oversize,
 flags([1,1,121,0,0,0]),flags([1,1,0,0,1,0]),flags([1,1,0,0,0,2]),flags([1,2,0,1,0,0]),
 packet([1,2,2000],[0,1,2,7000],[1,2,5000]),packet([1,2,2000],[0,1,2,7000],[1,2,9000]),
 packet([1,2,9000],[0,1,2,8000]),packet([1,2,10000],[0,2,3,0]),
 packet([1,2,2000],[0,1,2,7000],[1,3,2000]),packet([1],[1,2]),packet([1],[1,2],[2]),
 packet([1,2],[2,1,1,3,3]),packet([1,2],[2,1,1,3,1],[2,3]),[...demo.slice(0,4),[4]],
 ...[1,2,3].map(i=>[...demo.slice(0,4),[i]]),
 packet(range(32),[2,16,16,...range(16).map(n=>n+32),...range(16)]),
 packet(range(32),[2,17,17,...range(17).map(n=>n+32),...range(17)]),
 packet([1,2,0],[0,1,3,105]),packet([1,2,0],[0,3,1,105]),
 packet([1,2,0],[0,1,2,9801]),packet([1,2,0],[0,1,2,1])
];
