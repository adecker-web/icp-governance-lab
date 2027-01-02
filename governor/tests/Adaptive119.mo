import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/119/Data";
import L "../adaptive119/Select";
let r=L.train(D.rows,D.matched);
assert r.forecasts.size()==18 and r.tests.size()==252 and r.summary.size()==18;
assert r.forecasts[13][6]==64 and r.forecasts[13][13]==63;
assert L.trace(r,18)==[] and L.trace(r,13).size()==17;
assert L.errors(r,0,-1)==[] and L.errors(r,18,0)==[];
assert L.errors(r,13,64)[0]==0 and L.errors(r,13,64)[5]==1;
let v:L.Row=[10,9,9,9,9];
let a:L.Row=[0,7,0,1,9,10,9,9,9,9];
let b:L.Row=[0,7,0,1,9,9,9,9,9,9];
assert L.choose([a,b,b,b],v).0==0;
assert L.choose([a,a,a],v).0==0;
assert L.choose([a,a,a,a],v).0==1;
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
