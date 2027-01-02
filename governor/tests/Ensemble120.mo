import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/120/Data";
import L "../ensemble120/Blend";
let r=L.train(D.rows,D.matched);
assert r.forecasts.size()==18 and r.tests.size()==252 and r.summary.size()==18;
assert r.forecasts[13][11]==63 and r.forecasts[13][12]==64;
assert L.trace(r,18)==[] and L.trace(r,13).size()==17;
assert L.errors(r,0,-1)==[] and L.errors(r,18,0)==[];
assert L.errors(r,13,64)[2]==0 and L.errors(r,13,64)[1]==1;
let v:L.Row=[0,10,20,30,40];
let a:L.Row=[0,7,0,2,0,0,10,20,30,40];
let b:L.Row=[0,7,0,1,9,9,9,9,9,9];
assert L.weighted(L.fit([],v),2)==20;
assert L.fit([a],v)[0]==[0,0,32,24,0];
assert L.fit([a],v)[4]==[4,40,16,16,80];
assert L.fit([b],v)[3][2]==20;
assert L.weighted(L.fit([a],v),2)==17;
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
